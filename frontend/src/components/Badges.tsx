import type { SubscriptionStatus, BillingCycle, AutoRenewal } from '../types';

const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: 'Active',
  under_review: 'Under Review',
  renewal_approved: 'Renewal Approved',
  cancellation_planned: 'Cancel Planned',
  cancelled: 'Cancelled',
};

const CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  half_yearly: 'Half-Yearly',
  yearly: 'Yearly',
  one_time: 'One-Time',
};

const AUTORENEWAL_LABELS: Record<AutoRenewal, string> = {
  yes: 'Auto-renews',
  no: 'Manual',
  unknown: 'Unknown',
};

export function StatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <span className={`badge badge-${status}`}>
      {status === 'active' && '●'} {STATUS_LABELS[status]}
    </span>
  );
}

export function CycleBadge({ cycle }: { cycle: BillingCycle }) {
  return <span className="badge badge-cycle">{CYCLE_LABELS[cycle]}</span>;
}

export function AutoRenewalBadge({ value }: { value: AutoRenewal }) {
  return (
    <span className={`badge ${value === 'yes' ? 'badge-active' : value === 'no' ? 'badge-cancelled' : 'badge-under_review'}`}>
      {AUTORENEWAL_LABELS[value]}
    </span>
  );
}

export function DemoBadge() {
  return <span className="badge badge-demo">Demo</span>;
}

export function UrgencyBadge({ days }: { days: number }) {
  if (days < 0) return <span className="badge badge-overdue">Overdue</span>;
  if (days <= 14) return <span className="badge badge-soon">{days}d</span>;
  return <span className="badge badge-later">{days}d</span>;
}

export function formatCurrency(amount: string | number, currency: string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
