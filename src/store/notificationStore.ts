import { create } from 'zustand';
import type { Notification } from '../types';
import { notificationApi } from '../api/notifications';

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  removeNotification: (id: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const response = await notificationApi.getAll();
      set({
        notifications: response.data,
        unreadCount: response.unread_count,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      const { notifications, unreadCount } = get();
      set({
        notifications: notifications.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        ),
        unreadCount: Math.max(0, unreadCount - 1),
      });
    } catch {
      // Silently fail
    }
  },

  markAllAsRead: async () => {
    try {
      await notificationApi.markAllAsRead();
      const { notifications } = get();
      set({
        notifications: notifications.map((n) => ({ ...n, is_read: true })),
        unreadCount: 0,
      });
    } catch {
      // Silently fail
    }
  },

  removeNotification: async (id: string) => {
    try {
      await notificationApi.delete(id);
      const { notifications, unreadCount } = get();
      const notification = notifications.find((n) => n.id === id);
      set({
        notifications: notifications.filter((n) => n.id !== id),
        unreadCount: notification && !notification.is_read
          ? Math.max(0, unreadCount - 1)
          : unreadCount,
      });
    } catch {
      // Silently fail
    }
  },
}));