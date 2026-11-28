import { z } from 'zod';

export const BillingCycleEnum = z.enum(['monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time']);
export const StatusEnum = z.enum(['active', 'under_review', 'renewal_approved', 'cancellation_planned', 'cancelled']);
export const AutoRenewalEnum = z.enum(['yes', 'no', 'unknown']);

export const CreateSubscriptionSchema = z.object({
  vendor_name: z.string().min(1, 'Vendor name is required').max(200),
  service_name: z.string().min(1).max(200).optional(),
  category: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  amount: z.number().nonnegative('Amount must be non-negative'),
  currency: z.string().length(3, 'Currency must be a 3-letter ISO code').default('INR').optional(),
  billing_cycle: BillingCycleEnum,
  renewal_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'renewal_date must be YYYY-MM-DD format'),
  cancellation_deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notice_period_days: z.number().int().nonnegative().optional(),
  owner: z.string().max(200).optional(),
  status: StatusEnum.default('active').optional(),
  auto_renewal: AutoRenewalEnum.default('unknown').optional(),
  reminder_days_before: z.number().int().nonnegative().default(30).optional(),
});

export const UpdateSubscriptionSchema = z.object({
  vendor_name: z.string().min(1).max(200).optional(),
  service_name: z.string().min(1).max(200).optional(),
  category: z.string().max(100).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  amount: z.number().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  billing_cycle: BillingCycleEnum.optional(),
  renewal_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  cancellation_deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  notice_period_days: z.number().int().nonnegative().optional().nullable(),
  owner: z.string().max(200).optional().nullable(),
  status: StatusEnum.optional(),
  auto_renewal: AutoRenewalEnum.optional(),
  reminder_days_before: z.number().int().nonnegative().optional(),
});

export const ListSubscriptionsSchema = z.object({
  search: z.string().optional(),
  status: StatusEnum.optional(),
  category: z.string().optional(),
  billing_cycle: BillingCycleEnum.optional(),
  renewal_date_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  renewal_date_to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.number().int().positive().max(200).default(50).optional(),
  offset: z.number().int().nonnegative().default(0).optional(),
});

export const GetUpcomingRenewalsSchema = z.object({
  days_ahead: z.number().int().positive().max(365).default(30).optional(),
  limit: z.number().int().positive().max(200).default(50).optional(),
});

export type CreateSubscriptionInput = z.infer<typeof CreateSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof UpdateSubscriptionSchema>;
export type ListSubscriptionsInput = z.infer<typeof ListSubscriptionsSchema>;
export type GetUpcomingRenewalsInput = z.infer<typeof GetUpcomingRenewalsSchema>;
