---
name: project_voice_paid_gating
description: Voice "Listen"/TTS gated to paid tiers (cost control); STT mic stays free
metadata:
  type: project
---

As of 2026-06-27, paid TTS ("Listen" / voice mode, Google Cloud TTS — metered, abuse-prone) is gated to **paid tiers (Pro and above)**. Free-tier users get **no audio**: chat voice-mode button and walkthrough mute control become UpgradeToPro prompts; walkthrough narration falls back to the existing muted/timed text-advance path.

Speech-to-Text (mic input, `voice_input` flag) is **browser-native = free to us**, so it stays available to everyone (gated only by the global flag, not by tier).

Implemented as a new `voiceListen` capability in the plan↔capability matrix (`capabilities.config.ts`, linked to global flag `voice_listen`), assigned false=free / true=pro,pro-plus,team in `plans.config.ts`. Enforced server-side in `tts.controller.ts` via `planLimit.checkFeatureAccess(userId, 'voiceListen')` (403 backstop against direct API abuse). Surfaced on PricingPage comparison table + LandingPage Pro highlights ("Voice — AI reads aloud").

**Why:** TTS is the real per-character cost / abuse vector; STT isn't. Ties into [[project_freemium_learn_design_split]] (free = creditless Learn, paid perks layered on).

**How to apply:** Admin-toggleable per plan via AdminPlanFeaturesPage (category "Features"). To free/restrict voice further, edit the matrix — don't hardcode tier checks elsewhere.
