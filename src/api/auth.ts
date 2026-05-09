import { axiosClient } from './axiosClient';
import type { AuthResponse, User } from '../types';

export const authApi = {
  register: async (data: {
    agency_name: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/v1/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/v1/auth/login', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axiosClient.post('/v1/auth/logout');
  },

  me: async (): Promise<{ user: User }> => {
    const response = await axiosClient.get<{ user: User }>('/v1/auth/me');
    return response.data;
  },

  updateProfile: async (data: { name?: string }): Promise<{ user: User }> => {
    const response = await axiosClient.patch<{ user: User }>('/v1/auth/me', data);
    return response.data;
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const response = await axiosClient.post<{ message: string }>('/v1/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (data: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Promise<{ message: string }> => {
    const response = await axiosClient.post<{ message: string }>('/v1/auth/reset-password', data);
    return response.data;
  },

  sendVerificationEmail: async (): Promise<{ message: string }> => {
    const response = await axiosClient.post<{ message: string }>('/v1/auth/email/verification-notification');
    return response.data;
  },
};
