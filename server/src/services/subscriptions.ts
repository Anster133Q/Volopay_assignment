import { PrismaClient, Prisma } from '@prisma/client';
import {
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
  ListSubscriptionsInput,
  GetUpcomingRenewalsInput,
} from '../validators/subscriptions';

const prisma = new PrismaClient();
export { prisma };

// Monthly-equivalent spend calculation
export function calcMonthlyEquivalent(amount: number, billingCycle: string): number {
  switch (billingCycle) {
    case 'monthly':     return amount;
    case 'quarterly':   return amount / 3;
    case 'half_yearly': return amount / 6;
    case 'yearly':      return amount / 12;
    case 'one_time':    return 0;
    default:            return 0;
  }
}

export async function createSubscription(input: CreateSubscriptionInput) {
  return prisma.subscription.create({
    data: {
      vendor_name:          input.vendor_name,
      service_name:         input.service_name ?? input.vendor_name,
      category:             input.category,
      description:          input.description,
      amount:               Number(input.amount),
      currency:             (input.currency ?? 'INR').toUpperCase(),
      billing_cycle:        input.billing_cycle,
      renewal_date:         new Date(input.renewal_date),
      cancellation_deadline: input.cancellation_deadline ? new Date(input.cancellation_deadline) : null,
      notice_period_days:   input.notice_period_days,
      owner:                input.owner,
      status:               input.status ?? 'active',
      auto_renewal:         input.auto_renewal ?? 'unknown',
      reminder_days_before: input.reminder_days_before ?? 30,
    },
  });
}

export async function listSubscriptions(input: ListSubscriptionsInput) {
  const where: Prisma.SubscriptionWhereInput = {};

  if (input.search) {
    where.OR = [
      { vendor_name:  { contains: input.search, mode: 'insensitive' } },
      { service_name: { contains: input.search, mode: 'insensitive' } },
    ];
  }
  if (input.status)       where.status        = input.status;
  if (input.category)     where.category      = { contains: input.category, mode: 'insensitive' };
  if (input.billing_cycle) where.billing_cycle = input.billing_cycle;
  if (input.renewal_date_from || input.renewal_date_to) {
    where.renewal_date = {};
    if (input.renewal_date_from) (where.renewal_date as Prisma.DateTimeFilter).gte = new Date(input.renewal_date_from);
    if (input.renewal_date_to)   (where.renewal_date as Prisma.DateTimeFilter).lte = new Date(input.renewal_date_to);
  }

  const [items, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      orderBy: { renewal_date: 'asc' },
      take:    input.limit  ?? 50,
      skip:    input.offset ?? 0,
    }),
    prisma.subscription.count({ where }),
  ]);

  return { items, total, limit: input.limit ?? 50, offset: input.offset ?? 0 };
}

export async function getSubscription(id: string) {
  const sub = await prisma.subscription.findUnique({ where: { id } });
  if (!sub) throw new Error(`Subscription with ID "${id}" not found`);
  return sub;
}

export async function updateSubscription(id: string, input: UpdateSubscriptionInput) {
  await getSubscription(id);

  const data: Prisma.SubscriptionUpdateInput = {};
  if (input.vendor_name           !== undefined) data.vendor_name           = input.vendor_name;
  if (input.service_name          !== undefined) data.service_name          = input.service_name;
  if (input.category              !== undefined) data.category              = input.category;
  if (input.description           !== undefined) data.description           = input.description;
  if (input.amount                !== undefined) data.amount                = Number(input.amount);
  if (input.currency              !== undefined) data.currency              = input.currency.toUpperCase();
  if (input.billing_cycle         !== undefined) data.billing_cycle         = input.billing_cycle;
  if (input.renewal_date          !== undefined) data.renewal_date          = new Date(input.renewal_date);
  if (input.cancellation_deadline !== undefined) data.cancellation_deadline = input.cancellation_deadline ? new Date(input.cancellation_deadline) : null;
  if (input.notice_period_days    !== undefined) data.notice_period_days    = input.notice_period_days;
  if (input.owner                 !== undefined) data.owner                 = input.owner;
  if (input.status                !== undefined) data.status                = input.status;
  if (input.auto_renewal          !== undefined) data.auto_renewal          = input.auto_renewal;
  if (input.reminder_days_before  !== undefined) data.reminder_days_before  = input.reminder_days_before;

  return prisma.subscription.update({ where: { id }, data });
}

