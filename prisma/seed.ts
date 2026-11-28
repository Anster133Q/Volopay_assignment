import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding demo data...');

  // Clear existing demo data
  await prisma.subscription.deleteMany({ where: { is_demo: true } });

  const demoSubs = [
    {
      vendor_name: 'Slack',
      service_name: 'Slack Pro',
      category: 'Software',
      description: 'Team communication platform. 45 members.',
      amount: 3375,
      currency: 'INR',
      billing_cycle: 'monthly' as const,
      renewal_date: new Date('2027-01-15'),
      cancellation_deadline: new Date('2027-01-08'),
      notice_period_days: 7,
      owner: 'Aniket Sharma',
      status: 'active' as const,
      auto_renewal: 'yes' as const,
      reminder_days_before: 14,
      is_demo: true,
    },
    {
      vendor_name: 'AWS',
      service_name: 'AWS Business Support',
      category: 'Cloud',
      description: 'Annual enterprise support plan for all AWS services.',
      amount: 85000,
      currency: 'INR',
      billing_cycle: 'yearly' as const,
      renewal_date: new Date('2027-03-01'),
      cancellation_deadline: new Date('2027-02-01'),
      notice_period_days: 30,
      owner: 'Priya Mehta',
      status: 'under_review' as const,
      auto_renewal: 'yes' as const,
      reminder_days_before: 60,
      is_demo: true,
    },
    {
      vendor_name: 'Notion',
      service_name: 'Notion Team Plan',
      category: 'Software',
      description: 'Company wiki, project docs, and meeting notes.',
      amount: 8000,
      currency: 'INR',
      billing_cycle: 'yearly' as const,
      renewal_date: new Date('2026-12-20'),
      cancellation_deadline: new Date('2026-12-10'),
      notice_period_days: 10,
      owner: 'Rahul Verma',
      status: 'active' as const,
      auto_renewal: 'yes' as const,
      reminder_days_before: 30,
      is_demo: true,
    },
    {
      vendor_name: 'HubSpot',
      service_name: 'HubSpot Marketing Hub',
      category: 'Marketing',
      description: 'CRM and email marketing platform. 10 seats.',
      amount: 45000,
      currency: 'INR',
      billing_cycle: 'quarterly' as const,
      renewal_date: new Date('2027-02-10'),
      cancellation_deadline: null,
      notice_period_days: null,
      owner: 'Deepika Singh',
      status: 'active' as const,
      auto_renewal: 'no' as const,
      reminder_days_before: 30,
      is_demo: true,
    },
    {
      vendor_name: 'GitHub',
      service_name: 'GitHub Team',
      category: 'Software',
      description: 'Source code management for 20 developers.',
      amount: 7920,
      currency: 'INR',
      billing_cycle: 'yearly' as const,
      renewal_date: new Date('2027-05-15'),
      cancellation_deadline: null,
      notice_period_days: null,
      owner: 'Aniket Sharma',
      status: 'renewal_approved' as const,
      auto_renewal: 'yes' as const,
      reminder_days_before: 30,
      is_demo: true,
    },
    {
      vendor_name: 'Zoom',
      service_name: 'Zoom Business',
      category: 'Software',
      description: 'Video conferencing for remote team. 25 hosts.',
      amount: 1250,
      currency: 'INR',
      billing_cycle: 'monthly' as const,
      renewal_date: new Date('2026-12-05'),
      cancellation_deadline: null,
      notice_period_days: null,
      owner: 'Priya Mehta',
      status: 'cancellation_planned' as const,
      auto_renewal: 'yes' as const,
      reminder_days_before: 7,
      is_demo: true,
    },
  ];

  for (const sub of demoSubs) {
    await prisma.subscription.create({ data: sub });
  }

  console.log(`✅ Created ${demoSubs.length} demo subscriptions`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
