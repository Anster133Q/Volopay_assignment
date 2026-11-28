import { useState, useEffect } from 'react';
import { api } from '../api/client';
import type { UpcomingRenewal } from '../types';
import { StatusBadge, AutoRenewalBadge, formatCurrency, formatDate, daysUntil } from '../components/Badges';
import SubscriptionForm from '../components/SubscriptionForm';

export default function Upcoming() {
  const [items, setItems] = useState<UpcomingRenewal[]>([]);
  const [loading, setLoading] = useState(true);
  const [daysAhead, setDaysAhead] = useState(30);
  const [editSub, setEditSub] = useState<UpcomingRenewal | null>(null);

  async function load() {
    setLoading(true);
    try {
      const data = await api.upcoming(daysAhead);
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [daysAhead]);

  return (
    <>
      <div className="top-bar">
        <div>
          <div className="page-title">Upcoming Renewals</div>
          <div className="page-subtitle">Track and act before deadlines</div>
        </div>
        <div className="top-bar-actions">
          <select
            className="filter-select"
            value={daysAhead}
            onChange={e => setDaysAhead(Number(e.target.value))}
          >
            <option value={7}>Next 7 days</option>
            <option value={14}>Next 14 days</option>
            <option value={30}>Next 30 days</option>
            <option value={60}>Next 60 days</option>
            <option value={90}>Next 90 days</option>
            <option value={180}>Next 6 months</option>
          </select>
        </div>
      </div>

      <div className="page-content">
        {/* Legend */}
        <div className="card mb-4" style={{ padding: '12px 16px' }}>
          <div className="flex gap-4 items-center" style={{ flexWrap: 'wrap' }}>
            <span className="text-sm text-muted">Urgency indicators:</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
              <span className="urgency-dot urgency-overdue" /> Overdue / &lt;0 days
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
              <span className="urgency-dot urgency-soon" /> Due in ≤14 days
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
              <span className="urgency-dot urgency-later" /> More than 14 days
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
              ⏰ Reminder window active
            </span>
          </div>
        </div>

        {loading ? (
          <div className="page-loading"><div className="loading-spinner" /><span>Loading…</span></div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <div className="empty-title">No renewals in the next {daysAhead} days</div>
            <div className="empty-desc">
              You're all clear! Extend the window above to see further-out renewals.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map(sub => {
              const days = daysUntil(sub.renewal_date);
              const isOverdue = days < 0;
              const isSoon = days >= 0 && days <= 14;
              const urgencyColor = isOverdue ? 'var(--danger)' : isSoon ? 'var(--warning)' : 'var(--success)';
              const bgAccent = isOverdue ? 'rgba(239,68,68,0.04)' : isSoon ? 'rgba(245,158,11,0.04)' : undefined;

              return (
                <div
                  key={sub.id}
                  className="renewal-card"
                  style={{ background: bgAccent, borderColor: isOverdue ? 'rgba(239,68,68,0.3)' : isSoon ? 'rgba(245,158,11,0.3)' : undefined }}
                >
                  {/* Urgency dot */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 72 }}>
                    <span
                      className={`urgency-dot ${isOverdue ? 'urgency-overdue' : isSoon ? 'urgency-soon' : 'urgency-later'}`}
                      style={{ width: 10, height: 10, marginBottom: 6 }}
                    />
                    <div className="days-number" style={{ color: urgencyColor }}>
                      {isOverdue ? Math.abs(days) : days}
                    </div>
                    <div className="days-label">{isOverdue ? 'overdue' : 'days left'}</div>
                  </div>

                  {/* Info */}
                  <div className="renewal-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="renewal-vendor">{sub.vendor_name}</span>
                      <StatusBadge status={sub.status} />
                      <AutoRenewalBadge value={sub.auto_renewal} />
                      {sub.reminder_due && <span title="Reminder window active">⏰</span>}
                    </div>
                    <div className="renewal-service">{sub.service_name}</div>
                    <div className="renewal-meta" style={{ marginTop: 10 }}>
                      <span className="renewal-meta-item">📆 Renews: <strong>{formatDate(sub.renewal_date)}</strong></span>
                      {sub.cancellation_deadline && (
                        <span className="renewal-meta-item" style={{ color: 'var(--danger)' }}>
                          ⚡ Cancel by: {formatDate(sub.cancellation_deadline)}
                        </span>
                      )}
                      {sub.owner && <span className="renewal-meta-item">👤 {sub.owner}</span>}
                      {sub.category && <span className="renewal-meta-item">🏷️ {sub.category}</span>}
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="renewal-amount" style={{ minWidth: 110 }}>
                    <div className="renewal-cost">{formatCurrency(sub.amount, sub.currency)}</div>
                    <div className="renewal-cycle">{sub.billing_cycle}</div>
                    <div style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      ≈ {formatCurrency(sub.monthly_equivalent, sub.currency)}/mo
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ marginTop: 10, width: '100%' }}
                      onClick={() => setEditSub(sub)}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editSub && (
        <SubscriptionForm
          subscription={editSub}
          onClose={() => setEditSub(null)}
          onSaved={() => { setEditSub(null); load(); }}
        />
      )}
    </>
  );
}
