import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';
import { runInBackground } from '../common/utils/run-in-background';
import { SubmissionStatus, SessionMode, Prisma } from '@prisma/client';

interface PistonRunResult {
  run: {
    stdout: string;
    stderr: string;
    code: number;
    signal: string | null;
    output: string;
  };
  compile?: {
    stdout: string;
    stderr: string;
    code: number;
    signal: string | null;
    output: string;
  };
  language: string;
  version: string;
}

export interface TestCaseResult {
  testCaseId: string;
  order: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden: boolean;
  explanation?: string | null;
  runtime: number;
  error?: string;
}

/**
 * Raised when the code-execution backend (Piston) is unreachable or rejects the
 * request — i.e. an infrastructure failure, NOT a failing test case. Surfaces as
 * HTTP 503 with a stable `code` the frontend keys on to show a "temporarily
 * unavailable" banner instead of fake per-test-case failures. It MUST propagate
 * out of the run BEFORE credits are deducted so a user is never charged for an
 * outage (the public emkc.org demo endpoint started 401'ing every request,
 * which was silently marking all cases failed AND still billing 50 credits).
 */
export class CodeExecutionUnavailableException extends ServiceUnavailableException {
  constructor(detail: string) {
    super({
      statusCode: 503,
      code: 'CODE_EXECUTION_UNAVAILABLE',
      message:
        'Code execution is temporarily unavailable. Your attempt was not counted and no credits were charged — please try again in a moment.',
      detail,
    });
  }
}

const LANGUAGE_MAP: Record<string, { language: string; version: string }> = {
  javascript: { language: 'javascript', version: '18.15.0' },
  typescript: { language: 'typescript', version: '5.0.3' },
  python: { language: 'python', version: '3.10.0' },
  java: { language: 'java', version: '15.0.2' },
  cpp: { language: 'c++', version: '10.2.0' },
  go: { language: 'go', version: '1.16.2' },
};

@Injectable()
export class CodeExecutionService {
  private readonly logger = new Logger(CodeExecutionService.name);
  private readonly pistonUrl: string;

  private static readonly CODE_EXECUTION_COST = 50; // credits per execution

  constructor(
    private prisma: PrismaService,
    private creditsService: CreditsService,
    private planLimitService: PlanLimitService,
  ) {
    // Set PISTON_API_URL to a self-hosted Piston (see deploy/CODE_EXECUTION.md).
    // The public emkc.org fallback rate-limits and 401s anonymous requests, so
    // it only serves as a last resort — code execution is effectively down on it.
    this.pistonUrl =
      process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston';
  }

  /**
   * Whether this execution is part of a free user's one free interview "taste"
   * and should therefore be creditless (free users have 0 credits, so a metered
   * run/submit would trip the out-of-credits modal mid-interview). True only for
   * a FREE-tier user running code inside an INTERVIEW-mode session they own —
   * which is bounded to a single session because interview creation is already
   * gated to one per free user (see interview.startInterview). Paid tiers are
   * always metered. Mirrors the creditless interview chat in chat.service.
   */
  private async isFreeInterviewExecution(
    userId: string,
    sessionId?: string,
  ): Promise<boolean> {
    if (!sessionId) return false;
    const plan = await this.planLimitService.getUserPlan(userId);
    if (plan.price !== 0) return false;
    const session = await this.prisma.designSession.findFirst({
      where: { id: sessionId, userId, mode: SessionMode.INTERVIEW },
      select: { id: true },
    });
    return !!session;
  }

  getSupportedLanguages() {
    return Object.entries(LANGUAGE_MAP).map(([key, val]) => ({
      id: key,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      language: val.language,
      version: val.version,
    }));
  }

  private async resolveQuestion(questionIdOrSlug: string) {
    let question = await this.prisma.interviewQuestion.findUnique({
      where: { id: questionIdOrSlug },
    });
    if (!question) {
      question = await this.prisma.interviewQuestion.findUnique({
        where: { slug: questionIdOrSlug },
      });
    }
    return question;
  }

