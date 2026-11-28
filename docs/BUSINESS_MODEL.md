# RenewalRadar — Business Model

## Target Segment

**Primary:** Startup founders and finance/operations managers at seed-to-Series-A companies (10–100 employees) managing 5–50+ SaaS tools.

**Secondary:** Agencies, boutique consultancies, and growing teams with complex recurring vendor spend.

---

## Problem

Businesses track recurring subscriptions and vendor agreements across spreadsheets, email inboxes, and individual employees' calendars. This creates:

1. **Missed renewals** — Subscriptions renew unexpectedly, often at higher rates
2. **Zombie subscriptions** — Tools nobody uses still billing monthly
3. **No ownership** — Nobody knows who manages a vendor relationship
4. **Dispersed information** — Contract details scattered across drives and messages
5. **No spend visibility** — Difficult to review total recurring spend in one place

**Estimated cost of poor renewal management:** 20–30% of SaaS spend wasted at a 50-person company (industry anecdote, not verified).

---

## Value Proposition

A central workspace that:
- Stores every vendor and subscription record persistently
- Shows upcoming renewal and cancellation deadlines clearly
- Assigns owners and tracks decisions
- Sends reminders before deadlines
- Lets Claude create records via natural language (no manual data entry)
- Keeps working and showing data after every Claude conversation ends

**Why RenewalRadar instead of only Claude:**
Claude can help interpret a contract in a conversation. It cannot, by itself:
- Maintain a persistent database across sessions
- Show a shared dashboard to a whole team
- Trigger reminders on a schedule
- Keep a searchable, editable audit trail
- Serve data back to Claude in future sessions

---

## Pricing Hypothesis

*Note: These are proposed, unvalidated price points. No customers have confirmed willingness to pay at these figures.*

| Tier | Price | Inclusions |
|---|---|---|
| **Free / Trial** | ₹0 | Up to 10 subscriptions, 1 user |
| **Growth** | ₹499–₹999 / month | Up to 100 subscriptions, 5 users, email reminders |
| **Business** | ₹2,499–₹4,999 / month | Unlimited subscriptions, team ownership, audit log, priority support |

**Annual pricing:** 20% discount to encourage commitment and reduce churn.

The customer uses their own Claude plan. RenewalRadar incurs **no per-request AI inference cost**.

---

## Infrastructure Cost Assumptions

*All figures are approximate monthly costs at low scale (~50 customers).*

| Item | Cost (monthly) |
|---|---|
| Render Web Service (Starter, 1x) | ~$7 USD (~₹580) |
| Render PostgreSQL (Starter) | ~$7 USD (~₹580) |
| Email delivery (Resend, free tier up to 3,000 emails/mo) | ₹0 |
| Domain name | ~₹83/mo (₹1,000/year) |
| **Total fixed** | ~₹1,250/month |
| Marginal cost per additional customer | ~₹25–₹50/month (storage, bandwidth) |

**Unit economics at ₹499/month per customer:**
- Gross margin at 50 customers: (50 × ₹499) − ₹1,250 − (50 × ₹40) = ₹22,460/month ≈ 90% gross margin
- Break-even: ~3 paying customers

*These are projections based on stated Render pricing. Actual costs depend on usage, scaling, and plan selection.*

---

## First 100 Customers — Acquisition Plan

*Proposed strategy, not validated pipeline.*

### Phase 1: Founder-led outreach (Month 1–2)
- Direct outreach to 50–100 startup founders and ops managers in personal network
- LinkedIn DMs with a 2-minute Loom demo showing Claude → dashboard workflow
- Target: 10 beta users on free tier

### Phase 2: Community presence (Month 2–4)
- Post in Indian startup communities: YC India, Headstart, SaaSBoomi, LinkedIn groups
- Share a "SaaS Renewal Checklist" as a lead magnet
- Target: 20–30 more trial users

### Phase 3: Content and referrals (Month 3–6)
- Write: "How we saved ₹2L/year by auditing our SaaS stack"
- Offer referral: free month for each paying referral
- Partner with chartered accountants and finance consultants serving SMBs
- Target: 50+ paying customers

### Phase 4: Product-led growth
- In-app sharing: "Share this renewal calendar with your CFO"
- Workspace invites create multi-seat demand
- Integration announcements in Claude/MCP communities

---

## One-Year Direction

*Directional milestones, not guaranteed forecasts.*

- Validate willingness to pay with 20–50 paying customers
- Add email reminders (Resend or Postmark)
- Add multi-user workspaces with role-based access
- Build Slack notification integration
- Collect renewal decision history (approved / cancelled)
- Publish case study from one real customer (with permission)

---

## Three-Year Direction

*Directional outlook, not a forecast.*

- Expand into vendor governance: approval workflows, budget controls
- Spend analytics: year-over-year trend, benchmark vs. industry
- Contract storage: upload and annotate vendor contracts
- Integrations: accounting tools (Zoho Books, Tally), SSO, HRIS
- AI stays on the customer's side: Claude (or future assistants) continues to provide natural-language interface; RenewalRadar provides the durable operational layer
- Potential for white-labelling to accounting firms serving SMB clients

---

## Assumptions vs. Verified Facts

| Claim | Status |
|---|---|
| There is a market for subscription management tools | Assumption — supported by existence of Vendr, Torii, Zluri at enterprise scale |
| SMBs/startups underserved at ₹499–₹999 price point | Assumption — not validated |
| ₹1,250/month infrastructure cost at launch | Verified against Render.com published pricing |
| 90% gross margin | Projected, based on cost model above |
| Zero AI inference cost per customer | Verified — no AI API in this app |
| 10 beta users reachable in Month 1 | Assumption |
