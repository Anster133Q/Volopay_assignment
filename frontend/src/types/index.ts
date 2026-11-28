export type BillingCycle = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly' | 'one_time';
export type SubscriptionStatus = 'active' | 'under_review' | 'renewal_approved' | 'cancellation_planned' | 'cancelled';
export type AutoRenewal = 'yes' | 'no' | 'unknown';

export interface Subscription {
  id: string;
  vendor_name: string;
  service_name: string;
  category: string | null;
  description: string | null;
  amount: string; // Decimal serialized as string
  currency: string;
  billing_cycle: BillingCycle;
  renewal_date: string; // ISO string
  cancellation_deadline: string | null;
  notice_period_days: number | null;
  owner: string | null;
  status: SubscriptionStatus;
  auto_renewal: AutoRenewal;
  reminder_days_before: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpcomingRenewal extends Subscription {
  days_until_renewal: number;
  reminder_due: boolean;
  monthly_equivalent: number;
}

export interface ListResult {
  items: Subscription[];
  total: number;
  limit: number;
  offset: number;
}

export interface DashboardStats {
  total_active: number;
  renewals_next_30_days: number;
  requires_review: number;
  monthly_spend_inr: number;
}

export interface CreateSubscriptionForm {
  vendor_name: string;
  service_name: string;
  category: string;
  description: string;
  amount: number | string;
  currency: string;
  billing_cycle: BillingCycle;
  renewal_date: string;
  cancellation_deadline: string;
  notice_period_days: string | number;
  owner: string;
  status: SubscriptionStatus;
  auto_renewal: AutoRenewal;
  reminder_days_before: string | number;
}
