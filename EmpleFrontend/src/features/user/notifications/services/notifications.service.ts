import { apiRequest } from '@/shared/utils/api';

export const getLiveNotifications = async () => {
  return apiRequest('/api/v1/notifications');
};

export const markNotificationAsRead = async (id: string) => {
  return apiRequest(`/api/v1/notifications/${id}/read`, {
    method: 'POST',
  });
};

export const markAllNotificationsAsRead = async () => {
  return apiRequest('/api/v1/notifications/mark-all-read', {
    method: 'POST',
  });
};
