-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "vendor_name" TEXT NOT NULL,
    "service_name" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "billing_cycle" TEXT NOT NULL,
    "renewal_date" TIMESTAMP(3) NOT NULL,
    "cancellation_deadline" TIMESTAMP(3),
    "notice_period_days" INTEGER,
    "owner" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "auto_renewal" TEXT NOT NULL DEFAULT 'unknown',
    "reminder_days_before" INTEGER NOT NULL DEFAULT 30,
    "is_demo" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);
