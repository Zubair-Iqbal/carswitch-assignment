import { WorkflowStage, Business } from '../src/types';
import {
  isTerminalStage,
  isTransitionAllowed,
  resolveTargetStage,
  getMissingFieldsForTransition,
  getNextSteps,
} from '../src/services/workflowService';

function makeBase(overrides: Partial<Business> = {}): Business {
  return {
    id: 'test-id',
    fein: '123456789',
    name: 'Test Corp',
    stage: WorkflowStage.New,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

// ─── isTerminalStage ──────────────────────────────────────────────────────────

describe('isTerminalStage', () => {
  it('returns false for non-terminal stages', () => {
    [WorkflowStage.New, WorkflowStage.MarketApproved, WorkflowStage.SalesApproved].forEach(
      (stage) => {
        expect(isTerminalStage(stage)).toBe(false);
      },
    );
  });

  it('returns true for terminal stages', () => {
    [WorkflowStage.MarketDeclined, WorkflowStage.Won, WorkflowStage.Lost].forEach((stage) => {
      expect(isTerminalStage(stage)).toBe(true);
    });
  });
});

// ─── isTransitionAllowed ──────────────────────────────────────────────────────

describe('isTransitionAllowed', () => {
  it('allows New → Market Approved', () => {
    expect(isTransitionAllowed(WorkflowStage.New, WorkflowStage.MarketApproved)).toBe(true);
  });

  it('allows New → Market Declined', () => {
    expect(isTransitionAllowed(WorkflowStage.New, WorkflowStage.MarketDeclined)).toBe(true);
  });

  it('allows Market Approved → Sales Approved', () => {
    expect(isTransitionAllowed(WorkflowStage.MarketApproved, WorkflowStage.SalesApproved)).toBe(
      true,
    );
  });

  it('allows Sales Approved → Won', () => {
    expect(isTransitionAllowed(WorkflowStage.SalesApproved, WorkflowStage.Won)).toBe(true);
  });

  it('allows Sales Approved → Lost', () => {
    expect(isTransitionAllowed(WorkflowStage.SalesApproved, WorkflowStage.Lost)).toBe(true);
  });

  it('disallows New → Won', () => {
    expect(isTransitionAllowed(WorkflowStage.New, WorkflowStage.Won)).toBe(false);
  });

  it('disallows Market Declined → anything', () => {
    Object.values(WorkflowStage).forEach((s) => {
      expect(isTransitionAllowed(WorkflowStage.MarketDeclined, s)).toBe(false);
    });
  });

  it('disallows Won → anything', () => {
    Object.values(WorkflowStage).forEach((s) => {
      expect(isTransitionAllowed(WorkflowStage.Won, s)).toBe(false);
    });
  });

  it('disallows Lost → anything', () => {
    Object.values(WorkflowStage).forEach((s) => {
      expect(isTransitionAllowed(WorkflowStage.Lost, s)).toBe(false);
    });
  });
});

// ─── resolveTargetStage ───────────────────────────────────────────────────────

describe('resolveTargetStage', () => {
  it('resolves to Market Approved for restaurants', () => {
    const b = makeBase({ industry: 'restaurants' });
    expect(resolveTargetStage(b, WorkflowStage.MarketApproved)).toBe(WorkflowStage.MarketApproved);
  });

  it('resolves to Market Approved for stores', () => {
    const b = makeBase({ industry: 'stores' });
    expect(resolveTargetStage(b, WorkflowStage.MarketApproved)).toBe(WorkflowStage.MarketApproved);
  });

  it('auto-declines wholesale → Market Declined', () => {
    const b = makeBase({ industry: 'wholesale' });
    expect(resolveTargetStage(b, WorkflowStage.MarketApproved)).toBe(WorkflowStage.MarketDeclined);
  });

  it('auto-declines services → Market Declined', () => {
    const b = makeBase({ industry: 'services' });
    expect(resolveTargetStage(b, WorkflowStage.MarketApproved)).toBe(WorkflowStage.MarketDeclined);
  });

  it('does not modify non-New stage resolution', () => {
    const b = makeBase({ stage: WorkflowStage.MarketApproved, industry: 'wholesale' });
    expect(resolveTargetStage(b, WorkflowStage.SalesApproved)).toBe(WorkflowStage.SalesApproved);
  });

  it('passes through Market Declined request unchanged', () => {
    const b = makeBase({ industry: 'restaurants' });
    expect(resolveTargetStage(b, WorkflowStage.MarketDeclined)).toBe(WorkflowStage.MarketDeclined);
  });
});

// ─── getMissingFieldsForTransition ───────────────────────────────────────────

describe('getMissingFieldsForTransition', () => {
  it('requires industry when moving New → Market Approved without industry', () => {
    const b = makeBase();
    const missing = getMissingFieldsForTransition(b, WorkflowStage.MarketApproved);
    expect(missing).toContain('industry');
  });

  it('no missing fields when industry set for New → Market Approved', () => {
    const b = makeBase({ industry: 'restaurants' });
    const missing = getMissingFieldsForTransition(b, WorkflowStage.MarketApproved);
    expect(missing).toHaveLength(0);
  });

  it('requires contact fields for Market Approved → Sales Approved', () => {
    const b = makeBase({ stage: WorkflowStage.MarketApproved });
    const missing = getMissingFieldsForTransition(b, WorkflowStage.SalesApproved);
    expect(missing).toContain('contact.name');
    expect(missing).toContain('contact.phone');
  });

  it('no missing fields when contact is complete', () => {
    const b = makeBase({
      stage: WorkflowStage.MarketApproved,
      contact: { name: 'Alice', phone: '555-123-4567' },
    });
    const missing = getMissingFieldsForTransition(b, WorkflowStage.SalesApproved);
    expect(missing).toHaveLength(0);
  });
});

// ─── getNextSteps ─────────────────────────────────────────────────────────────

describe('getNextSteps', () => {
  it('shows Market Approved / Market Declined as possible for New stage', () => {
    const b = makeBase({ industry: 'restaurants' });
    const steps = getNextSteps(b);
    expect(steps.possibleNextStages).toContain(WorkflowStage.MarketApproved);
    expect(steps.possibleNextStages).toContain(WorkflowStage.MarketDeclined);
  });

  it('includes missing fields in requiredFields for New without industry', () => {
    const b = makeBase();
    const steps = getNextSteps(b);
    expect(steps.requiredFields).toContain('industry');
  });

  it('returns empty possibleNextStages for terminal stage', () => {
    const b = makeBase({ stage: WorkflowStage.Won });
    const steps = getNextSteps(b);
    expect(steps.possibleNextStages).toHaveLength(0);
  });

  it('returns contact fields as required for Market Approved without contact', () => {
    const b = makeBase({ stage: WorkflowStage.MarketApproved });
    const steps = getNextSteps(b);
    expect(steps.requiredFields).toContain('contact.name');
    expect(steps.requiredFields).toContain('contact.phone');
  });
});
