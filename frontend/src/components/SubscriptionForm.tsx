import { useState, useEffect } from 'react';
import type { Subscription, CreateSubscriptionForm, BillingCycle, SubscriptionStatus, AutoRenewal } from '../types';
import { api } from '../api/client';
import { toast } from './Toast';

interface Props {
  subscription?: Subscription | null;
  onClose: () => void;
  onSaved: () => void;
}

const DEFAULTS: CreateSubscriptionForm = {
  vendor_name: '',
  service_name: '',
  category: '',
  description: '',
  amount: '',
  currency: 'INR',
  billing_cycle: 'yearly',
  renewal_date: '',
  cancellation_deadline: '',
  notice_period_days: '',
  owner: '',
  status: 'active',
  auto_renewal: 'unknown',
  reminder_days_before: '30',
};

export default function SubscriptionForm({ subscription, onClose, onSaved }: Props) {
  const [form, setForm] = useState<CreateSubscriptionForm>(DEFAULTS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const isEdit = !!subscription;

  useEffect(() => {
    if (subscription) {
      setForm({
        vendor_name: subscription.vendor_name,
        service_name: subscription.service_name,
        category: subscription.category ?? '',
        description: subscription.description ?? '',
        amount: subscription.amount,
        currency: subscription.currency,
        billing_cycle: subscription.billing_cycle,
        renewal_date: subscription.renewal_date.split('T')[0],
        cancellation_deadline: subscription.cancellation_deadline?.split('T')[0] ?? '',
        notice_period_days: subscription.notice_period_days ?? '',
        owner: subscription.owner ?? '',
        status: subscription.status,
        auto_renewal: subscription.auto_renewal,
        reminder_days_before: subscription.reminder_days_before,
      });
    }
  }, [subscription]);

  function set(field: keyof CreateSubscriptionForm, value: string | number) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.vendor_name.trim()) errs.vendor_name = 'Vendor name is required';
    if (!form.amount && form.amount !== 0) errs.amount = 'Amount is required';
    if (Number(form.amount) < 0) errs.amount = 'Amount must be non-negative';
    if (!form.renewal_date) errs.renewal_date = 'Renewal date is required';
    if (!form.billing_cycle) errs.billing_cycle = 'Billing cycle is required';
    if (form.notice_period_days !== '' && Number(form.notice_period_days) < 0) {
      errs.notice_period_days = 'Must be non-negative';
    }
    if (form.reminder_days_before !== '' && Number(form.reminder_days_before) < 0) {
      errs.reminder_days_before = 'Must be non-negative';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        vendor_name: form.vendor_name.trim(),
        service_name: form.service_name.trim() || form.vendor_name.trim(),
        category: form.category.trim() || undefined,
        description: form.description.trim() || undefined,
        amount: Number(form.amount),
        currency: form.currency,
        billing_cycle: form.billing_cycle,
        renewal_date: form.renewal_date,
        cancellation_deadline: form.cancellation_deadline || undefined,
        notice_period_days: form.notice_period_days !== '' ? Number(form.notice_period_days) : undefined,
        owner: form.owner.trim() || undefined,
        status: form.status,
        auto_renewal: form.auto_renewal,
        reminder_days_before: form.reminder_days_before !== '' ? Number(form.reminder_days_before) : 30,
      };

      if (isEdit && subscription) {
        await api.update(subscription.id, payload as Partial<CreateSubscriptionForm>);
        toast('success', 'Subscription updated successfully');
      } else {
        await api.create(payload as Partial<CreateSubscriptionForm>);
        toast('success', 'Subscription created successfully');
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      toast('error', err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? '✏️ Edit Subscription' : '➕ Add Subscription'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Core fields */}
            <div className="form-grid mb-4">
              <div className="form-group">
                <label className="form-label">Vendor Name <span className="required">*</span></label>
                <input
                  id="vendor_name"
                  className={`form-input ${errors.vendor_name ? 'error' : ''}`}
                  value={form.vendor_name}
                  onChange={e => set('vendor_name', e.target.value)}
                  placeholder="e.g. Figma, AWS, Slack"
                />
                {errors.vendor_name && <span className="form-error">{errors.vendor_name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Service / Plan Name</label>
                <input
                  id="service_name"
                  className="form-input"
                  value={form.service_name}
                  onChange={e => set('service_name', e.target.value)}
                  placeholder="Defaults to vendor name"
                />
              </div>
            </div>

            {/* Amount + Currency + Cycle */}
            <div className="form-grid-3 mb-4">
              <div className="form-group">
                <label className="form-label">Amount <span className="required">*</span></label>
                <input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`form-input ${errors.amount ? 'error' : ''}`}
                  value={form.amount}
                  onChange={e => set('amount', e.target.value)}
                  placeholder="0"
                />
                {errors.amount && <span className="form-error">{errors.amount}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Currency</label>
                <select
                  id="currency"
                  className="form-select"
                  value={form.currency}
                  onChange={e => set('currency', e.target.value)}
                >
                  <option value="INR">INR ₹</option>
                  <option value="USD">USD $</option>
                  <option value="EUR">EUR €</option>
                  <option value="GBP">GBP £</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Billing Cycle <span className="required">*</span></label>
                <select
                  id="billing_cycle"
                  className="form-select"
                  value={form.billing_cycle}
                  onChange={e => set('billing_cycle', e.target.value as BillingCycle)}
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="half_yearly">Half-Yearly</option>
                  <option value="yearly">Yearly</option>
                  <option value="one_time">One-Time</option>
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="form-grid mb-4">
              <div className="form-group">
                <label className="form-label">Renewal Date <span className="required">*</span></label>
                <input
                  id="renewal_date"
                  type="date"
                  className={`form-input ${errors.renewal_date ? 'error' : ''}`}
                  value={form.renewal_date}
                  onChange={e => set('renewal_date', e.target.value)}
                />
                {errors.renewal_date && <span className="form-error">{errors.renewal_date}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Cancellation Deadline</label>
                <input
                  id="cancellation_deadline"
                  type="date"
                  className="form-input"
                  value={form.cancellation_deadline}
                  onChange={e => set('cancellation_deadline', e.target.value)}
                />
              </div>
            </div>

            {/* Owner + Status + Auto-renewal */}
            <div className="form-grid-3 mb-4">
              <div className="form-group">
                <label className="form-label">Owner</label>
                <input
                  id="owner"
                  className="form-input"
                  value={form.owner}
                  onChange={e => set('owner', e.target.value)}
                  placeholder="Person or team"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  id="status"
                  className="form-select"
                  value={form.status}
                  onChange={e => set('status', e.target.value as SubscriptionStatus)}
                >
                  <option value="active">Active</option>
                  <option value="under_review">Under Review</option>
                  <option value="renewal_approved">Renewal Approved</option>
                  <option value="cancellation_planned">Cancellation Planned</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Auto-Renewal</label>
                <select
                  id="auto_renewal"
                  className="form-select"
                  value={form.auto_renewal}
                  onChange={e => set('auto_renewal', e.target.value as AutoRenewal)}
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>

            {/* Category + Notice + Reminder */}
            <div className="form-grid-3 mb-4">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  id="category"
                  className="form-select"
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                >
                  <option value="">Select category</option>
                  <option value="Software">Software</option>
                  <option value="Cloud">Cloud</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                  <option value="Design">Design</option>
                  <option value="Analytics">Analytics</option>
                  <option value="Communication">Communication</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notice Period (days)</label>
                <input
                  id="notice_period_days"
                  type="number"
                  min="0"
                  className="form-input"
                  value={form.notice_period_days}
                  onChange={e => set('notice_period_days', e.target.value)}
                  placeholder="e.g. 30"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Reminder (days before)</label>
                <input
                  id="reminder_days_before"
                  type="number"
                  min="0"
                  className="form-input"
                  value={form.reminder_days_before}
                  onChange={e => set('reminder_days_before', e.target.value)}
                  placeholder="30"
                />
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Notes / Description</label>
              <textarea
                id="description"
                className="form-textarea"
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Optional notes about this subscription..."
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="loading-spinner" /> Saving…</> : isEdit ? '💾 Save Changes' : '✅ Create Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
