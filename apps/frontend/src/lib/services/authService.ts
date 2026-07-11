import axios from 'axios';
import { ApiResponse, AuthResponse, SignInPayload, SignUpPayload, User } from '@/lib/types/auth';
import { API_ENDPOINTS } from '@/lib/constants/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // send/receive the httpOnly session cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  async signUp(payload: SignUpPayload): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.SIGN_UP, payload);
    return response.data;
  },

  async signIn(payload: SignInPayload): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.SIGN_IN, payload);
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },
};
