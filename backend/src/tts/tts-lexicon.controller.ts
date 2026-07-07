import { Controller, Get, Param, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { buildTechTermsLexicon } from './tech-terms.js';

/**
 * Public, unauthenticated endpoint that serves the system-design tech-term
 * pronunciation lexicon as a W3C PLS document, generated live from tech-terms.ts
 * so it never drifts from the inline `<sub>` map. Lets ops enable Azure's hosted
 * `<lexicon>` with ZERO extra infra by setting
 *   AZURE_TTS_LEXICON_URI=https://api.<host>/api/tts/lexicon/ar-EG
 * Azure fetches it server-side and caches by URI (~15 min). Contents are
 * non-sensitive pronunciation data, so the route is intentionally public and
 * throttle-exempt (so Azure's fetch is never rate-limited).
 */
@Controller('tts/lexicon')
export class TtsLexiconController {
  @SkipThrottle()
  @Get(':locale')
  get(@Param('locale') locale: string, @Res() res: Response) {
    // Strip an optional .xml/.pls extension, then accept only safe BCP-47-ish
    // locales (fallback to ar-EG) so the param can't inject into the document.
    const cleaned = locale.replace(/\.(xml|pls)$/i, '');
    const safe = /^[A-Za-z]{2,3}(-[A-Za-z]{2,4})?$/.test(cleaned)
      ? cleaned
      : 'ar-EG';
    const xml = buildTechTermsLexicon(safe);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=21600'); // 6h CDN/browser; Azure caches ~15m
    res.send(xml);
  }
}
