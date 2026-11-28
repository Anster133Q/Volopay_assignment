# RenewalRadar — MCP Setup Guide

## MCP Endpoint

| Environment | URL |
|---|---|
| **Production** | `https://renewalradar-server.onrender.com/mcp` |
| **Local dev** | `http://localhost:3001/mcp` |

## Transport

**Streamable HTTP** (`@modelcontextprotocol/sdk` v1.x) — stateless mode.  
Each request is independent. No session persistence required.

---

## Connecting to Claude.ai

### Step 1 — Open Settings
Go to [claude.ai](https://claude.ai) → Click your avatar → **Settings** → **Integrations**

### Step 2 — Add Integration
Click **Add Integration** and fill in:
- **Name:** `RenewalRadar`
- **URL:** `https://renewalradar-server.onrender.com/mcp`

### Step 3 — Save and test
Save, start a new conversation, and try:
> "What tools do you have from RenewalRadar?"

You should see 7 tools listed.

---

## Available Tools

| Tool | Purpose |
|---|---|
| `create_subscription` | Create a new vendor/subscription record |
| `list_subscriptions` | List records with filters (search, status, date range) |
| `get_subscription` | Retrieve one record by UUID |
| `update_subscription` | Update any fields by UUID |
| `delete_subscription` | Delete a record (requires `confirm: true`) |
| `get_upcoming_renewals` | Renewals in a time window, sorted by date |
| `get_spend_summary` | Active recurring spend, monthly equivalents |

---

## Example Prompts

```
# Create a subscription
Add our Figma subscription. It costs ₹12,000 per year, renews on January 15, 2027.
The cancellation deadline is December 15, 2026. Owner is Aniket. Auto-renewal is enabled.
Remind me 30 days before.

# List subscriptions  
Show me all my active subscriptions.

# Check upcoming renewals
What SaaS subscriptions renew in the next 60 days?

# Get spend summary
What is our total monthly SaaS spend?

# Update a record
Change the owner of subscription [ID] to Priya Mehta.

# Delete a record
Delete subscription [ID]. I confirm.
```

---

## Troubleshooting

| Issue | Fix |
|---|---|
| "No tools found" | Restart conversation after saving integration |
| Connection error | Verify URL is exactly as above, including `/mcp` |
| Validation error | Check the error message — it names the invalid field |
| Record not visible | Refresh the dashboard; check server logs |
| Claude plan restrictions | Some free plans don't support custom MCP servers |

---

## Security Notes

- No authentication required for demo (single shared workspace)
- No AI API keys anywhere in the app
- Parameterized database queries (Prisma ORM)
- Input validation via Zod on every tool call
- No arbitrary SQL, filesystem access, or URL fetching via tools
