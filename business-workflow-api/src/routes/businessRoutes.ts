import { Router, Request, Response, NextFunction } from 'express';
import {
  createBusiness,
  getBusinessById,
  getNextSteps,
  listBusinesses,
  progressBusiness,
  updateBusiness,
} from '../services/businessService';
import { ApiResponse, Business, ListBusinessesQuery, WorkflowStage } from '../types';
import {
  validateCreatePayload,
  validateUpdatePayload,
} from '../utils/validators';

const router = Router();

// ─── POST /businesses ─────────────────────────────────────────────────────────

router.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors = validateCreatePayload(req.body as Record<string, unknown>);
    if (errors.length > 0) {
      const body: ApiResponse = { success: false, error: errors.join('; ') };
      res.status(400).json(body);
      return;
    }

    const business = createBusiness(req.body);
    const body: ApiResponse<Business> = {
      success: true,
      data: business,
      nextSteps: getNextSteps(business),
    };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
});

// ─── GET /businesses ──────────────────────────────────────────────────────────

router.get('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = req.query as ListBusinessesQuery;

    const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '20', 10) || 20));

    const filter: Partial<Pick<Business, 'stage' | 'industry'>> = {};
    if (query.stage) {
      const validStages = Object.values(WorkflowStage) as string[];
      if (!validStages.includes(query.stage)) {
        res.status(400).json({ success: false, error: `Invalid stage filter: ${query.stage}` });
        return;
      }
      filter.stage = query.stage as WorkflowStage;
    }
    if (query.industry) filter.industry = query.industry;

    const result = listBusinesses(filter, page, limit);
    res.json({
      success: true,
      data: result.businesses,
      meta: { total: result.total, page: result.page, limit: result.limit },
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /businesses/:id ──────────────────────────────────────────────────────

router.get('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const business = getBusinessById(req.params['id']!);
    const body: ApiResponse<Business> = {
      success: true,
      data: business,
      nextSteps: getNextSteps(business),
    };
    res.json(body);
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /businesses/:id/progress ──────────────────────────────────────────

router.patch('/:id/progress', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { targetStage } = req.body as { targetStage?: unknown };

    if (!targetStage) {
      res.status(400).json({ success: false, error: 'targetStage is required' });
      return;
    }

    const validStages = Object.values(WorkflowStage) as string[];
    if (!validStages.includes(targetStage as string)) {
      res.status(400).json({
        success: false,
        error: `Invalid targetStage. Must be one of: ${validStages.join(', ')}`,
      });
      return;
    }

    const business = progressBusiness(req.params['id']!, {
      targetStage: targetStage as WorkflowStage,
    });

    const body: ApiResponse<Business> = {
      success: true,
      data: business,
      nextSteps: getNextSteps(business),
    };
    res.json(body);
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /businesses/:id/update ────────────────────────────────────────────

router.patch('/:id/update', (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body as Record<string, unknown>;

    if (!body['industry'] && !body['contact']) {
      res.status(400).json({
        success: false,
        error: 'At least one field must be provided: industry, contact',
      });
      return;
    }

    const errors = validateUpdatePayload(body);
    if (errors.length > 0) {
      res.status(400).json({ success: false, error: errors.join('; ') });
      return;
    }

    const business = updateBusiness(req.params['id']!, req.body);
    const response: ApiResponse<Business> = {
      success: true,
      data: business,
      nextSteps: getNextSteps(business),
    };
    res.json(response);
  } catch (err) {
    next(err);
  }
});

export default router;
