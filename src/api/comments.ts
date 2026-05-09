import { axiosClient } from './axiosClient';
import type { Comment } from '../types';

export const commentApi = {
  getByTask: async (taskId: string): Promise<Comment[]> => {
    const res = await axiosClient.get(`/v1/tasks/${taskId}/comments`);
    return res.data.data;
  },

  create: async (taskId: string, content: string, parentId?: string): Promise<Comment> => {
    const res = await axiosClient.post(`/v1/tasks/${taskId}/comments`, {
      content,
      parent_id: parentId,
    });
    return res.data.data;
  },

  update: async (commentId: string, content: string): Promise<Comment> => {
    const res = await axiosClient.patch(`/v1/comments/${commentId}`, { content });
    return res.data.data;
  },

  delete: async (commentId: string): Promise<void> => {
    await axiosClient.delete(`/v1/comments/${commentId}`);
  },
};