import { apiRequest } from '@/shared/utils/api';
import { uploadAdminImage } from '@/shared/services/upload.service';
import { TeamMember, TeamMemberPayload } from '../types/team.types';

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
};

export async function fetchAdminTeam(params?: {
  category?: string;
  isActive?: boolean;
  search?: string;
}): Promise<TeamMember[]> {
  const query = new URLSearchParams();
  if (params?.category) query.append('category', params.category);
  if (params?.isActive !== undefined) query.append('isActive', String(params.isActive));
  if (params?.search) query.append('search', params.search);

  const queryString = query.toString();
  const url = `/api/v1/admin/team${queryString ? `?${queryString}` : ''}`;

  const res = await apiRequest<ApiResponse<TeamMember[]>>(url, {
    method: 'GET',
  });

  return res.data || [];
}

export async function fetchPublicTeam(): Promise<TeamMember[]> {
  const res = await apiRequest<ApiResponse<TeamMember[]>>('/api/v1/team', {
    method: 'GET',
  });

  return res.data || [];
}

export async function createTeamMember(payload: TeamMemberPayload): Promise<TeamMember> {
  const res = await apiRequest<ApiResponse<TeamMember>>('/api/v1/admin/team', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return res.data;
}

export async function updateTeamMember(
  id: string,
  payload: Partial<TeamMemberPayload>
): Promise<TeamMember> {
  const res = await apiRequest<ApiResponse<TeamMember>>(`/api/v1/admin/team/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  return res.data;
}

export async function deleteTeamMember(id: string): Promise<void> {
  await apiRequest<ApiResponse<null>>(`/api/v1/admin/team/${id}`, {
    method: 'DELETE',
  });
}

export async function uploadTeamPhoto(file: File): Promise<string> {
  return uploadAdminImage(file, 'team');
}
