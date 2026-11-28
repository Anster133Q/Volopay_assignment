# RenewalRadar — Demo Script & Founder Video Outline

## 5-Minute Founder Pitch Video Script

---

### [0:00–0:45] Who I Am (45 seconds)

> "Hi, I'm [Your Name]. I'm building RenewalRadar.
>
> I've spent [X years] working in [relevant background — startup ops, finance, SaaS]. I've personally watched teams lose tens of thousands of rupees to SaaS subscriptions that nobody remembered to cancel — Zoom seats for departed employees, design tools nobody opened after the trial, enterprise plans auto-renewing at 3× the original price.
>
> That's the problem I'm solving."

---

### [0:45–1:15] Your Best Work (30 seconds)

> "[One genuine, substantiated achievement — fill this in yourself. Examples:]
> - 'At [Company], I cut SaaS spend by 35% in 90 days by auditing 60 subscriptions across 12 tools.'
> - 'I built and shipped [Product] to [N] users while managing operations across [X] countries.'
> Use only facts you can back up."

---

### [1:15–2:15] Why This Business Will Win (1 minute)

> "Every startup I know tracks their SaaS subscriptions in a spreadsheet. If they're lucky.
>
> The real problem isn't just remembering renewal dates — it's that this information is scattered: across inboxes, Notion docs, the memory of whoever set up the tool.
>
> Existing tools like Vendr cost $20,000 a year. They're built for procurement teams at enterprises. There's nothing good for a 20-person startup paying ₹5 lakh a year on SaaS.
>
> RenewalRadar is a focused renewal-control workspace: a live dashboard, reminders, ownership tracking, and — uniquely — Claude can create and retrieve records with natural language.
>
> But here's the key: this isn't an AI tool. Claude does the thinking; RenewalRadar does the saving. The dashboard stays live and keeps working after every conversation ends. That's what makes it a real business — not just a chat session."

---

### [2:15–4:15] Demo (2 minutes)

#### [2:15] Open Claude — type the request
> "Watch this. I'm going to add a subscription with one sentence."

Type in Claude:
```
Add our Figma subscription. It costs ₹12,000 per year. 
It renews on January 15, 2027. The cancellation deadline 
is December 15, 2026. Owner is Aniket. Auto-renewal is 
enabled. Remind us 30 days before renewal.
```

#### [2:35] Show Claude calling the MCP tool
> "Claude calls the create_subscription tool on the RenewalRadar server. No AI is running inside this app. Claude is using its own reasoning to structure the data — RenewalRadar just receives the validated fields and saves them."

Show the tool call result with the returned subscription ID.

#### [2:50] Switch to RenewalRadar dashboard
> "Let me refresh the dashboard."

Point out:
- The Figma record appears in **All Subscriptions**
- It appears in **Upcoming Renewals** (countdown + urgency colour)
- The reminder window is calculated: 30 days before January 15 = December 16

#### [3:10] Edit the record in the app
> "Now a human takes over. Maybe Aniket left the team. I'll change the owner to Priya."

Click Edit → Change owner → Save.
> "Saved. The edit persists even after I close the tab, restart the server, or end the Claude conversation. That's the whole point."

#### [3:30] Return to Claude — read the updated record
Type in Claude:
```
List all my subscriptions.
```
Or: `Get subscription [ID from earlier].`

> "Claude sees Priya as the owner. The source of truth is the database. Claude is just a natural-language interface to it."

#### [3:55] Show upcoming renewals / reminder view
> "The Upcoming Renewals view shows urgency colour-coding. Red = overdue, orange = due in 14 days, green = safe. The reminder window indicator tells me whether we're inside the alert period."

---

### [4:15–5:00] The Money (45 seconds)

> "Cost to run: about ₹1,250 per month on Render.com for hosting and database — fixed. Marginal cost per customer is roughly ₹30–₹50 per month in infrastructure. No AI inference cost — the customer uses their own Claude plan.
>
> Pricing: free tier up to 10 subscriptions. Growth plan at ₹499–₹999 per month. Business tier at ₹2,499 per month for teams.
>
> Break-even at 3 paying customers.
>
> First 100 customers: founder-led outreach to startup ops teams, demos in Indian founder communities, a SaaS-audit checklist as a lead magnet.
>
> Year 1: validate willingness to pay, add email reminders, multi-user workspaces. Year 3: vendor governance, spend analytics, integrations with Zoho and Tally.
>
> RenewalRadar is the operational layer that Claude can't be on its own — it's always on, always up-to-date, and built for a whole team."

---

## 2-Minute Live Demo Sequence (for evaluators)

**Pre-requisites:** Server running, dashboard open, Claude connected to MCP.

| Time | Action |
|---|---|
| 0:00 | Open Claude. Paste the Figma subscription prompt. |
| 0:20 | Watch Claude call `create_subscription`. Show returned ID. |
| 0:35 | Open RenewalRadar. Refresh. Show Figma in All Subscriptions. |
| 0:50 | Navigate to Upcoming Renewals. Show countdown + urgency. |
| 1:05 | Click Edit on Figma. Change owner from Aniket to Priya. Save. |
| 1:15 | Refresh page. Show Priya as owner (persistence check). |
| 1:25 | Return to Claude. Ask: "List all my subscriptions." |
| 1:40 | Show Claude sees updated owner. |
| 1:50 | Ask Claude: "What is our total monthly SaaS spend?" |
| 2:00 | Show `get_spend_summary` result. |

---

## Key Talking Points

- **No AI inside the app** — zero AI API calls, no model inference, no AI keys
- **Claude thinks; RenewalRadar saves** — clear separation
- **Persistent after conversations end** — the dashboard keeps working
- **Real business logic** — spend calculations, urgency detection, reminder windows
- **Team-ready** — ownership, status, decision tracking
- **India-first pricing** — INR default, affordable tiers
