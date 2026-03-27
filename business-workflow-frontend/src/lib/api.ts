import { ApiResponse, Business, WorkflowStage, Industry, Contact } from '@/types';

const BASE = '/api';

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok && json.success !== false) {
    throw new Error(json.error ?? `Request failed: ${res.status}`);
  }
  return json as ApiResponse<T>;
}

// ─── Businesses ───────────────────────────────────────────────────────────────

export async function listBusinesses(params?: {
  stage?: WorkflowStage;
  industry?: Industry;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<Business[]>> {
  const qs = new URLSearchParams();
  if (params?.stage) qs.set('stage', params.stage);
  if (params?.industry) qs.set('industry', params.industry);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return request<Business[]>(`/businesses${query}`);
}

export async function getBusiness(id: string): Promise<ApiResponse<Business>> {
  return request<Business>(`/businesses/${id}`);
}

export async function createBusiness(body: {
  fein: string;
  name: string;
  industry?: Industry;
  contact?: Contact;
}): Promise<ApiResponse<Business>> {
  return request<Business>('/businesses', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateBusiness(
  id: string,
  body: { industry?: Industry; contact?: Contact },
): Promise<ApiResponse<Business>> {
  return request<Business>(`/businesses/${id}/update`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function progressBusiness(
  id: string,
  targetStage: WorkflowStage,
): Promise<ApiResponse<Business>> {
  return request<Business>(`/businesses/${id}/progress`, {
    method: 'PATCH',
    body: JSON.stringify({ targetStage }),
  });
}
