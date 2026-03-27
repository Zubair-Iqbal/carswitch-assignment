import { store } from '../database/store';
import {
  Business,
  CreateBusinessDto,
  Industry,
  ProgressBusinessDto,
  UpdateBusinessDto,
  WorkflowStage,
} from '../types';
import { generateId, nowIso } from '../utils/helpers';
import { sanitizeContact } from '../utils/validators';
import {
  getMissingFieldsForTransition,
  getNextSteps,
  isTransitionAllowed,
  resolveTargetStage,
} from './workflowService';

export class BusinessServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
    this.name = 'BusinessServiceError';
  }
}

// ─── Create ───────────────────────────────────────────────────────────────────

export function createBusiness(dto: CreateBusinessDto): Business {
  const fein = dto.fein.trim();

  if (store.findByFein(fein)) {
    throw new BusinessServiceError(`A business with FEIN ${fein} already exists`, 409);
  }

  const now = nowIso();
  const business: Business = {
    id: generateId(),
    fein,
    name: dto.name.trim(),
    stage: WorkflowStage.New,
    createdAt: now,
    updatedAt: now,
  };

  if (dto.industry) business.industry = dto.industry;
  if (dto.contact) {
    business.contact = sanitizeContact(dto.contact as unknown as Record<string, unknown>);
  }

  console.log(`[BusinessService] Created business ${business.id} (FEIN: ${fein})`);
  return store.save(business);
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export function getBusinessById(id: string): Business {
  const business = store.findById(id);
  if (!business) {
    throw new BusinessServiceError(`Business with id "${id}" not found`, 404);
  }
  return business;
}

export function listBusinesses(
  filter?: Partial<Pick<Business, 'stage' | 'industry'>>,
  page = 1,
  limit = 20,
): { businesses: Business[]; total: number; page: number; limit: number } {
  const all = store.findAll(filter);
  const total = all.length;
  const start = (page - 1) * limit;
  const businesses = all.slice(start, start + limit);
  return { businesses, total, page, limit };
}

// ─── Progress ─────────────────────────────────────────────────────────────────

export function progressBusiness(id: string, dto: ProgressBusinessDto): Business {
  const business = getBusinessById(id);
  const requested = dto.targetStage;

  if (!isTransitionAllowed(business.stage, requested)) {
    throw new BusinessServiceError(
      `Transition from "${business.stage}" to "${requested}" is not allowed`,
    );
  }

  // Auto-resolve target stage based on industry rules
  const resolved = resolveTargetStage(business, requested);

  if (resolved !== requested) {
    console.log(
      `[BusinessService] Auto-resolved stage from "${requested}" to "${resolved}" for business ${id} (industry: ${business.industry})`,
    );
  }

  // Check required fields for the RESOLVED target
  const missing = getMissingFieldsForTransition(business, resolved);
  if (missing.length > 0) {
    throw new BusinessServiceError(
      `Cannot transition to "${resolved}": missing required fields: ${missing.join(', ')}`,
    );
  }

  business.stage = resolved;
  business.updatedAt = nowIso();

  console.log(`[BusinessService] Business ${id} advanced to stage "${resolved}"`);
  return store.save(business);
}

// ─── Update (immutable fields) ────────────────────────────────────────────────

export function updateBusiness(id: string, dto: UpdateBusinessDto): Business {
  const business = getBusinessById(id);
  const conflicts: string[] = [];

  if (dto.industry !== undefined && business.industry !== undefined) {
    conflicts.push('industry');
  }
  if (dto.contact !== undefined && business.contact !== undefined) {
    conflicts.push('contact');
  }

  if (conflicts.length > 0) {
    throw new BusinessServiceError(
      `Cannot update already-set field(s): ${conflicts.join(', ')}. These fields are immutable once set.`,
    );
  }

  if (dto.industry !== undefined) {
    business.industry = dto.industry as Industry;
  }
  if (dto.contact !== undefined) {
    business.contact = sanitizeContact(dto.contact as unknown as Record<string, unknown>);
  }

  business.updatedAt = nowIso();

  console.log(`[BusinessService] Updated business ${id} fields: ${Object.keys(dto).join(', ')}`);
  return store.save(business);
}

// ─── Next steps helper ────────────────────────────────────────────────────────

export { getNextSteps };
