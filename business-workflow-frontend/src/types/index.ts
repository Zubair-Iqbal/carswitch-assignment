export type WorkflowStage =
  | 'New'
  | 'Market Approved'
  | 'Market Declined'
  | 'Sales Approved'
  | 'Won'
  | 'Lost';

export type Industry = 'restaurants' | 'stores' | 'wholesale' | 'services';

export interface Contact {
  name: string;
  phone: string;
}

export interface Business {
  id: string;
  fein: string;
  name: string;
  industry?: Industry;
  contact?: Contact;
  stage: WorkflowStage;
  createdAt: string;
  updatedAt: string;
}

export interface NextSteps {
  stage: string;
  possibleNextStages: string[];
  requiredFields: string[];
  description: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  nextSteps?: NextSteps;
  meta?: { total: number; page: number; limit: number };
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'New',
  'Market Approved',
  'Market Declined',
  'Sales Approved',
  'Won',
  'Lost',
];

export const INDUSTRIES: Industry[] = ['restaurants', 'stores', 'wholesale', 'services'];
