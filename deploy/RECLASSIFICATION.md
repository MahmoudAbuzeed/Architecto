# archeticto.com — Trust & Reputation Reclassification

The domain `archeticto.com` was flagged with a low ScamAdviser score (5/100)
and a DNSFilter threat report within the past 30 days. The codebase audit
found **no actual malicious content** — the flags are almost certainly a
false positive driven by:

1. Young domain age (registered recently)
2. Typosquat-shaped name ("archeticto" vs "architecto" — transposed letters)
3. Possible inherited CloudFront IP reputation
4. Missing security response headers in production (fixed by
   `deploy/setup-security-headers.sh`)

Submit reclassification requests in the order below. Do #1 and #2 first —
they are the highest-impact levers.

---

## 1. DNSFilter (highest priority)

DNSFilter is used by MSPs, schools, and enterprises. If they block the
domain, a meaningful share of potential users cannot reach the site.

**Submit here:** https://tools.dnsfilter.com/

- Look up `archeticto.com`
- Click "Request reclassification" / "Suggest category change"
- Category: **Technology / SaaS / Education**

**Message template:**

> Hello DNSFilter team,
>
> archeticto.com is the production domain for Architecto, an educational SaaS
> platform for learning system design and practicing mock interviews. The
> domain was flagged as a threat within the past 30 days, but the site is a
> standard React SPA served via AWS CloudFront + S3 with an ACM-issued TLS
> certificate. It has no third-party tracking scripts, no ads, no downloads,
> and no user-uploaded executable content.
>
> I suspect the flag is a false positive triggered by the similarity to
> "architecto" (the codebase name) and the young domain age. Google Safe
> Browsing has the domain marked as clean with no unsafe content detected
> (verified at
> https://transparencyreport.google.com/safe-browsing/search?url=archeticto.com).
> I have also added a CloudFront Response Headers Policy enforcing
> Strict-Transport-Security (HSTS), Content-Security-Policy,
> X-Frame-Options, Referrer-Policy, and Permissions-Policy — you can
> verify at https://securityheaders.com/?q=https://www.archeticto.com
>
> Please re-review and reclassify under Technology / SaaS / Education.
>
> Owner contact: mahmoudabozeed56@gmail.com
> Registrar: [fill in — e.g., Namecheap/Cloudflare/Route 53]
> Hosting: AWS CloudFront (S3 origin) + AWS ECS/Fargate (API)

---

## 2. Google Safe Browsing — ✅ ALREADY CLEAN (as of 2026-04-22)

Checked: https://transparencyreport.google.com/safe-browsing/search?url=archeticto.com
Result: **"No unsafe content found"** (last updated Apr 12, 2026).

No action needed. Use this as evidence in the other submissions below — it
materially helps because Chrome, Firefox, and Safari all trust Google Safe
Browsing. If any third-party reputation service flags your site while
Google does not, that is itself strong evidence of a false positive.

**Copy-paste snippet for other reclassification requests:**

> Google Safe Browsing has the domain marked as clean with no unsafe
> content detected (verified at
> https://transparencyreport.google.com/safe-browsing/search?url=archeticto.com).

---

## 3. ScamAdviser

**Submit here:** https://www.scamadviser.com/check-website/archeticto.com
(scroll to "Report this website" / "Contact us" form)

**Message template:**

> Hello ScamAdviser team,
>
> www.archeticto.com is listed with a trust score of 5 and described as
> potentially suspicious. I am the owner. This is a legitimate educational
> SaaS platform (system design learning, mock interviews, AI architecture
> generation). The company is a sole-proprietor indie product.
>
> The low score appears to be driven by: (1) young domain age, (2) hidden
> WHOIS — which is the registrar default, not a deliberate obfuscation, and
> (3) a past malware listing that I believe is a false positive inherited
> from either the shared CloudFront IP pool or from the "typosquat-shaped"
> domain name (the codebase is called "architecto" and the domain uses a
> transposed spelling — this is intentional, not a typosquat of a popular
> site).
>
> The site has:
> - Valid ACM-issued TLS certificate
> - HSTS, CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy response
>   headers (verify at https://securityheaders.com)
> - No third-party tracking scripts
> - No file downloads or executable content
> - A clear privacy policy and contact email
>
> Please re-review and update the trust score. I am happy to provide
> additional verification — business email: mahmoudabozeed56@gmail.com.

---

## 4. VirusTotal — ✅ ALREADY CLEAN (as of 2026-04-22)

Checked: https://www.virustotal.com/gui/domain/archeticto.com
Result: **0 / 94 vendors flagged the domain as malicious.** All 94 vendors
are "Unrated" (expected for a 1-month-old domain — they have no data yet,
not a negative signal).

**Do this now:** click "Reanalyze" on the VirusTotal page to force a fresh
scan. The default result is cached — a fresh scan gives you a current
timestamp to cite in other submissions. Screenshot the result after it
finishes.

**Copy-paste snippet for other reclassification requests:**

> VirusTotal shows 0 of 94 security vendors flag the domain as malicious
> (verified at https://www.virustotal.com/gui/domain/archeticto.com).

If a future scan shows any vendor flagging the domain, file a delisting
request directly with that vendor. Common dispute forms:

| Vendor | Delisting URL |
|--------|---------------|
| BitDefender | https://www.bitdefender.com/consumer/support/answer/29358/ |
| Fortinet | https://www.fortiguard.com/webfilter?q=archeticto.com (click "Submit a URL Rating Review") |
| Sophos | https://secure2.sophos.com/en-us/support/contact-support/submit-a-sample.aspx |
| Kaspersky | https://opentip.kaspersky.com/ (look up + "Dispute categorization") |
| Webroot | https://www.brightcloud.com/tools/change-request.php |
| ESET | https://support.eset.com/en/ka1976 |

---

## 5. Norton Safe Web

**Submit here:** https://safeweb.norton.com/report/show_mr?url=archeticto.com

Create a free Norton account, then:
- Look up the domain
- Click "Dispute Norton's rating of this website"
- Use a variant of the ScamAdviser template above.

---

## 6. Sucuri SiteCheck — ✅ BLACKLIST CLEAN (as of 2026-04-22)

Checked: https://sitecheck.sucuri.net/results/archeticto.com
Result: **Clean across 7 major blacklists**: Google Safe Browsing, McAfee,
Sucuri Labs, ESET, PhishTank, Yandex, Opera.

⚠️ Sucuri's malware scan itself returned "Host not found" because it tried
the apex `archeticto.com` (no www) and DNS did not resolve it. The
blacklist portion still ran against the domain string and came back clean.
**See the "Fix apex DNS" note at the bottom of this doc** — this should be
fixed regardless of reputation, since users typing `archeticto.com` without
`www` currently hit a dead address.

**Copy-paste snippet for other reclassification requests:**

> Sucuri SiteCheck confirms the domain is clean across 7 independent
> blacklists (Google Safe Browsing, McAfee, Sucuri Labs, ESET, PhishTank,
> Yandex, Opera). Verified at
> https://sitecheck.sucuri.net/results/archeticto.com.

---

## 7. Verify the fix landed

After running `deploy/setup-security-headers.sh`:

- https://securityheaders.com/?q=https%3A%2F%2Fwww.archeticto.com — target: A+
- https://observatory.mozilla.org/analyze/www.archeticto.com — target: B or better (A+ is hard with `'unsafe-inline'` styles)
- https://www.ssllabs.com/ssltest/analyze.html?d=www.archeticto.com — target: A+

Attach screenshots of these scores to the reclassification messages where
the form allows it. It materially helps.

---

## 8. Fix apex DNS (archeticto.com → www.archeticto.com)

**Problem:** Sucuri and other scanners tried `archeticto.com` (no `www`)
and got "Host not found". The CloudFront distribution only serves
`www.archeticto.com`; the apex has no DNS record. This is bad for:

- Users who type the bare domain
- Email links, SMS shares, social posts stripped of `www`
- Reputation scanners that probe both apex and www
- SEO (apex and www being inconsistent fragments link equity)

**Fix (depends on where DNS is hosted):**

### If on Route 53
Add an ALIAS record for the apex pointing to the CloudFront distribution.
ALIAS records are free, support apex, and behave like a CNAME.

```
Type: A (Alias)
Name: archeticto.com
Alias target: <your CloudFront distribution domain>.cloudfront.net
```

You also need to add `archeticto.com` as an **alternate domain name**
(alias) on the CloudFront distribution itself, and your ACM cert already
covers it (`deploy/setup-domain.sh` requested both as SANs). Verify with:

```bash
aws cloudfront get-distribution --id $DIST_ID \
  --query 'Distribution.DistributionConfig.Aliases'
```

If only `www.archeticto.com` is listed, add the apex and redeploy the
distribution config.

### If on Namecheap / Cloudflare / other
- Cloudflare: add CNAME flattening for apex → `...cloudfront.net`
- Namecheap: use ALIAS record (their "URL Redirect Record" also works but
  requires HTTP → HTTPS handling)
- Otherwise: create an S3 bucket named `archeticto.com` configured for
  static website hosting with a redirect to `https://www.archeticto.com`,
  and CNAME the apex to that bucket's website endpoint.

### Verify after the fix
```bash
dig archeticto.com
curl -I https://archeticto.com   # should 301/302 → www or 200
```

---

## 9. Ongoing

- HSTS preload: after confirming the new policy works for a few weeks,
  submit to https://hstspreload.org/ for browser-level enforcement (also a
  reputation signal).
- Domain age heals itself. Revisit ScamAdviser in 3–6 months if the score
  has not climbed — by then the "young domain" drag is gone and any
  delisting will have propagated.
