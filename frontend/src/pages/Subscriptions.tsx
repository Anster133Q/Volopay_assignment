import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import type { Subscription } from '../types';
import { StatusBadge, CycleBadge, DemoBadge, formatCurrency, formatDate, daysUntil } from '../components/Badges';
import SubscriptionForm from '../components/SubscriptionForm';
import { toast } from '../components/Toast';

export default function Subscriptions() {
  const [items, setItems] = useState<Subscription[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cycleFilter, setCycleFilter] = useState('');
  const [sortField, setSortField] = useState<'renewal_date' | 'amount'>('renewal_date');
  const [editSub, setEditSub] = useState<Subscription | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.list({
        search: search || undefined,
        status: (statusFilter as never) || undefined,
        billing_cycle: (cycleFilter as never) || undefined,
        limit: 100,
      });
      // Client-side sort
      const sorted = [...res.items].sort((a, b) => {
        if (sortField === 'amount') return Number(b.amount) - Number(a.amount);
        return new Date(a.renewal_date).getTime() - new Date(b.renewal_date).getTime();
      });
      setItems(sorted);
      setTotal(res.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, cycleFilter, sortField]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await api.delete(id);
      toast('success', 'Subscription deleted');
      setConfirmDeleteId(null);
      load();
    } catch (err: unknown) {
      toast('error', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(sub: Subscription) {
    setEditSub(sub);
    setShowForm(true);
  }

  return (
    <>
      <div className="top-bar">
        <div>
          <div className="page-title">All Subscriptions</div>
          <div className="page-subtitle">{total} total records</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditSub(null); setShowForm(true); }}>
          ＋ Add Subscription
        </button>
      </div>

      <div className="page-content">
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search vendor or service…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="under_review">Under Review</option>
            <option value="renewal_approved">Renewal Approved</option>
            <option value="cancellation_planned">Cancel Planned</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select className="filter-select" value={cycleFilter} onChange={e => setCycleFilter(e.target.value)}>
            <option value="">All Cycles</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="half_yearly">Half-Yearly</option>
            <option value="yearly">Yearly</option>
            <option value="one_time">One-Time</option>
          </select>
          <select className="filter-select" value={sortField} onChange={e => setSortField(e.target.value as 'renewal_date' | 'amount')}>
            <option value="renewal_date">Sort: Renewal Date</option>
            <option value="amount">Sort: Amount</option>
          </select>
        </div>

        {loading ? (
          <div className="page-loading">
            <div className="loading-spinner" />
            <span>Loading subscriptions…</span>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <div className="empty-title">No subscriptions found</div>
            <div className="empty-desc">
              {search || statusFilter || cycleFilter
                ? 'Try clearing your filters, or add a new subscription.'
                : 'Add your first subscription manually or via Claude using the MCP integration.'}
            </div>
            <button className="btn btn-primary" onClick={() => { setEditSub(null); setShowForm(true); }}>
              ＋ Add Subscription
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Vendor / Service</th>
                  <th>Category</th>
                  <th onClick={() => setSortField('amount')} style={{ cursor: 'pointer' }}>
                    Amount {sortField === 'amount' ? '↓' : ''}
                  </th>
                  <th onClick={() => setSortField('renewal_date')} style={{ cursor: 'pointer' }}>
                    Renewal Date {sortField === 'renewal_date' ? '↑' : ''}
                  </th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(sub => {
                  const days = daysUntil(sub.renewal_date);
                  const urgencyColor = days < 0 ? 'var(--danger)' : days <= 14 ? 'var(--warning)' : undefined;
                  return (
                    <tr key={sub.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="td-primary">{sub.vendor_name}</span>
                          {sub.is_demo && <DemoBadge />}
                        </div>
                        <div className="text-xs text-muted">{sub.service_name}</div>
                      </td>
                      <td>{sub.category || <span className="text-muted">—</span>}</td>
                      <td>
                        <div className="td-primary">{formatCurrency(sub.amount, sub.currency)}</div>
                        <CycleBadge cycle={sub.billing_cycle} />
                      </td>
                      <td style={{ color: urgencyColor }}>
                        <div style={{ fontWeight: urgencyColor ? 600 : undefined }}>
                          {formatDate(sub.renewal_date)}
                        </div>
                        <div className="text-xs text-muted">
                          {days < 0 ? `${Math.abs(days)}d overdue` : `in ${days}d`}
                        </div>
                      </td>
                      <td>{sub.owner || <span className="text-muted">—</span>}</td>
                      <td><StatusBadge status={sub.status} /></td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => openEdit(sub)}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          {confirmDeleteId === sub.id ? (
                            <div className="flex gap-2 items-center">
                              <span className="text-xs text-muted">Sure?</span>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(sub.id)}
                                disabled={deletingId === sub.id}
                              >
                                {deletingId === sub.id ? '…' : 'Yes'}
                              </button>
                              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDeleteId(null)}>No</button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteId(sub.id)}
                              title="Delete"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <SubscriptionForm
          subscription={editSub}
          onClose={() => { setShowForm(false); setEditSub(null); }}
          onSaved={load}
        />
      )}
    </>
  );
}
