import { apiRequest } from '@/shared/utils/api';
import type { Job } from '../types/jobs.types';

// All calls are authenticated and scoped to the caller by the backend.
export async function fetchSavedJobs(): Promise<{ jobs: Job[]; ids: string[] }> {
  const res = await apiRequest<{ data?: Job[]; ids?: string[] }>('/api/v1/saved-jobs');
  return { jobs: res.data ?? [], ids: res.ids ?? [] };
}

export async function saveJobRequest(jobId: string): Promise<void> {
  await apiRequest(`/api/v1/saved-jobs/${encodeURIComponent(jobId)}`, { method: 'PUT' });
}

export async function unsaveJobRequest(jobId: string): Promise<void> {
  await apiRequest(`/api/v1/saved-jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' });
}
