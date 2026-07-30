import { Test } from '@nestjs/testing';
import { AiService } from '../ai/ai.service';
import { AiUnavailableException } from '../common/exceptions/ai-unavailable.exception';
import { RepGradingService } from './rep-grading.service';

const GRADE_INPUT = {
  title: 'Design a URL shortener',
  description: 'Short links at scale.',
  keyTopics: ['Short-code generation', 'Redirect path', 'Caching'],
  transcript: 'Token bucket per key in Redis...',
  inputMode: 'voice',
};

describe('RepGradingService', () => {
  let service: RepGradingService;
  let chatWithCustomPrompt: jest.Mock;

  beforeEach(async () => {
    chatWithCustomPrompt = jest.fn();
    const moduleRef = await Test.createTestingModule({
      providers: [
        RepGradingService,
        { provide: AiService, useValue: { chatWithCustomPrompt } },
      ],
    }).compile();
    service = moduleRef.get(RepGradingService);
  });

  it('parses a clean grading response', async () => {
    chatWithCustomPrompt.mockResolvedValue({
      text: '{"verdict": "Bold. Mostly right, too.", "score": 7, "covered": ["Short-code generation"], "missed": ["Caching"], "followUp": "What breaks at 10x?"}',
      usage: {},
    });
    const result = await service.gradeAnswer(GRADE_INPUT);
    expect(result).toEqual({
      verdict: 'Bold. Mostly right, too.',
      score: 7,
      covered: ['Short-code generation'],
      missed: ['Caching'],
      followUp: 'What breaks at 10x?',
    });
    expect(chatWithCustomPrompt).toHaveBeenCalledTimes(1);
    expect(chatWithCustomPrompt.mock.calls[0][2]).toEqual({ useLight: false });
  });

  it('extracts JSON from fenced prose responses', async () => {
    chatWithCustomPrompt.mockResolvedValue({
      text: 'Sure!\n```json\n{"verdict": "Nice.", "score": 9, "covered": [], "missed": ["x"], "followUp": null}\n```',
      usage: {},
    });
    const result = await service.gradeAnswer(GRADE_INPUT);
    expect(result.score).toBe(9);
    expect(result.followUp).toBeNull();
  });

  it('clamps and rounds scores into 0-10 integers', async () => {
    chatWithCustomPrompt.mockResolvedValue({
      text: '{"verdict": "v", "score": 7.6, "covered": [], "missed": [], "followUp": "q"}',
      usage: {},
    });
    expect((await service.gradeAnswer(GRADE_INPUT)).score).toBe(8);

    chatWithCustomPrompt.mockResolvedValue({
      text: '{"verdict": "v", "score": 14, "covered": [], "missed": [], "followUp": "q"}',
      usage: {},
    });
    expect((await service.gradeAnswer(GRADE_INPUT)).score).toBe(10);

    chatWithCustomPrompt.mockResolvedValue({
      text: '{"verdict": "v", "score": -3, "covered": [], "missed": [], "followUp": "q"}',
      usage: {},
    });
    expect((await service.gradeAnswer(GRADE_INPUT)).score).toBe(0);
  });

  it('retries once on malformed output, then succeeds', async () => {
    chatWithCustomPrompt
      .mockResolvedValueOnce({
        text: 'I think the answer was good.',
        usage: {},
      })
      .mockResolvedValueOnce({
        text: '{"verdict": "ok", "score": 6, "covered": ["a"], "missed": ["b"], "followUp": "q"}',
        usage: {},
      });
    const result = await service.gradeAnswer(GRADE_INPUT);
    expect(result.score).toBe(6);
    expect(chatWithCustomPrompt).toHaveBeenCalledTimes(2);
    expect(chatWithCustomPrompt.mock.calls[1][1][0].content).toContain(
      'Return ONLY the JSON object',
    );
  });

  it('throws AiUnavailableException after two malformed responses', async () => {
    chatWithCustomPrompt.mockResolvedValue({ text: 'not json', usage: {} });
    await expect(service.gradeAnswer(GRADE_INPUT)).rejects.toBeInstanceOf(
      AiUnavailableException,
    );
    expect(chatWithCustomPrompt).toHaveBeenCalledTimes(2);
  });

  it('rejects schema-invalid JSON (missing verdict) after retry', async () => {
    chatWithCustomPrompt.mockResolvedValue({
      text: '{"score": 6, "covered": [], "missed": []}',
      usage: {},
    });
    await expect(service.gradeAnswer(GRADE_INPUT)).rejects.toBeInstanceOf(
      AiUnavailableException,
    );
  });

  it('grades follow-ups with the light model', async () => {
    chatWithCustomPrompt.mockResolvedValue({
      text: '{"addressed": true, "feedback": "Counter overflow handled — nice."}',
      usage: {},
    });
    const result = await service.gradeFollowUp({
      title: 'URL shortener',
      followUpQuestion: 'What happens when the counter overflows?',
      transcript: 'We wrap to a second keyspace...',
      inputMode: 'voice',
    });
    expect(result).toEqual({
      addressed: true,
      feedback: 'Counter overflow handled — nice.',
    });
    expect(chatWithCustomPrompt.mock.calls[0][2]).toEqual({ useLight: true });
  });

  describe('gradeProbe', () => {
    const PROBE_INPUT = {
      title: 'Design a URL shortener',
      keyTopics: ['Short-code generation', 'Redirect path', 'Caching'],
      initialScore: 5,
      initialTranscript: 'Hash the URL and store it...',
      priorProbes: [],
      openGaps: ['Caching', 'Sharding'],
      probeQuestion: 'How do you invalidate the cache?',
      transcript: 'Pub/sub fanout to every edge...',
      inputMode: 'voice',
    };

    it('parses a probe grading and uses the light model', async () => {
      chatWithCustomPrompt.mockResolvedValue({
        text: '{"addressed": true, "feedback": "Nice.", "remainingGaps": ["Sharding"], "nextProbe": "How would you shard?", "combinedScore": 7, "combinedVerdict": "Getting there."}',
        usage: {},
      });
      const result = await service.gradeProbe(PROBE_INPUT);
      expect(result).toEqual({
        addressed: true,
        feedback: 'Nice.',
        remainingGaps: ['Sharding'],
        nextProbe: 'How would you shard?',
        combinedScore: 7,
        combinedVerdict: 'Getting there.',
      });
      expect(chatWithCustomPrompt.mock.calls[0][2]).toEqual({ useLight: true });
    });

    it('drops hallucinated gaps that were never open', async () => {
      chatWithCustomPrompt.mockResolvedValue({
        text: '{"addressed": false, "feedback": "Hmm.", "remainingGaps": ["Sharding", "Made-up gap"], "nextProbe": "q", "combinedScore": 5, "combinedVerdict": "v"}',
        usage: {},
      });
      const result = await service.gradeProbe(PROBE_INPUT);
      expect(result.remainingGaps).toEqual(['Sharding']);
    });

    it('clamps combinedScore and normalizes a null nextProbe', async () => {
      chatWithCustomPrompt.mockResolvedValue({
        text: '{"addressed": true, "feedback": "f", "remainingGaps": [], "nextProbe": null, "combinedScore": 14, "combinedVerdict": "v"}',
        usage: {},
      });
      const result = await service.gradeProbe(PROBE_INPUT);
      expect(result.combinedScore).toBe(10);
      expect(result.nextProbe).toBeNull();
    });

    it('rejects schema-invalid probe JSON after retry', async () => {
      chatWithCustomPrompt.mockResolvedValue({
        text: '{"addressed": true, "remainingGaps": []}',
        usage: {},
      });
      await expect(service.gradeProbe(PROBE_INPUT)).rejects.toBeInstanceOf(
        AiUnavailableException,
      );
      expect(chatWithCustomPrompt).toHaveBeenCalledTimes(2);
    });
  });
});
