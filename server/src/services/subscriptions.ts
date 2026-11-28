import { PrismaClient, BillingCycle, SubscriptionStatus, AutoRenewal, Prisma } from '@prisma/client';
import {
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
  ListSubscriptionsInput,
  GetUpcomingRenewalsInput,
} from '../validators/subscriptions';

const prisma = new PrismaClient();

export { prisma };

// Monthly-equivalent spend calculation
export function calcMonthlyEquivalent(amount: number, billingCycle: BillingCycle): number {
  switch (billingCycle) {
    case 'monthly': return amount;
    case 'quarterly': return amount / 3;
    case 'half_yearly': return amount / 6;
    case 'yearly': return amount / 12;
    case 'one_time': return 0; // excluded from recurring
    default: return 0;
  }
}

export async function createSubscription(input: CreateSubscriptionInput) {
  const data = {
    vendor_name: input.vendor_name,
    service_name: input.service_name ?? input.vendor_name,
    category: input.category,
    description: input.description,
    amount: new Prisma.Decimal(input.amount),
    currency: (input.currency ?? 'INR').toUpperCase(),
    billing_cycle: input.billing_cycle as BillingCycle,
    renewal_date: new Date(input.renewal_date),
    cancellation_deadline: input.cancellation_deadline ? new Date(input.cancellation_deadline) : null,
    notice_period_days: input.notice_period_days,
    owner: input.owner,
    status: (input.status ?? 'active') as SubscriptionStatus,
    auto_renewal: (input.auto_renewal ?? 'unknown') as AutoRenewal,
    reminder_days_before: input.reminder_days_before ?? 30,
  };
  return prisma.subscription.create({ data });
}

export async function listSubscriptions(input: ListSubscriptionsInput) {
  const where: Prisma.SubscriptionWhereInput = {};
  
  if (input.search) {
    where.OR = [
      { vendor_name: { contains: input.search, mode: 'insensitive' } },
      { service_name: { contains: input.search, mode: 'insensitive' } },
    ];
  }
  if (input.status) where.status = input.status as SubscriptionStatus;
  if (input.category) where.category = { contains: input.category, mode: 'insensitive' };
  if (input.billing_cycle) where.billing_cycle = input.billing_cycle as BillingCycle;
  if (input.renewal_date_from || input.renewal_date_to) {
    where.renewal_date = {};
    if (input.renewal_date_from) where.renewal_date.gte = new Date(input.renewal_date_from);
    if (input.renewal_date_to) where.renewal_date.lte = new Date(input.renewal_date_to);
  }

  const [items, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      orderBy: { renewal_date: 'asc' },
      take: input.limit ?? 50,
      skip: input.offset ?? 0,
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
  // Verify exists first
  await getSubscription(id);
  
  const updateData: Prisma.SubscriptionUpdateInput = {};
  
  if (input.vendor_name !== undefined) updateData.vendor_name = input.vendor_name;
  if (input.service_name !== undefined) updateData.service_name = input.service_name;
  if (input.category !== undefined) updateData.category = input.category;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.amount !== undefined) updateData.amount = new Prisma.Decimal(input.amount);
  if (input.currency !== undefined) updateData.currency = input.currency.toUpperCase();
  if (input.billing_cycle !== undefined) updateData.billing_cycle = input.billing_cycle as BillingCycle;
  if (input.renewal_date !== undefined) updateData.renewal_date = new Date(input.renewal_date);
  if (input.cancellation_deadline !== undefined) {
    updateData.cancellation_deadline = input.cancellation_deadline ? new Date(input.cancellation_deadline) : null;
  }
  if (input.notice_period_days !== undefined) updateData.notice_period_days = input.notice_period_days;
  if (input.owner !== undefined) updateData.owner = input.owner;
  if (input.status !== undefined) updateData.status = input.status as SubscriptionStatus;
  if (input.auto_renewal !== undefined) updateData.auto_renewal = input.auto_renewal as AutoRenewal;
  if (input.reminder_days_before !== undefined) updateData.reminder_days_before = input.reminder_days_before;

  return prisma.subscription.update({ where: { id }, data: updateData });
}

