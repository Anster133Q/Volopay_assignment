-- CreateEnum
CREATE TYPE "BillingCycle" AS ENUM ('monthly', 'quarterly', 'half_yearly', 'yearly', 'one_time');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('active', 'under_review', 'renewal_approved', 'cancellation_planned', 'cancelled');

-- CreateEnum
CREATE TYPE "AutoRenewal" AS ENUM ('yes', 'no', 'unknown');

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "vendor_name" TEXT NOT NULL,
    "service_name" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "billing_cycle" "BillingCycle" NOT NULL,
    "renewal_date" DATE NOT NULL,
    "cancellation_deadline" DATE,
    "notice_period_days" INTEGER,
    "owner" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'active',
    "auto_renewal" "AutoRenewal" NOT NULL DEFAULT 'unknown',
    "reminder_days_before" INTEGER NOT NULL DEFAULT 30,
    "is_demo" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);
