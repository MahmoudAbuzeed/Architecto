# Enterprise Marketing Strategy for Architecto

## 1. Features Enterprises Actually Pay For

| Feature | Current Status | Enterprise Priority |
|---------|---------------|-------------------|
| Team collaboration | Yes (`Team` model) | High |
| SSO / Google OAuth | Yes (Google only) | Need SAML/Okta |
| Admin dashboard | Yes (`admin/`) | High |
| Usage analytics | Partial | Need per-team reporting |
| Role-based access | Basic | Need granular roles |
| Private/internal designs | No | Critical |
| Custom templates | Partial (gallery) | High |
| Audit logs | No | Required for compliance |
| SOC 2 / Security docs | No | Gatekeeping requirement |

---

## 2. Enterprise-Ready Features to Build (Priority Order)

### Tier 1 — Must Have to Sell to Any Enterprise

- **SAML/SSO** (Okta, Azure AD) — Google OAuth alone won't pass procurement
- **Org-level workspaces** — private designs visible only to team members
- **Seat-based billing** — per-seat enterprise plan
- **Audit logs** — who created/modified what and when

### Tier 2 — Differentiators

- **Architecture Decision Records (ADRs)** — auto-generated from design sessions
- **Export to Confluence/Notion** — enterprises live in these tools
- **Custom architecture templates** — companies upload their own standards
- **Integration with CI/CD** — validate architecture against actual infrastructure

### Tier 3 — Retention

- **Team learning paths** — manager assigns system design topics to engineers
- **Progress dashboards** — track team skill development
- **Internal design gallery** — share approved patterns across the org

---

## 3. Go-To-Market Channels

| Channel | Cost | Effectiveness | Action |
|---------|------|---------------|--------|
| **Bottom-up adoption** | Free | Highest | Free tier for individuals → they bring it to work |
| **Dev community content** | Low | High | Blog posts, YouTube on system design topics |
| **LinkedIn targeting** | Medium | Medium | Target Engineering Managers, VPs of Eng |
| **Tech conferences** | High | High | Demo at QCon, DevOps Days, local meetups |
| **Product Hunt launch** | Free | Medium | Good for initial visibility |
| **Partnership with bootcamps** | Low | Medium | They recommend you for interview prep |

---

## 4. Pricing Strategy

| Plan | Price | Includes |
|------|-------|----------|
| **Free** | $0 | 3 designs/month, basic learn mode |
| **Pro** | $15/mo | Unlimited designs, full learn + interview prep |
| **Team** | $25/seat/mo | Shared workspace, team analytics, priority support |
| **Enterprise** | Custom | SSO, audit logs, SLA, dedicated support |

---

## 5. Action Plan

### Month 1-2: Bottom-up Growth

- Make free tier generous enough that engineers use it daily
- Add "Made with Architecto" watermark on exported designs (free marketing)
- Write 5-10 blog posts on system design topics (SEO)
- Launch on Product Hunt

### Month 3-4: Team Features

- Build org workspaces and seat-based billing
- Add Confluence/Notion export
- Create a "Team" landing page targeting engineering managers

### Month 5-6: Enterprise Readiness

- Implement SAML SSO
- Add audit logs
- Create security documentation
- Start outbound sales to mid-size companies (500-2000 employees)

---

## 6. Unique Selling Points

> "Architecto is the only tool that lets your team **design, review, learn, and practice** system architecture — all powered by AI."

### Key Messages

- **For Engineering Managers:** "Onboard new engineers 2x faster with AI-guided architecture learning"
- **For VPs of Engineering:** "Standardize architecture decisions across teams with shared templates and AI review"
- **For Individual Engineers:** "Ace your system design interviews with AI-powered practice"
- **For CTOs:** "Reduce architecture review meetings by 50% — let AI generate the first draft"

---

## 7. Competitor Analysis

| Company | What They Do Well | Our Advantage |
|---------|------------------|---------------|
| Lucidchart | Enterprise diagramming | AI-powered generation |
| Miro | Team whiteboarding | Architecture-specific |
| Educative | System design courses | Learning + real tooling combined |
| Eraser.io | AI diagrams | Learn mode + interview prep |

---

## Key Takeaway

Don't sell to enterprises directly on day one. Get individual engineers hooked first (bottom-up), then build the enterprise features they'll request when they try to bring Architecto into their company. That's how Slack, Figma, and Notion all did it.
