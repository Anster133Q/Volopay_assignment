import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { DashboardStats, Subscription, UpcomingRenewal } from '../types';
import { StatusBadge, CycleBadge, formatCurrency, formatDate, daysUntil } from '../components/Badges';
import SubscriptionForm from '../components/SubscriptionForm';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Subscription[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingRenewal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    try {
      const [s, r, u] = await Promise.all([
        api.getStats(),
        api.list({ limit: 5 }),
        api.upcoming(30),
      ]);
      setStats(s);
      setRecent(r.items);
      setUpcoming(u.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner" />
        <span>Loading dashboard…</span>
      </div>
    );
  }

  return (
    <>
      <div className="top-bar">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Subscription & vendor renewal overview</div>
        </div>
        <div className="top-bar-actions">
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            ＋ Add Subscription
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-label">Active Subscriptions</span>
              <div className="stat-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>📋</div>
            </div>
            <div className="stat-value">{stats?.total_active ?? 0}</div>
            <div className="stat-hint">Currently tracked &amp; active</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-label">Monthly Spend (INR)</span>
              <div className="stat-icon" style={{ background: 'var(--success-dim)', color: 'var(--success)' }}>💰</div>
            </div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>
              {stats ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(stats.monthly_spend_inr) : '—'}
            </div>
            <div className="stat-hint">Recurring monthly equivalent (INR only)</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-label">Renewals in 30 Days</span>
              <div className="stat-icon" style={{ background: 'var(--warning-dim)', color: 'var(--warning)' }}>⏰</div>
            </div>
            <div className="stat-value" style={{ color: stats && stats.renewals_next_30_days > 0 ? 'var(--warning)' : 'var(--text-primary)' }}>
              {stats?.renewals_next_30_days ?? 0}
            </div>
            <div className="stat-hint">Action needed soon</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-label">Requires Review</span>
              <div className="stat-icon" style={{ background: 'var(--danger-dim)', color: 'var(--danger)' }}>⚠️</div>
            </div>
            <div className="stat-value" style={{ color: stats && stats.requires_review > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
              {stats?.requires_review ?? 0}
            </div>
            <div className="stat-hint">Under review or cancellation planned</div>
          </div>
        </div>

        {/* Two-column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Upcoming Renewals */}
          <div>
            <div className="section-header">
              <span className="section-title">📅 Upcoming Renewals</span>
              <Link to="/upcoming" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                No renewals in the next 30 days 🎉
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upcoming.map(sub => {
                  const days = daysUntil(sub.renewal_date);
                  const urgencyColor = days < 0 ? 'var(--danger)' : days <= 14 ? 'var(--warning)' : 'var(--success)';
                  return (
                    <div className="renewal-card" key={sub.id}>
                      <div className="renewal-days">
                        <div className="days-number" style={{ color: urgencyColor }}>
                          {days < 0 ? '!' : days}
                        </div>
                        <div className="days-label">{days < 0 ? 'overdue' : 'days'}</div>
                      </div>
                      <div className="renewal-info">
                        <div className="renewal-vendor">{sub.vendor_name}</div>
                        <div className="renewal-service">{sub.service_name}</div>
                        <div className="renewal-meta">
                          <span className="renewal-meta-item">📆 {formatDate(sub.renewal_date)}</span>
                          {sub.owner && <span className="renewal-meta-item">👤 {sub.owner}</span>}
                        </div>
                      </div>
                      <div className="renewal-amount">
                        <div className="renewal-cost">{formatCurrency(sub.amount, sub.currency)}</div>
                        <div className="renewal-cycle">{sub.billing_cycle}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Subscriptions */}
          <div>
            <div className="section-header">
              <span className="section-title">📋 Recent Subscriptions</span>
              <Link to="/subscriptions" className="btn btn-ghost btn-sm">View all →</Link>
            </div>
            {recent.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 32 }}>
                <div className="empty-icon">📭</div>
                <div className="empty-title">No subscriptions yet</div>
                <div className="empty-desc">
                  Add your first subscription manually or use Claude with the MCP integration to create records with natural language.
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                  ＋ Add Subscription
                </button>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Amount</th>
                      <th>Renews</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map(sub => (
                      <tr key={sub.id}>
                        <td>
                          <div className="td-primary">{sub.vendor_name}</div>
                          <div className="text-xs text-muted">{sub.service_name}</div>
                        </td>
                        <td>
                          <div className="td-primary">{formatCurrency(sub.amount, sub.currency)}</div>
                          <div className="text-xs"><CycleBadge cycle={sub.billing_cycle} /></div>
                        </td>
                        <td>{formatDate(sub.renewal_date)}</td>
                        <td><StatusBadge status={sub.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Value proposition */}
        <div className="card" style={{ marginTop: 20, background: 'linear-gradient(135deg, rgba(79,142,247,0.08), rgba(124,58,237,0.08))', borderColor: 'rgba(79,142,247,0.25)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ fontSize: '2.5rem' }}>🔌</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>
                Use Claude to manage subscriptions with natural language
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                Connect the RenewalRadar MCP server to Claude and type requests like <em>"Add our Figma subscription for ₹12,000/year renewing January 15, 2027"</em> — Claude will create a real, persistent record here.
              </div>
            </div>
            <Link to="/mcp-setup" className="btn btn-primary" style={{ flexShrink: 0 }}>
              🔌 MCP Setup →
            </Link>
          </div>
        </div>
      </div>

      {showForm && (
        <SubscriptionForm
          onClose={() => setShowForm(false)}
          onSaved={load}
        />
      )}
    </>
  );
}
