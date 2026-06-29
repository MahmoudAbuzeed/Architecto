import { TtsLexiconController } from './tts-lexicon.controller';
import { TECH_TERM_COUNT } from './tech-terms';

function mockRes() {
  return { setHeader: jest.fn(), send: jest.fn() } as any;
}

describe('TtsLexiconController', () => {
  const controller = new TtsLexiconController();

  it('serves a PLS lexicon for a valid locale with XML content-type', () => {
    const res = mockRes();
    controller.get('ar-EG', res);
    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/xml; charset=utf-8',
    );
    const xml = res.send.mock.calls[0][0] as string;
    expect(xml).toContain('xml:lang="ar-EG"');
    expect((xml.match(/<lexeme>/g) ?? []).length).toBe(TECH_TERM_COUNT);
  });

  it('strips a .xml extension from the locale', () => {
    const res = mockRes();
    controller.get('ar-SA.xml', res);
    const xml = res.send.mock.calls[0][0] as string;
    expect(xml).toContain('xml:lang="ar-SA"');
  });

  it('falls back to ar-EG for an unsafe locale param', () => {
    const res = mockRes();
    controller.get('../../etc/passwd', res);
    const xml = res.send.mock.calls[0][0] as string;
    expect(xml).toContain('xml:lang="ar-EG"');
  });
});
