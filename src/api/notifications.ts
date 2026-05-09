import { axiosClient } from './axiosClient';
import type { Notification } from '../types';

export interface NotificationListResponse {
  data: Notification[];
  unread_count: number;
}

export const notificationApi = {
  getAll: async (): Promise<NotificationListResponse> => {
    const res = await axiosClient.get('/v1/notifications');
    return res.data;
  },

  markAsRead: async (notificationId: string): Promise<Notification> => {
    const res = await axiosClient.patch(`/v1/notifications/${notificationId}/read`);
    return res.data.data;
  },

  markAllAsRead: async (): Promise<void> => {
    await axiosClient.patch('/v1/notifications/read-all');
  },

  delete: async (notificationId: string): Promise<void> => {
    await axiosClient.delete(`/v1/notifications/${notificationId}`);
  },
};