export async function deleteSubscription(id: string) {
  await getSubscription(id); // verify exists
  await prisma.subscription.delete({ where: { id } });
  return { deleted: true, id };
}

export async function getUpcomingRenewals(input: GetUpcomingRenewalsInput) {
  const daysAhead = input.days_ahead ?? 30;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const future = new Date(now);
  future.setDate(future.getDate() + daysAhead);

  const items = await prisma.subscription.findMany({
    where: {
      renewal_date: { gte: now, lte: future },
      status: { notIn: ['cancelled'] },
    },
    orderBy: { renewal_date: 'asc' },
    take: input.limit ?? 50,
  });

  return items.map(sub => {
    const renewalDate = new Date(sub.renewal_date);
    const daysUntilRenewal = Math.ceil((renewalDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const reminderDate = new Date(renewalDate);
    reminderDate.setDate(reminderDate.getDate() - sub.reminder_days_before);
    const isReminderDue = now >= reminderDate;
    
    return {
      ...sub,
      days_until_renewal: daysUntilRenewal,
      reminder_due: isReminderDue,
      monthly_equivalent: calcMonthlyEquivalent(Number(sub.amount), sub.billing_cycle),
    };
  });
}

export async function getSpendSummary() {
  const activeSubscriptions = await prisma.subscription.findMany({
    where: { status: { notIn: ['cancelled'] } },
  });

  const summary: Record<string, {
    currency: string;
    total_monthly_equivalent: number;
    by_cycle: Record<string, { count: number; total: number; monthly_equiv: number }>;
    subscription_count: number;
  }> = {};

  for (const sub of activeSubscriptions) {
    const currency = sub.currency;
    if (!summary[currency]) {
      summary[currency] = {
        currency,
        total_monthly_equivalent: 0,
        by_cycle: {},
        subscription_count: 0,
      };
    }
    const monthlyEquiv = calcMonthlyEquivalent(Number(sub.amount), sub.billing_cycle);
    summary[currency].total_monthly_equivalent += monthlyEquiv;
    summary[currency].subscription_count += 1;
    
    const cycle = sub.billing_cycle;
    if (!summary[currency].by_cycle[cycle]) {
      summary[currency].by_cycle[cycle] = { count: 0, total: 0, monthly_equiv: 0 };
    }
    summary[currency].by_cycle[cycle].count += 1;
    summary[currency].by_cycle[cycle].total += Number(sub.amount);
    summary[currency].by_cycle[cycle].monthly_equiv += monthlyEquiv;
  }

  return {
    currencies: Object.values(summary),
    total_active_subscriptions: activeSubscriptions.length,
    note: 'Monthly equivalent excludes one-time payments',
  };
}

export async function getDashboardStats() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const in30Days = new Date(now);
  in30Days.setDate(in30Days.getDate() + 30);

  const [
    totalActive,
    renewalsIn30Days,
    requiresReview,
    activeSubscriptions,
  ] = await Promise.all([
    prisma.subscription.count({ where: { status: 'active' } }),
    prisma.subscription.count({
      where: {
        renewal_date: { gte: now, lte: in30Days },
        status: { notIn: ['cancelled'] },
      },
    }),
    prisma.subscription.count({
      where: { status: { in: ['under_review', 'cancellation_planned'] } },
    }),
    prisma.subscription.findMany({
      where: { status: { notIn: ['cancelled'] } },
      select: { amount: true, currency: true, billing_cycle: true },
    }),
  ]);

  // Calculate monthly equivalent by currency (INR only for primary display)
  const inrMonthly = activeSubscriptions
    .filter(s => s.currency === 'INR')
    .reduce((acc, s) => acc + calcMonthlyEquivalent(Number(s.amount), s.billing_cycle), 0);

  return {
    total_active: totalActive,
    renewals_next_30_days: renewalsIn30Days,
    requires_review: requiresReview,
    monthly_spend_inr: Math.round(inrMonthly * 100) / 100,
  };
}
