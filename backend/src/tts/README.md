# TTS module

Azure Cognitive Services Speech is the **primary** provider for all languages
(`AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION`). Google `ar-XA` is a dead fallback.
Everything funnels through `TtsService.synthesize()`.

## Arabic voice strategy

Arabic learning content is colloquial Arabic densely interleaved with English tech
terms in Latin script. A monolingual dialect voice (e.g. `ar-EG-SalmaNeural`) can't
pronounce Latin script and letter-spells it — that staccato is the "robotic" sound.
We resolve a per-request **variant**:

| variant | voice | English terms | Arabic feel |
|---|---|---|---|
| `multilingual` | `en-US-Ava/AndrewMultilingualNeural` + `<lang xml:lang>` | native, clean | MSA-flavored (ar-EG/ar-SA only) |
| `dialect` | native per-dialect neural voice | rescued via `<sub>` (see below) | authentic |

**Default (no variant sent):** flagship `ar` / `ar-EG` / `ar-SA` → `multilingual`
(clean English wins for technical content); all other dialects → `dialect` + `<sub>`
rescue (no multilingual voice exists for them). Users override via the **Pro voice
setting** (`User.arabicVoiceStyle`) → Profile → Voice.

SSML uses a namespaced envelope with `mstts:silence` sentence pacing. No global
`<prosody rate>` — a `+5%` bump previously caused robotic cadence.

## English term rescue (`tech-terms.ts`)

`TECH_TERM_ALIASES` maps ~266 English system-design terms → Arabic-script phonetic
aliases (drafted + adversarially reviewed; see workflow `arabic-tech-term-lexicon`).
On the **dialect** path, `escapeXmlWithTermRescue()` wraps each known term in
`<sub alias="…">` so the dialect voice reads it naturally. `<sub>` is the only
reliable mechanism here: `<lang>` is a no-op on monolingual voices and `<phoneme>`
400s the request on out-of-inventory English phones.

To add/adjust terms, edit `RAW_TECH_TERM_ALIASES` (keys lowercase, as they appear in
prose). Extended letters (ڤ/پ/چ/گ/ژ) are folded to standard ar-EG forms at load.
**Aliases are best-effort and benefit from listening QA** — a wrong alias sounds off
but never errors.

## Optional hosted lexicon

For updating pronunciations **without a redeploy**, set `AZURE_TTS_LEXICON_URI` to a
public W3C PLS file. The app serves an always-in-sync one (generated from
`tech-terms.ts`) at `GET /api/tts/lexicon/<locale>` (public, throttle-exempt), so you
can point Azure at our own API:

```
AZURE_TTS_LEXICON_URI=https://api.archeticto.com/api/tts/lexicon/ar-EG
```

This is **additive** to the always-on inline `<sub>` rescue (which already covers the
committed map, case-insensitively); a hosted lexicon mainly catches terms not in that
map. Azure caches the URI ~15 min. Caveat: Azure grapheme matching in a hosted lexicon
is case-sensitive, so inline `<sub>` remains the primary mechanism.

## Diagnosing prod

```bash
docker compose -f docker-compose.box.yml logs backend | grep -i Synthesizing
#  Azure (good):  "... with Azure en-US-AvaMultilingualNeural (... variant: multilingual)"
#  Google (bad):  "... with ar-XA-Chirp3-..."   → Azure unconfigured; fix the secret
docker compose -f docker-compose.box.yml logs backend | grep -i "Azure TTS API error"  # 400 = bad SSML
```
