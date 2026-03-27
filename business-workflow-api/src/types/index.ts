export enum WorkflowStage {
  New = 'New',
  MarketApproved = 'Market Approved',
  MarketDeclined = 'Market Declined',
  SalesApproved = 'Sales Approved',
  Won = 'Won',
  Lost = 'Lost',
}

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
}

export interface CreateBusinessDto {
  fein: string;
  name: string;
  industry?: Industry;
  contact?: Contact;
}

export interface ProgressBusinessDto {
  targetStage: WorkflowStage;
}

export interface UpdateBusinessDto {
  industry?: Industry;
  contact?: Contact;
}

export interface ListBusinessesQuery {
  stage?: WorkflowStage;
  industry?: Industry;
  page?: string;
  limit?: string;
}
