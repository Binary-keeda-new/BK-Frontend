import { apiRequest } from '@/shared/utils/api';
import type { QuizReport } from './quizReport.types';

type ApiResponse = {
  success: boolean;
  data: QuizReport;
};

export const getAdminQuizReport = async (
  quizId: string,
  version?: string
): Promise<QuizReport> => {
  const response = await apiRequest<ApiResponse>(
    `/api/v1/admin/quizzes/${quizId}/report${version ? `?version=${encodeURIComponent(version)}` : ''}`,
    {
      method: 'GET',
    }
  );

  return response.data;
};
export const retryQuizReward = async (attemptId: string): Promise<void> => {
  await apiRequest(`/api/v1/admin/quizzes/attempts/${attemptId}/reward-retry`, { method: 'POST' });
};