  async runCode(
    userId: string,
    questionId: string,
    code: string,
    language: string,
    sessionId?: string,
  ) {
    const langConfig = LANGUAGE_MAP[language];
    if (!langConfig)
      throw new BadRequestException(`Unsupported language: ${language}`);

    const creditless = await this.isFreeInterviewExecution(userId, sessionId);
    if (!creditless) {
      await this.creditsService.checkBalance(userId);
    }

    const question = await this.resolveQuestion(questionId);
    if (!question || !question.isCodingQuestion) {
      throw new NotFoundException('Coding question not found');
    }

    const testCases = await this.prisma.testCase.findMany({
      where: { questionId: question.id, isHidden: false },
      orderBy: { order: 'asc' },
    });

    if (testCases.length === 0) {
      throw new BadRequestException(
        'No test cases available for this question',
      );
    }

    const results = await this.executeAgainstTestCases(
      code,
      language,
      testCases,
    );
    const passed = results.filter((r) => r.passed).length;

    if (!creditless) {
      await this.creditsService.deductCredits(
        userId,
        CodeExecutionService.CODE_EXECUTION_COST,
        {
          feature: 'code_run',
          sessionId: sessionId || undefined,
          inputTokens: 0,
          outputTokens: 0,
          model: 'piston',
          creditMultiplier: 1,
        },
      );
    }

    const submission = await this.prisma.codeSubmission.create({
      data: {
        userId,
        questionId: question.id,
        sessionId: sessionId || null,
        language,
        code,
        status: this.determineStatus(results, passed, testCases.length),
        testCasesPassed: passed,
        totalTestCases: testCases.length,
        results: results as unknown as Prisma.InputJsonValue,
        runtime: Math.round(results.reduce((sum, r) => sum + r.runtime, 0)),
        isSubmission: false,
      },
    });

    return {
      submissionId: submission.id,
      status: submission.status,
      testCasesPassed: passed,
      totalTestCases: testCases.length,
      results: results.map((r) => ({
        ...r,
        expectedOutput: r.expectedOutput,
        actualOutput: r.actualOutput,
      })),
      runtime: submission.runtime,
    };
  }

  async submitCode(
    userId: string,
    questionId: string,
    code: string,
    language: string,
    sessionId?: string,
  ) {
    const langConfig = LANGUAGE_MAP[language];
    if (!langConfig)
      throw new BadRequestException(`Unsupported language: ${language}`);

    const creditless = await this.isFreeInterviewExecution(userId, sessionId);
    if (!creditless) {
      await this.creditsService.checkBalance(userId);
    }

    const question = await this.resolveQuestion(questionId);
    if (!question || !question.isCodingQuestion) {
      throw new NotFoundException('Coding question not found');
    }

    const allTestCases = await this.prisma.testCase.findMany({
      where: { questionId: question.id },
      orderBy: { order: 'asc' },
    });

    if (allTestCases.length === 0) {
      throw new BadRequestException('No test cases available');
    }

    const results = await this.executeAgainstTestCases(
      code,
      language,
      allTestCases,
    );
    const passed = results.filter((r) => r.passed).length;
    const status = this.determineStatus(results, passed, allTestCases.length);

    if (!creditless) {
      await this.creditsService.deductCredits(
        userId,
        CodeExecutionService.CODE_EXECUTION_COST,
        {
          feature: 'code_submit',
          sessionId: sessionId || undefined,
          inputTokens: 0,
          outputTokens: 0,
          model: 'piston',
          creditMultiplier: 1,
        },
      );
    }

    const submission = await this.prisma.codeSubmission.create({
      data: {
        userId,
        questionId: question.id,
        sessionId: sessionId || null,
        language,
        code,
        status,
        testCasesPassed: passed,
        totalTestCases: allTestCases.length,
        results: results as unknown as Prisma.InputJsonValue,
        runtime: Math.round(results.reduce((sum, r) => sum + r.runtime, 0)),
        isSubmission: true,
      },
    });

    if (status === 'ACCEPTED') {
      runInBackground(
        this.refreshCodingLeaderboard(userId, question.id),
        'codeExecution.refreshCodingLeaderboard',
        { logger: this.logger },
      );
    }

    const visibleResults = results.map((r) =>
      r.isHidden
        ? {
            testCaseId: r.testCaseId,
            order: r.order,
            passed: r.passed,
            isHidden: true,
            runtime: r.runtime,
          }
        : r,
    );

    return {
      submissionId: submission.id,
      status,
      testCasesPassed: passed,
      totalTestCases: allTestCases.length,
      results: visibleResults,
      runtime: submission.runtime,
    };
  }

