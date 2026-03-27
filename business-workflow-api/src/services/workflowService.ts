import { Business, Industry, NextSteps, WorkflowStage } from '../types';

/** Industries that pass market approval. Everything else is declined. */
const MARKET_APPROVED_INDUSTRIES: Industry[] = ['restaurants', 'stores'];

/** Allowed transitions: key → set of reachable stages. */
const ALLOWED_TRANSITIONS: Record<WorkflowStage, WorkflowStage[]> = {
  [WorkflowStage.New]: [WorkflowStage.MarketApproved, WorkflowStage.MarketDeclined],
  [WorkflowStage.MarketApproved]: [WorkflowStage.SalesApproved],
  [WorkflowStage.MarketDeclined]: [],
  [WorkflowStage.SalesApproved]: [WorkflowStage.Won, WorkflowStage.Lost],
  [WorkflowStage.Won]: [],
  [WorkflowStage.Lost]: [],
};

export function isTerminalStage(stage: WorkflowStage): boolean {
  return ALLOWED_TRANSITIONS[stage].length === 0;
}

export function isTransitionAllowed(from: WorkflowStage, to: WorkflowStage): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/**
 * When a business at "New" requests "Market Approved", automatically resolve
 * to "Market Declined" if the industry is not in the approved list.
 */
export function resolveTargetStage(business: Business, requested: WorkflowStage): WorkflowStage {
  if (
    business.stage === WorkflowStage.New &&
    requested === WorkflowStage.MarketApproved &&
    business.industry &&
    !MARKET_APPROVED_INDUSTRIES.includes(business.industry)
  ) {
    return WorkflowStage.MarketDeclined;
  }
  return requested;
}

/**
 * Returns any fields that must be populated before the transition can occur.
 */
export function getMissingFieldsForTransition(
  business: Business,
  targetStage: WorkflowStage,
): string[] {
  const missing: string[] = [];

  if (business.stage === WorkflowStage.New && targetStage === WorkflowStage.MarketApproved) {
    if (!business.industry) missing.push('industry');
  }

  if (
    business.stage === WorkflowStage.MarketApproved &&
    targetStage === WorkflowStage.SalesApproved
  ) {
    if (!business.contact) {
      missing.push('contact.name', 'contact.phone');
    } else {
      if (!business.contact.name) missing.push('contact.name');
      if (!business.contact.phone) missing.push('contact.phone');
    }
  }

  return missing;
}

export function getNextSteps(business: Business): NextSteps {
  const possible = ALLOWED_TRANSITIONS[business.stage];

  if (isTerminalStage(business.stage)) {
    return {
      stage: business.stage,
      possibleNextStages: [],
      requiredFields: [],
      description: `Business is in a terminal state (${business.stage}). No further transitions are possible.`,
    };
  }

  const requiredFields = collectRequiredFieldsForCurrentStage(business);

  return {
    stage: business.stage,
    possibleNextStages: possible,
    requiredFields,
    description: buildDescription(business, possible, requiredFields),
  };
}

function collectRequiredFieldsForCurrentStage(business: Business): string[] {
  const fields: string[] = [];

  if (business.stage === WorkflowStage.New) {
    if (!business.industry) fields.push('industry');
  }

  if (business.stage === WorkflowStage.MarketApproved) {
    if (!business.contact) {
      fields.push('contact.name', 'contact.phone');
    } else {
      if (!business.contact.name) fields.push('contact.name');
      if (!business.contact.phone) fields.push('contact.phone');
    }
  }

  return fields;
}

function buildDescription(
  business: Business,
  possibleNextStages: WorkflowStage[],
  requiredFields: string[],
): string {
  if (requiredFields.length > 0) {
    return (
      `To advance from "${business.stage}", first set: ${requiredFields.join(', ')}. ` +
      `Then call PATCH /businesses/${business.id}/progress.`
    );
  }
  return (
    `Business is ready to advance from "${business.stage}". ` +
    `Possible next stages: ${possibleNextStages.join(', ')}.`
  );
}
