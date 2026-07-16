import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  CodeExecutionService,
  CodeExecutionUnavailableException,
} from './code-execution.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreditsService } from '../credits/credits.service';
import { PlanLimitService } from '../subscription/plan-limit.service';

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('CodeExecutionService', () => {
  let service: CodeExecutionService;
  let prisma: PrismaService;
  let creditsService: CreditsService;

  const mockPrisma = {
    interviewQuestion: {
      findUnique: jest.fn(),
    },
    testCase: {
      findMany: jest.fn(),
    },
    codeSubmission: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    interviewLeaderboard: {
      upsert: jest.fn(),
    },
  };

  const mockCreditsService = {
    checkBalance: jest.fn(),
    deductCredits: jest.fn(),
  };

  // Default to a paid plan so isFreeInterviewExecution never treats runs as the
  // free interview taste — the metered-path assertions below stay valid.
  const mockPlanLimitService = {
    getUserPlan: jest.fn().mockResolvedValue({ slug: 'pro', price: 2900 }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockFetch.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CodeExecutionService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CreditsService, useValue: mockCreditsService },
        { provide: PlanLimitService, useValue: mockPlanLimitService },
      ],
    }).compile();

    service = module.get<CodeExecutionService>(CodeExecutionService);
    prisma = module.get<PrismaService>(PrismaService);
    creditsService = module.get<CreditsService>(CreditsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSupportedLanguages', () => {
    it('should return all supported languages', () => {
      const languages = service.getSupportedLanguages();

      expect(languages).toHaveLength(6);
      const ids = languages.map((l) => l.id);
      expect(ids).toContain('javascript');
      expect(ids).toContain('typescript');
      expect(ids).toContain('python');
      expect(ids).toContain('java');
      expect(ids).toContain('cpp');
      expect(ids).toContain('go');
    });

    it('should capitalize language names', () => {
      const languages = service.getSupportedLanguages();
      const js = languages.find((l) => l.id === 'javascript');
      expect(js?.name).toBe('Javascript');
    });

    it('should include language and version', () => {
      const languages = service.getSupportedLanguages();
      const py = languages.find((l) => l.id === 'python');
      expect(py?.language).toBe('python');
      expect(py?.version).toBe('3.10.0');
    });
  });

  describe('runCode', () => {
    const userId = 'user-1';
    const questionId = 'question-1';
    const code = 'function solution(x) { return x * 2; }';
    const language = 'javascript';

    const mockQuestion = {
      id: 'question-1',
      slug: 'double-it',
      isCodingQuestion: true,
      interviewCategory: 'ALGORITHMS',
    };

    const mockTestCases = [
      {
        id: 'tc-1',
        input: '2',
        expectedOutput: '4',
        isHidden: false,
        order: 1,
        explanation: 'Double 2',
        timeLimit: 5000,
      },
      {
        id: 'tc-2',
        input: '5',
        expectedOutput: '10',
        isHidden: false,
        order: 2,
        explanation: null,
        timeLimit: 5000,
      },
    ];

    beforeEach(() => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(mockQuestion);
      mockPrisma.testCase.findMany.mockResolvedValue(mockTestCases);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      mockPrisma.codeSubmission.create.mockResolvedValue({
        id: 'sub-1',
        status: 'ACCEPTED',
        runtime: 100,
      });
    });

    it('should throw BadRequestException for unsupported language', async () => {
      await expect(
        service.runCode(userId, questionId, code, 'rust'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should check user credit balance', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      await service.runCode(userId, questionId, code, language);

      expect(mockCreditsService.checkBalance).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when question not found', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      await expect(
        service.runCode(userId, 'nonexistent', code, language),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when question is not a coding question', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({
        ...mockQuestion,
        isCodingQuestion: false,
      });

      await expect(
        service.runCode(userId, questionId, code, language),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when no test cases exist', async () => {
      mockPrisma.testCase.findMany.mockResolvedValue([]);

      await expect(
        service.runCode(userId, questionId, code, language),
      ).rejects.toThrow(BadRequestException);
    });

    it('should execute code and return results on success', async () => {
      // Mock Piston API for each test case
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      const result = await service.runCode(userId, questionId, code, language);

      expect(result).toHaveProperty('submissionId');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('testCasesPassed');
      expect(result).toHaveProperty('totalTestCases');
      expect(result).toHaveProperty('results');
      expect(result).toHaveProperty('runtime');
    });

    it('should deduct credits after execution', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      await service.runCode(userId, questionId, code, language);

      expect(mockCreditsService.deductCredits).toHaveBeenCalledWith(
        userId,
        50,
        expect.objectContaining({ feature: 'code_run' }),
      );
    });

    it('should resolve question by slug when id lookup fails', async () => {
      mockPrisma.interviewQuestion.findUnique
        .mockResolvedValueOnce(null) // first call by id
        .mockResolvedValueOnce(mockQuestion); // second call by slug

      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      await service.runCode(userId, 'double-it', code, language);

      expect(mockPrisma.interviewQuestion.findUnique).toHaveBeenCalledTimes(2);
    });

    it('throws 503 and does NOT charge credits when the executor is unreachable (401)', async () => {
      // Mirrors the real outage: the public Piston endpoint rejecting every
      // request with 401. This must abort the run — not silently mark all cases
      // failed while still billing the user.
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        text: jest.fn().mockResolvedValue('Unauthorized'),
      });

      await expect(
        service.runCode(userId, questionId, code, language),
      ).rejects.toBeInstanceOf(CodeExecutionUnavailableException);

      expect(mockCreditsService.deductCredits).not.toHaveBeenCalled();
      expect(mockPrisma.codeSubmission.create).not.toHaveBeenCalled();
    });

    it('treats a Piston 5xx as an outage too (not a per-case failure)', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 502,
        text: jest.fn().mockResolvedValue('Bad Gateway'),
      });

      await expect(
        service.runCode(userId, questionId, code, language),
      ).rejects.toBeInstanceOf(CodeExecutionUnavailableException);
      expect(mockCreditsService.deductCredits).not.toHaveBeenCalled();
    });

    it('treats a network/transport failure as an outage', async () => {
      mockFetch.mockRejectedValue(new Error('fetch failed'));

      await expect(
        service.runCode(userId, questionId, code, language),
      ).rejects.toBeInstanceOf(CodeExecutionUnavailableException);
      expect(mockCreditsService.deductCredits).not.toHaveBeenCalled();
    });

    it('should handle compilation errors', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          compile: {
            stdout: '',
            stderr: 'SyntaxError: unexpected token',
            code: 1,
            signal: null,
            output: 'SyntaxError',
          },
          run: { stdout: '', stderr: '', code: 0, signal: null, output: '' },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      const result = await service.runCode(userId, questionId, code, language);

      expect(result.results.every((r: any) => r.passed === false)).toBe(true);
    });
  });

  describe('submitCode', () => {
    const userId = 'user-1';
    const questionId = 'question-1';
    const code = 'function solution(x) { return x * 2; }';
    const language = 'javascript';

    const mockQuestion = {
      id: 'question-1',
      slug: 'double-it',
      isCodingQuestion: true,
      interviewCategory: 'ALGORITHMS',
    };

    const mockAllTestCases = [
      {
        id: 'tc-1',
        input: '2',
        expectedOutput: '4',
        isHidden: false,
        order: 1,
        explanation: null,
        timeLimit: 5000,
      },
      {
        id: 'tc-2',
        input: '5',
        expectedOutput: '10',
        isHidden: true,
        order: 2,
        explanation: null,
        timeLimit: 5000,
      },
    ];

    beforeEach(() => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(mockQuestion);
      mockPrisma.testCase.findMany.mockResolvedValue(mockAllTestCases);
      mockCreditsService.checkBalance.mockResolvedValue(undefined);
      mockCreditsService.deductCredits.mockResolvedValue(undefined);
      mockPrisma.codeSubmission.create.mockResolvedValue({
        id: 'sub-1',
        status: 'ACCEPTED',
        runtime: 100,
      });
      mockPrisma.codeSubmission.findMany.mockResolvedValue([]);
      mockPrisma.codeSubmission.count.mockResolvedValue(0);
      mockPrisma.interviewLeaderboard.upsert.mockResolvedValue({});
    });

    it('should throw BadRequestException for unsupported language', async () => {
      await expect(
        service.submitCode(userId, questionId, code, 'swift'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should include all test cases (including hidden)', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      await service.submitCode(userId, questionId, code, language);

      // testCase.findMany should be called without isHidden filter
      expect(mockPrisma.testCase.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { questionId: mockQuestion.id },
        }),
      );
    });

    it('should mask hidden test case details in results', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '10\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '10\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      const result = await service.submitCode(
        userId,
        questionId,
        code,
        language,
      );

      const hiddenResult = result.results.find((r: any) => r.isHidden);
      if (hiddenResult) {
        // Hidden results should not expose expectedOutput/actualOutput
        expect(hiddenResult).not.toHaveProperty('expectedOutput');
        expect(hiddenResult).not.toHaveProperty('actualOutput');
      }
    });

    it('should deduct credits with code_submit feature', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          run: {
            stdout: '4\n',
            stderr: '',
            code: 0,
            signal: null,
            output: '4\n',
          },
          language: 'javascript',
          version: '18.15.0',
        }),
      });

      await service.submitCode(userId, questionId, code, language);

      expect(mockCreditsService.deductCredits).toHaveBeenCalledWith(
        userId,
        50,
        expect.objectContaining({ feature: 'code_submit' }),
      );
    });

    it('should throw NotFoundException when question not found', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      await expect(
        service.submitCode(userId, 'nonexistent', code, language),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when no test cases available', async () => {
      mockPrisma.testCase.findMany.mockResolvedValue([]);

      await expect(
        service.submitCode(userId, questionId, code, language),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getSubmissions', () => {
    it('should return submissions for a question', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({ id: 'q-1' });
      mockPrisma.codeSubmission.findMany.mockResolvedValue([
        {
          id: 'sub-1',
          language: 'python',
          status: 'ACCEPTED',
          testCasesPassed: 5,
          totalTestCases: 5,
          runtime: 120,
          createdAt: new Date(),
        },
      ]);

      const result = await service.getSubmissions('user-1', 'q-1');

      expect(result).toHaveLength(1);
      expect(mockPrisma.codeSubmission.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1', questionId: 'q-1', isSubmission: true },
          take: 20,
        }),
      );
    });

    it('should return empty array when question not found', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      const result = await service.getSubmissions('user-1', 'nonexistent');

      expect(result).toEqual([]);
    });

    it('should respect custom limit', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({ id: 'q-1' });
      mockPrisma.codeSubmission.findMany.mockResolvedValue([]);

      await service.getSubmissions('user-1', 'q-1', 5);

      expect(mockPrisma.codeSubmission.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 5 }),
      );
    });
  });

  describe('getQuestionTestCases', () => {
    it('should return visible test cases for a question', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue({ id: 'q-1' });
      mockPrisma.testCase.findMany.mockResolvedValue([
        {
          id: 'tc-1',
          input: '1',
          expectedOutput: '2',
          order: 1,
          explanation: null,
        },
      ]);

      const result = await service.getQuestionTestCases('q-1');

      expect(result).toHaveLength(1);
      expect(mockPrisma.testCase.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { questionId: 'q-1', isHidden: false },
        }),
      );
    });

    it('should return empty array when question not found', async () => {
      mockPrisma.interviewQuestion.findUnique.mockResolvedValue(null);

      const result = await service.getQuestionTestCases('nonexistent');

      expect(result).toEqual([]);
    });
  });
});
