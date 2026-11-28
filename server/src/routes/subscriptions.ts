import { Router, Request, Response } from 'express';
import {
  CreateSubscriptionSchema,
  UpdateSubscriptionSchema,
  ListSubscriptionsSchema,
  GetUpcomingRenewalsSchema,
} from '../validators/subscriptions';
import {
  createSubscription,
  listSubscriptions,
  getSubscription,
  updateSubscription,
  deleteSubscription,
  getUpcomingRenewals,
  getSpendSummary,
  getDashboardStats,
} from '../services/subscriptions';

const router = Router();

// Helper
function sendError(res: Response, status: number, message: string, details?: unknown) {
  return res.status(status).json({ error: true, message, details });
}

// GET /api/stats - Dashboard summary
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (err: unknown) {
    sendError(res, 500, 'Failed to fetch stats', err instanceof Error ? err.message : err);
  }
});

// GET /api/subscriptions
router.get('/subscriptions', async (req: Request, res: Response) => {
  try {
    const parsed = ListSubscriptionsSchema.safeParse({
      ...req.query,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
    });
    if (!parsed.success) return sendError(res, 400, 'Invalid query parameters', parsed.error.flatten());
    const result = await listSubscriptions(parsed.data);
    res.json(result);
  } catch (err: unknown) {
    sendError(res, 500, 'Failed to list subscriptions', err instanceof Error ? err.message : err);
  }
});

// POST /api/subscriptions
router.post('/subscriptions', async (req: Request, res: Response) => {
  try {
    const parsed = CreateSubscriptionSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'Validation error', parsed.error.flatten());
    const sub = await createSubscription(parsed.data);
    res.status(201).json(sub);
  } catch (err: unknown) {
    sendError(res, 500, 'Failed to create subscription', err instanceof Error ? err.message : err);
  }
});

// GET /api/subscriptions/upcoming
router.get('/subscriptions/upcoming', async (req: Request, res: Response) => {
  try {
    const parsed = GetUpcomingRenewalsSchema.safeParse({
      days_ahead: req.query.days_ahead ? Number(req.query.days_ahead) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
    });
    if (!parsed.success) return sendError(res, 400, 'Invalid parameters', parsed.error.flatten());
    const result = await getUpcomingRenewals(parsed.data);
    res.json(result);
  } catch (err: unknown) {
    sendError(res, 500, 'Failed to fetch upcoming renewals', err instanceof Error ? err.message : err);
  }
});

// GET /api/subscriptions/spend-summary
router.get('/subscriptions/spend-summary', async (_req: Request, res: Response) => {
  try {
    const result = await getSpendSummary();
    res.json(result);
  } catch (err: unknown) {
    sendError(res, 500, 'Failed to fetch spend summary', err instanceof Error ? err.message : err);
  }
});

// GET /api/subscriptions/:id
router.get('/subscriptions/:id', async (req: Request, res: Response) => {
  try {
    const sub = await getSubscription(String(req.params.id));
    res.json(sub);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('not found')) {
      return sendError(res, 404, err.message);
    }
    sendError(res, 500, 'Failed to fetch subscription', err instanceof Error ? err.message : err);
  }
});

// PATCH /api/subscriptions/:id
router.patch('/subscriptions/:id', async (req: Request, res: Response) => {
  try {
    const parsed = UpdateSubscriptionSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, 'Validation error', parsed.error.flatten());
    const sub = await updateSubscription(String(req.params.id), parsed.data);
    res.json(sub);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('not found')) {
      return sendError(res, 404, err.message);
    }
    sendError(res, 500, 'Failed to update subscription', err instanceof Error ? err.message : err);
  }
});

// DELETE /api/subscriptions/:id
router.delete('/subscriptions/:id', async (req: Request, res: Response) => {
  try {
    const { confirm } = req.query;
    if (confirm !== 'true') {
      return sendError(res, 400, 'Deletion requires confirm=true query parameter');
    }
    const result = await deleteSubscription(String(req.params.id));
    res.json(result);
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('not found')) {
      return sendError(res, 404, err.message);
    }
    sendError(res, 500, 'Failed to delete subscription', err instanceof Error ? err.message : err);
  }
});

export default router;
