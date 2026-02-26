import api from './api';

export interface CodeLanguage {
  id: string;
  name: string;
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

export interface RunResult {
  submissionId: string;
  status: string;
  testCasesPassed: number;
  totalTestCases: number;
  results: TestCaseResult[];
  runtime: number | null;
}

export interface SubmissionSummary {
  id: string;
  language: string;
  status: string;
  testCasesPassed: number;
  totalTestCases: number;
  runtime: number | null;
  createdAt: string;
}

export interface VisibleTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  order: number;
  explanation: string | null;
}

export const codeService = {
  async getLanguages(): Promise<CodeLanguage[]> {
    const { data } = await api.get('/code/languages');
    return data;
  },

  async runCode(
    questionId: string,
    code: string,
    language: string,
    sessionId?: string,
  ): Promise<RunResult> {
    const { data } = await api.post('/code/run', { questionId, code, language, sessionId });
    return data;
  },

  async submitCode(
    questionId: string,
    code: string,
    language: string,
    sessionId?: string,
  ): Promise<RunResult> {
    const { data } = await api.post('/code/submit', { questionId, code, language, sessionId });
    return data;
  },

  async getSubmissions(questionId: string, limit = 20): Promise<SubmissionSummary[]> {
    const { data } = await api.get('/code/submissions', { params: { questionId, limit } });
    return data;
  },

  async getTestCases(questionId: string): Promise<VisibleTestCase[]> {
    const { data } = await api.get('/code/test-cases', { params: { questionId } });
    return data;
  },
};