  /**
   * Execute candidate code against an inline list of test cases.
   *
   * Used by callers that don't have a stored InterviewQuestion + TestCase rows —
   * e.g. screening, where the test cases live inside the BlueprintStep JSON.
   * No credit deduction, no DB writes — pure execution. Returns the same
   * TestCaseResult[] shape as the question-bound runners.
   */
  async runRawTestCases(
    code: string,
    language: string,
    testCases: {
      input: string;
      expected: string;
      isHidden?: boolean;
      explanation?: string | null;
      timeLimit?: number;
    }[],
  ): Promise<{
    results: TestCaseResult[];
    passed: number;
    total: number;
    runtime: number;
  }> {
    if (!LANGUAGE_MAP[language])
      throw new BadRequestException(`Unsupported language: ${language}`);
    if (!testCases?.length) {
      return { results: [], passed: 0, total: 0, runtime: 0 };
    }

    const normalised = testCases.map((tc, i) => ({
      id: `inline-${i}`,
      input: tc.input,
      expectedOutput: tc.expected,
      isHidden: tc.isHidden ?? false,
      order: i,
      explanation: tc.explanation ?? null,
      timeLimit: tc.timeLimit ?? 5000,
    }));

    const results = await this.executeAgainstTestCases(
      code,
      language,
      normalised,
    );
    const passed = results.filter((r) => r.passed).length;
    const runtime = Math.round(results.reduce((sum, r) => sum + r.runtime, 0));
    return { results, passed, total: normalised.length, runtime };
  }

  async getSubmissions(userId: string, questionIdOrSlug: string, limit = 20) {
    const question = await this.resolveQuestion(questionIdOrSlug);
    if (!question) return [];

    return this.prisma.codeSubmission.findMany({
      where: { userId, questionId: question.id, isSubmission: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        language: true,
        status: true,
        testCasesPassed: true,
        totalTestCases: true,
        runtime: true,
        createdAt: true,
      },
    });
  }

