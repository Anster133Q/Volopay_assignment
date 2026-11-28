import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  createSubscription,
  listSubscriptions,
  getSubscription,
  updateSubscription,
  deleteSubscription,
  getUpcomingRenewals,
  getSpendSummary,
} from '../services/subscriptions';
import {
  CreateSubscriptionSchema,
  UpdateSubscriptionSchema,
  ListSubscriptionsSchema,
  GetUpcomingRenewalsSchema,
} from '../validators/subscriptions';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'RenewalRadar',
    version: '1.0.0',
  });

  // ─── Tool: create_subscription ────────────────────────────────────────────
  server.tool(
    'create_subscription',
    'Create a new vendor/subscription record in RenewalRadar. Use this when a user wants to track a new SaaS subscription, vendor contract, or recurring payment.',
    {
      vendor_name: z.string().min(1).describe('The vendor or company name (e.g. Figma, AWS, Slack). Required.'),
      service_name: z.string().optional().describe('The specific service or plan name. Defaults to vendor_name if omitted.'),
      category: z.string().optional().describe('Category such as Software, Cloud, Marketing, HR, Other.'),
      description: z.string().optional().describe('Additional notes about this subscription or contract.'),
      amount: z.number().nonnegative().describe('The recurring cost as a number (e.g. 12000). Required.'),
      currency: z.string().optional().describe('3-letter ISO currency code (e.g. INR, USD). Defaults to INR.'),
      billing_cycle: z.enum(['monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time']).describe('How often this is billed. Required.'),
      renewal_date: z.string().describe('The next renewal date in YYYY-MM-DD format. Required.'),
      cancellation_deadline: z.string().optional().describe('Last date to cancel before auto-renewal, in YYYY-MM-DD format.'),
      notice_period_days: z.number().int().nonnegative().optional().describe('Number of days notice required before cancellation.'),
      owner: z.string().optional().describe('Person or team responsible for this subscription.'),
      status: z.enum(['active', 'under_review', 'renewal_approved', 'cancellation_planned', 'cancelled']).optional().describe('Current status. Defaults to active.'),
      auto_renewal: z.enum(['yes', 'no', 'unknown']).optional().describe('Whether the subscription auto-renews. Defaults to unknown.'),
      reminder_days_before: z.number().int().nonnegative().optional().describe('Days before renewal to trigger a reminder. Defaults to 30.'),
    },
    async (args) => {
      try {
        const parsed = CreateSubscriptionSchema.safeParse(args);
        if (!parsed.success) {
          const errors = parsed.error.flatten();
          return {
            content: [{
              type: 'text',
              text: `❌ Validation error:\n${JSON.stringify(errors, null, 2)}`,
            }],
            isError: true,
          };
        }
        const sub = await createSubscription(parsed.data);
        return {
          content: [{
            type: 'text',
            text: `✅ Subscription created successfully!\n\n**ID:** ${sub.id}\n**Vendor:** ${sub.vendor_name}\n**Service:** ${sub.service_name}\n**Amount:** ${sub.currency} ${sub.amount} (${sub.billing_cycle})\n**Renewal Date:** ${sub.renewal_date.toISOString().split('T')[0]}\n**Owner:** ${sub.owner ?? 'Not assigned'}\n**Status:** ${sub.status}\n**Reminder:** ${sub.reminder_days_before} days before renewal\n\nYou can view and edit this record at the RenewalRadar dashboard.`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ Error creating subscription: ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: list_subscriptions ─────────────────────────────────────────────
  server.tool(
    'list_subscriptions',
    'List vendor/subscription records in RenewalRadar with optional filters. Use this to show the user their tracked subscriptions.',
    {
      search: z.string().optional().describe('Search term to filter by vendor or service name.'),
      status: z.enum(['active', 'under_review', 'renewal_approved', 'cancellation_planned', 'cancelled']).optional().describe('Filter by status.'),
      category: z.string().optional().describe('Filter by category.'),
      billing_cycle: z.enum(['monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time']).optional().describe('Filter by billing cycle.'),
      renewal_date_from: z.string().optional().describe('Filter renewals from this date (YYYY-MM-DD).'),
      renewal_date_to: z.string().optional().describe('Filter renewals up to this date (YYYY-MM-DD).'),
      limit: z.number().int().positive().max(200).optional().describe('Maximum number of results (default 50).'),
      offset: z.number().int().nonnegative().optional().describe('Offset for pagination (default 0).'),
    },
    async (args) => {
      try {
        const parsed = ListSubscriptionsSchema.safeParse(args);
        if (!parsed.success) {
          return {
            content: [{ type: 'text', text: `❌ Invalid parameters: ${JSON.stringify(parsed.error.flatten())}` }],
            isError: true,
          };
        }
        const result = await listSubscriptions(parsed.data);
        if (result.items.length === 0) {
          return {
            content: [{ type: 'text', text: '📭 No subscriptions found matching your criteria.' }],
          };
        }
        const lines = result.items.map(s =>
          `• **${s.vendor_name}** (${s.service_name}) | ${s.currency} ${s.amount} ${s.billing_cycle} | Renews: ${s.renewal_date.toISOString().split('T')[0]} | Status: ${s.status} | Owner: ${s.owner ?? 'N/A'} | ID: ${s.id}`
        );
        return {
          content: [{
            type: 'text',
            text: `📋 Found ${result.total} subscription(s) (showing ${result.items.length}):\n\n${lines.join('\n')}`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ Error listing subscriptions: ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: get_subscription ───────────────────────────────────────────────
  server.tool(
    'get_subscription',
    'Retrieve a single subscription record by its ID from RenewalRadar.',
    {
      id: z.string().uuid().describe('The UUID of the subscription to retrieve.'),
    },
    async ({ id }) => {
      try {
        const sub = await getSubscription(id);
        const renewal = sub.renewal_date.toISOString().split('T')[0];
        const deadline = sub.cancellation_deadline ? sub.cancellation_deadline.toISOString().split('T')[0] : 'N/A';
        return {
          content: [{
            type: 'text',
            text: `📄 **Subscription Details**\n\n**ID:** ${sub.id}\n**Vendor:** ${sub.vendor_name}\n**Service:** ${sub.service_name}\n**Category:** ${sub.category ?? 'N/A'}\n**Description:** ${sub.description ?? 'N/A'}\n**Amount:** ${sub.currency} ${sub.amount} (${sub.billing_cycle})\n**Renewal Date:** ${renewal}\n**Cancellation Deadline:** ${deadline}\n**Notice Period:** ${sub.notice_period_days ?? 'N/A'} days\n**Owner:** ${sub.owner ?? 'Not assigned'}\n**Status:** ${sub.status}\n**Auto-renewal:** ${sub.auto_renewal}\n**Reminder:** ${sub.reminder_days_before} days before renewal\n**Created:** ${sub.created_at.toISOString().split('T')[0]}\n**Updated:** ${sub.updated_at.toISOString().split('T')[0]}`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: update_subscription ────────────────────────────────────────────
  server.tool(
    'update_subscription',
    'Update an existing subscription record in RenewalRadar. Only the fields you provide will be updated; others remain unchanged.',
    {
      id: z.string().uuid().describe('The UUID of the subscription to update. Required.'),
      vendor_name: z.string().min(1).optional().describe('New vendor name.'),
      service_name: z.string().min(1).optional().describe('New service name.'),
      category: z.string().optional().describe('New category.'),
      description: z.string().optional().describe('New description or notes.'),
      amount: z.number().nonnegative().optional().describe('New recurring cost.'),
      currency: z.string().optional().describe('New currency (3-letter ISO code).'),
      billing_cycle: z.enum(['monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time']).optional().describe('New billing cycle.'),
      renewal_date: z.string().optional().describe('New renewal date (YYYY-MM-DD).'),
      cancellation_deadline: z.string().optional().describe('New cancellation deadline (YYYY-MM-DD).'),
      notice_period_days: z.number().int().nonnegative().optional().describe('New notice period in days.'),
      owner: z.string().optional().describe('New owner or team.'),
      status: z.enum(['active', 'under_review', 'renewal_approved', 'cancellation_planned', 'cancelled']).optional().describe('New status.'),
      auto_renewal: z.enum(['yes', 'no', 'unknown']).optional().describe('Updated auto-renewal setting.'),
      reminder_days_before: z.number().int().nonnegative().optional().describe('Updated reminder lead time in days.'),
    },
    async ({ id, ...rest }) => {
      try {
        const parsed = UpdateSubscriptionSchema.safeParse(rest);
        if (!parsed.success) {
          return {
            content: [{ type: 'text', text: `❌ Validation error: ${JSON.stringify(parsed.error.flatten())}` }],
            isError: true,
          };
        }
        const sub = await updateSubscription(id, parsed.data);
        return {
          content: [{
            type: 'text',
            text: `✅ Subscription updated!\n\n**ID:** ${sub.id}\n**Vendor:** ${sub.vendor_name}\n**Service:** ${sub.service_name}\n**Amount:** ${sub.currency} ${sub.amount} (${sub.billing_cycle})\n**Renewal Date:** ${sub.renewal_date.toISOString().split('T')[0]}\n**Owner:** ${sub.owner ?? 'Not assigned'}\n**Status:** ${sub.status}\n**Updated:** ${sub.updated_at.toISOString()}`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: delete_subscription ────────────────────────────────────────────
  server.tool(
    'delete_subscription',
    'Delete a subscription record permanently from RenewalRadar. Requires explicit confirmation.',
    {
      id: z.string().uuid().describe('The UUID of the subscription to delete. Required.'),
      confirm: z.boolean().describe('Must be set to true to confirm deletion. This is a safeguard against accidental deletions.'),
    },
    async ({ id, confirm }) => {
      try {
        if (!confirm) {
          return {
            content: [{ type: 'text', text: '⚠️ Deletion not confirmed. Set confirm=true to proceed with deleting this subscription.' }],
          };
        }
        const result = await deleteSubscription(id);
        return {
          content: [{
            type: 'text',
            text: `🗑️ Subscription ${result.id} has been permanently deleted.`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: get_upcoming_renewals ──────────────────────────────────────────
  server.tool(
    'get_upcoming_renewals',
    'Get a list of subscriptions with upcoming renewal dates within a specified number of days. Sorted by nearest renewal date.',
    {
      days_ahead: z.number().int().positive().max(365).optional().describe('How many days ahead to look for renewals (default 30, max 365).'),
      limit: z.number().int().positive().max(200).optional().describe('Maximum number of results (default 50).'),
    },
    async (args) => {
      try {
        const parsed = GetUpcomingRenewalsSchema.safeParse(args);
        if (!parsed.success) {
          return {
            content: [{ type: 'text', text: `❌ Invalid parameters: ${JSON.stringify(parsed.error.flatten())}` }],
            isError: true,
          };
        }
        const items = await getUpcomingRenewals(parsed.data);
        if (items.length === 0) {
          return {
            content: [{ type: 'text', text: `📅 No renewals due in the next ${parsed.data.days_ahead ?? 30} days.` }],
          };
        }
        const lines = items.map(s => {
          const urgency = s.days_until_renewal <= 7 ? '🔴' : s.days_until_renewal <= 14 ? '🟠' : '🟡';
          return `${urgency} **${s.vendor_name}** (${s.service_name})\n   Renews: ${new Date(s.renewal_date).toISOString().split('T')[0]} (${s.days_until_renewal} days) | ${s.currency} ${s.amount} ${s.billing_cycle} | Owner: ${s.owner ?? 'N/A'} | Status: ${s.status}${s.reminder_due ? ' | ⏰ Reminder due' : ''}`;
        });
        return {
          content: [{
            type: 'text',
            text: `📅 **Upcoming Renewals (next ${parsed.data.days_ahead ?? 30} days)**\n\n${lines.join('\n\n')}`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ Error: ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  // ─── Tool: get_spend_summary ──────────────────────────────────────────────
  server.tool(
    'get_spend_summary',
    'Get a summary of active recurring spend across all subscriptions, grouped by currency and billing cycle, with monthly-equivalent calculations.',
    {},
    async () => {
      try {
        const summary = await getSpendSummary();
        const lines = summary.currencies.map(c => {
          const cycleLines = Object.entries(c.by_cycle).map(
            ([cycle, data]) => `  • ${cycle}: ${c.currency} ${data.total.toFixed(2)} total, ${data.count} sub(s), ~${data.monthly_equiv.toFixed(2)}/mo equiv.`
          );
          return `**${c.currency}** — ${c.subscription_count} subscription(s)\n  Monthly equivalent total: ${c.currency} ${c.total_monthly_equivalent.toFixed(2)}/mo\n${cycleLines.join('\n')}`;
        });
        return {
          content: [{
            type: 'text',
            text: `💰 **Spend Summary** (${summary.total_active_subscriptions} active subscriptions)\n\n${lines.join('\n\n')}\n\n_${summary.note}_`,
          }],
        };
      } catch (err: unknown) {
        return {
          content: [{ type: 'text', text: `❌ Error: ${err instanceof Error ? err.message : String(err)}` }],
          isError: true,
        };
      }
    }
  );

  return server;
}