export async function deleteSubscription(id: string) {
  await getSubscription(id);
  await prisma.subscription.delete({ where: { id } });
  return { deleted: true, id };
}

export async function getUpcomingRenewals(input: GetUpcomingRenewalsInput) {
  const daysAhead = input.days_ahead ?? 30;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const future = new Date(now);
  future.setDate(future.getDate() + daysAhead);

  const items = await prisma.subscription.findMany({
    where: {
      renewal_date: { gte: now, lte: future },
      status: { not: 'cancelled' },
    },
    orderBy: { renewal_date: 'asc' },
    take: input.limit ?? 50,
  });

  return items.map(sub => {
    const daysUntil = Math.ceil((new Date(sub.renewal_date).getTime() - now.getTime()) / 86400000);
    const reminderDate = new Date(sub.renewal_date);
    reminderDate.setDate(reminderDate.getDate() - sub.reminder_days_before);
    return {
      ...sub,
      days_until_renewal: daysUntil,
      reminder_due: now >= reminderDate,
      monthly_equivalent: calcMonthlyEquivalent(Number(sub.amount), sub.billing_cycle),
    };
  });
}

export async function getSpendSummary() {
  const subs = await prisma.subscription.findMany({
    where: { status: { not: 'cancelled' } },
  });

  const summary: Record<string, {
    currency: string;
    total_monthly_equivalent: number;
    by_cycle: Record<string, { count: number; total: number; monthly_equiv: number }>;
    subscription_count: number;
  }> = {};

  for (const sub of subs) {
    const c = sub.currency;
    if (!summary[c]) summary[c] = { currency: c, total_monthly_equivalent: 0, by_cycle: {}, subscription_count: 0 };
    const me = calcMonthlyEquivalent(Number(sub.amount), sub.billing_cycle);
    summary[c].total_monthly_equivalent += me;
    summary[c].subscription_count++;
    if (!summary[c].by_cycle[sub.billing_cycle]) summary[c].by_cycle[sub.billing_cycle] = { count: 0, total: 0, monthly_equiv: 0 };
    summary[c].by_cycle[sub.billing_cycle].count++;
    summary[c].by_cycle[sub.billing_cycle].total += Number(sub.amount);
    summary[c].by_cycle[sub.billing_cycle].monthly_equiv += me;
  }

  return { currencies: Object.values(summary), total_active_subscriptions: subs.length, note: 'Monthly equivalent excludes one-time payments' };
}

export async function getDashboardStats() {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const in30 = new Date(now); in30.setDate(in30.getDate() + 30);

  const [totalActive, renewalsIn30, requiresReview, activeSubs] = await Promise.all([
    prisma.subscription.count({ where: { status: 'active' } }),
    prisma.subscription.count({ where: { renewal_date: { gte: now, lte: in30 }, status: { not: 'cancelled' } } }),
    prisma.subscription.count({ where: { status: { in: ['under_review', 'cancellation_planned'] } } }),
    prisma.subscription.findMany({ where: { status: { not: 'cancelled' } }, select: { amount: true, currency: true, billing_cycle: true } }),
  ]);

  const inrMonthly = activeSubs
    .filter(s => s.currency === 'INR')
    .reduce((acc, s) => acc + calcMonthlyEquivalent(Number(s.amount), s.billing_cycle), 0);

  return {
    total_active:          totalActive,
    renewals_next_30_days: renewalsIn30,
    requires_review:       requiresReview,
    monthly_spend_inr:     Math.round(inrMonthly * 100) / 100,
  };
}