  async getQuestionTestCases(questionIdOrSlug: string) {
    const question = await this.resolveQuestion(questionIdOrSlug);
    if (!question) return [];

    return this.prisma.testCase.findMany({
      where: { questionId: question.id, isHidden: false },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        input: true,
        expectedOutput: true,
        order: true,
        explanation: true,
      },
    });
  }

  private async executeAgainstTestCases(
    code: string,
    language: string,
    testCases: {
      id: string;
      input: string;
      expectedOutput: string;
      isHidden: boolean;
      order: number;
      explanation: string | null;
      timeLimit: number;
    }[],
  ): Promise<TestCaseResult[]> {
    const results: TestCaseResult[] = [];

    for (const tc of testCases) {
      const start = Date.now();
      try {
        const wrapped = this.wrapCodeWithHarness(code, language, tc.input);
        const result = await this.executePiston(
          language,
          wrapped,
          '',
          tc.timeLimit,
        );
        const elapsed = Date.now() - start;

        if (result.compile && result.compile.code !== 0) {
          results.push({
            testCaseId: tc.id,
            order: tc.order,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: '',
            passed: false,
            isHidden: tc.isHidden,
            explanation: tc.explanation,
            runtime: elapsed,
            error: result.compile.stderr || result.compile.output,
          });
          continue;
        }

        if (result.run.code !== 0 && result.run.stderr) {
          const isTimeout =
            result.run.signal === 'SIGKILL' || elapsed > tc.timeLimit;
          results.push({
            testCaseId: tc.id,
            order: tc.order,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: '',
            passed: false,
            isHidden: tc.isHidden,
            explanation: tc.explanation,
            runtime: elapsed,
            error: isTimeout
              ? 'Time Limit Exceeded'
              : result.run.stderr || result.run.output,
          });
          continue;
        }

        const actualOutput = result.run.stdout.trim();
        const expected = tc.expectedOutput.trim();
        const passed = actualOutput === expected;

        results.push({
          testCaseId: tc.id,
          order: tc.order,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput,
          passed,
          isHidden: tc.isHidden,
          explanation: tc.explanation,
          runtime: elapsed,
        });
      } catch (err) {
        // An executor outage is not a test-case failure. Abort the whole run so
        // the caller returns a clean 503 and skips credit deduction — marking
        // every case "failed" here would both mislead the user (fake red X's)
        // and still bill them for a run that never happened.
        if (err instanceof CodeExecutionUnavailableException) throw err;
        results.push({
          testCaseId: tc.id,
          order: tc.order,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: '',
          passed: false,
          isHidden: tc.isHidden,
          explanation: tc.explanation,
          runtime: Date.now() - start,
          error: err instanceof Error ? err.message : 'Execution failed',
        });
      }
    }

    return results;
  }

  private wrapCodeWithHarness(
    code: string,
    language: string,
    input: string,
  ): string {
    const escapedInput = JSON.stringify(input);

    switch (language) {
      case 'python':
        return `import sys, json
_INPUT_DATA = json.loads(${escapedInput})
${code}

if __name__ == "__main__":
    if isinstance(_INPUT_DATA, dict):
        result = solution(**_INPUT_DATA)
    elif isinstance(_INPUT_DATA, list):
        result = solution(*_INPUT_DATA)
    else:
        result = solution(_INPUT_DATA)
    print(json.dumps(result))
`;

      case 'javascript':
        return `const _INPUT_DATA = JSON.parse(${escapedInput});
${code}

if (typeof _INPUT_DATA === 'object' && !Array.isArray(_INPUT_DATA)) {
  const keys = Object.keys(_INPUT_DATA);
  console.log(JSON.stringify(solution(...keys.map(k => _INPUT_DATA[k]))));
} else if (Array.isArray(_INPUT_DATA)) {
  console.log(JSON.stringify(solution(..._INPUT_DATA)));
} else {
  console.log(JSON.stringify(solution(_INPUT_DATA)));
}
`;

      case 'typescript':
        return `const _INPUT_DATA = JSON.parse(${escapedInput});
${code}

if (typeof _INPUT_DATA === 'object' && !Array.isArray(_INPUT_DATA)) {
  const keys = Object.keys(_INPUT_DATA);
  console.log(JSON.stringify(solution(...keys.map((k: string) => _INPUT_DATA[k]))));
} else if (Array.isArray(_INPUT_DATA)) {
  console.log(JSON.stringify(solution(..._INPUT_DATA)));
} else {
  console.log(JSON.stringify(solution(_INPUT_DATA)));
}
`;

      case 'java':
        return `import com.google.gson.*;
import java.util.*;

${code}

class Main {
    public static void main(String[] args) {
        String input = ${escapedInput};
        JsonElement parsed = JsonParser.parseString(input);
        Solution sol = new Solution();
        // Direct execution - solution class handles parsing
        System.out.println(new Gson().toJson(sol.solve(parsed)));
    }
}
`;

      case 'cpp':
        return `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>
using namespace std;

${code}

int main() {
    string input = ${escapedInput};
    // User code should define a solution() function
    return 0;
}
`;

      case 'go':
        return `package main

import (
    "encoding/json"
    "fmt"
)

${code}

func main() {
    input := ${escapedInput}
    var data interface{}
    json.Unmarshal([]byte(input), &data)
    result := solution(data)
    out, _ := json.Marshal(result)
    fmt.Println(string(out))
}
`;

      default:
        return code;
    }
  }

  private async executePiston(
    language: string,
    code: string,
    stdin: string,
    timeLimit: number,
  ): Promise<PistonRunResult> {
    const langConfig = LANGUAGE_MAP[language];
    if (!langConfig)
      throw new BadRequestException(`Unsupported language: ${language}`);

    const timeout = Math.min(timeLimit, 30000);

    try {
      const response = await fetch(`${this.pistonUrl}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: langConfig.language,
          version: langConfig.version,
          files: [
            { name: `solution.${this.getExtension(language)}`, content: code },
          ],
          stdin,
          run_timeout: timeout,
          compile_timeout: 15000,
          compile_memory_limit: 256 * 1024 * 1024,
          run_memory_limit: 256 * 1024 * 1024,
        }),
        signal: AbortSignal.timeout(timeout + 5000),
      });

      if (!response.ok) {
        const text = await response.text();
        this.logger.error(`Piston API error: ${response.status} - ${text}`);
        throw new CodeExecutionUnavailableException(
          `Piston responded ${response.status}`,
        );
      }

      return response.json() as Promise<PistonRunResult>;
    } catch (err) {
      // Already the typed outage error — let it bubble unchanged.
      if (err instanceof CodeExecutionUnavailableException) throw err;
      // Our own safety-net timeout fired: Piston never answered. This is an
      // outage, NOT a per-test-case time limit (Piston reports genuine TLE
      // in-band via run.signal on a 200 response).
      if (
        err instanceof Error &&
        (err.name === 'AbortError' || err.name === 'TimeoutError')
      ) {
        throw new CodeExecutionUnavailableException('Piston request timed out');
      }
      // Transport failure — DNS, connection refused, TLS, offline, etc.
      throw new CodeExecutionUnavailableException(
        err instanceof Error ? err.message : 'Piston request failed',
      );
    }
  }

  private getExtension(language: string): string {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      go: 'go',
    };
    return extensions[language] || 'txt';
  }

  private determineStatus(
    results: TestCaseResult[],
    passed: number,
    total: number,
  ): SubmissionStatus {
    if (passed === total) return SubmissionStatus.ACCEPTED;

    const hasCompileError = results.some(
      (r) =>
        r.error &&
        (r.error.includes('SyntaxError') || r.error.includes('compilation')),
    );
    if (hasCompileError) return SubmissionStatus.COMPILATION_ERROR;

    const hasTimeout = results.some((r) => r.error === 'Time Limit Exceeded');
    if (hasTimeout) return SubmissionStatus.TIME_LIMIT_EXCEEDED;

    const hasRuntimeError = results.some((r) => r.error && !r.passed);
    if (hasRuntimeError && passed === 0) return SubmissionStatus.RUNTIME_ERROR;

    return SubmissionStatus.WRONG_ANSWER;
  }

  private async refreshCodingLeaderboard(userId: string, questionId: string) {
    try {
      const question = await this.prisma.interviewQuestion.findUnique({
        where: { id: questionId },
        select: { interviewCategory: true },
      });
      if (!question) return;

      const acceptedQuestions = await this.prisma.codeSubmission.findMany({
        where: { userId, status: 'ACCEPTED', isSubmission: true },
        distinct: ['questionId'],
        select: { questionId: true },
      });

      const totalSubmissions = await this.prisma.codeSubmission.count({
        where: { userId, isSubmission: true },
      });

      const acceptedSubmissions = await this.prisma.codeSubmission.count({
        where: { userId, status: 'ACCEPTED', isSubmission: true },
      });

      const rate =
        totalSubmissions > 0
          ? Math.round((acceptedSubmissions / totalSubmissions) * 10000) / 100
          : 0;

      await this.prisma.interviewLeaderboard.upsert({
        where: {
          userId_interviewCategory: {
            userId,
            interviewCategory: question.interviewCategory,
          },
        },
        create: {
          userId,
          interviewCategory: question.interviewCategory,
          problemsSolved: acceptedQuestions.length,
          acceptanceRate: rate,
        },
        update: {
          problemsSolved: acceptedQuestions.length,
          acceptanceRate: rate,
        },
      });
    } catch (err) {
      this.logger.warn(
        `Failed to refresh coding leaderboard for user ${userId}`,
        err,
      );
    }
  }
}
