import type {
  Subscription,
  UpcomingRenewal,
  ListResult,
  DashboardStats,
  CreateSubscriptionForm,
} from '../types';

const BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data.message || data.error || 'Request failed';
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

export const api = {
  // Dashboard
  getStats: () => request<DashboardStats>('/stats'),

  // Subscriptions
  list: (params?: Record<string, string | number | undefined>) => {
    const qs = params
      ? '?' + Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== '')
          .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
          .join('&')
      : '';
    return request<ListResult>(`/subscriptions${qs}`);
  },

  get: (id: string) => request<Subscription>(`/subscriptions/${id}`),

  create: (data: Partial<CreateSubscriptionForm>) =>
    request<Subscription>('/subscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<CreateSubscriptionForm>) =>
    request<Subscription>(`/subscriptions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/subscriptions/${id}?confirm=true`, {
      method: 'DELETE',
    }),

  // Upcoming renewals
  upcoming: (daysAhead = 30) =>
    request<UpcomingRenewal[]>(`/subscriptions/upcoming?days_ahead=${daysAhead}`),

  // Spend summary
  spendSummary: () => request<{ currencies: Array<{ currency: string; total_monthly_equivalent: number; subscription_count: number }>; total_active_subscriptions: number }>('/subscriptions/spend-summary'),
};
