# Architecto Marketing Strategy

**Updated: 2026-08-12.** This replaces the 5-week posting calendar in
`posts/00-README.md` as the marketing source of truth. That calendar assumed
daily community engagement across Reddit/HN/PH — unsustainable solo. This
strategy is the opposite: **build-once channels that compound**, run on
~1–2 hours per week, at **$0 ad spend**.

The content rules from the old kit still apply everywhere:
- **Never name AI models or providers** in public copy ("AI", "the model", "an LLM API").
- Lead with the problem, not the product.
- Free tier framing: "your first X is free" — never "unlimited free".

---

## The four pillars

### 1. Programmatic SEO — ~1,900 topic landing pages (the moat)

Every curated Learn topic has a public, prerendered landing page:

- `/topics` — hub, all 111 categories grouped by branch
- `/topics/category/<category>` — 111 category syllabi
- `/topics/<slug>` — ~1,890 topic pages ("Learn Consistent Hashing") with
  objectives, prerequisites, Course JSON-LD, and a signup CTA

These target long-tail queries ("learn consistent hashing", "what is a service
mesh") where course platforms don't compete. Pages regenerate from
`backend/src/learn/topics*.config.ts` on every frontend deploy — adding
curriculum automatically adds marketing surface.

**Operating it:**
- Sitemap is generated at build (`dist/sitemap.xml`, ~2,000 URLs). Submit once
  in [Google Search Console](https://search.google.com/search-console) and
  Bing Webmaster Tools; then just watch coverage.
- Expect first impressions in 2–4 weeks, meaningful traffic in 2–3 months.
  SEO compounds — do not judge it at week 2.
- If Search Console flags "thin content" or indexing stalls at a low
  percentage, phase the rollout: temporarily trim the sitemap to the strongest
  branches (architecture, fundamentals) and re-expand monthly.

### 2. Referral program — every happy user is a channel

Live since the `referrals` flag flip: both sides get 7 days of Pro per
referral (banked, applied on lapse). Zero marginal effort. Watch
`/admin` → signups by source (`ref` links carry attribution) and the existing
referral stats.

### 3. One-time directory submissions (~2–3 hrs, once)

Use the blurbs + checklist in `posts/08-directory-blurbs.md` (still current).
Tag every link with UTMs, e.g.:

```
https://www.archeticto.com/?utm_source=producthunt&utm_medium=directory&utm_campaign=listing
```

No ongoing engagement required. Product Hunt is optional — save it for when
you want a deliberate traffic spike.

### 4. Measurement — know which channel brings *paying* users

- **First-party:** every signup stores `signupSource/Medium/Campaign/Referrer`
  (first-touch UTM). Admin dashboard → "Signups by source" card shows signups
  + paid conversions per source.
- **PostHog (optional, free tier):** set the `VITE_POSTHOG_KEY` repo secret
  (GitHub → Settings → Secrets → Actions) and it lights up automatically on
  the next deploy — anonymous topic-page traffic, funnels, UTM person
  properties. Without the key it's a no-op.
- **Google Search Console:** the only view of SEO queries/impressions. Check weekly.

---

## Weekly routine (~1–2 hrs)

- [ ] Search Console: coverage (are topic pages indexing?), top queries, CTR
- [ ] Admin dashboard: signups by source, conversion funnel
- [ ] PostHog (if enabled): topic-page traffic → signup rate
- [ ] Reply to any inbound (reviews on directories, referral questions)

## Paid ads — deliberately deferred

Decision (2026-08-12): **$0 ad spend for now.** Revisit around **mid-October
2026** only if organic is too slow. Cheapest re-entry: Google Search,
exact-match only, 3–5 high-intent keywords ("system design interview prep",
"learn system design"), ~$5/day (~$150/mo), pointing at the free Learn tier.
Kill if cost per signup × signup→paid rate exceeds ~3 months of Pro revenue.
Attribution is already wired, so ads can start measurably on day one.

## What we deliberately stopped

The `posts/` calendar (Reddit story posts, Show HN, IH threads) is **paused,
not deleted** — the copy is good. If a channel ever warrants a one-off post,
adapt it from there. Nothing in this strategy depends on posting.
