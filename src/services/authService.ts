import { apiRequest } from '../api/client';
import type { UserProfile } from '../types/prenovia';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  journeyStage: UserProfile['journeyStage'];
}

export interface RegisterResponse {
  user: UserProfile;
  requiresVerification: boolean;
  verificationDemoCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface ForgotPasswordResponse {
  resetDemoToken?: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  newPassword: string;
}

export const authService = {
  register(payload: RegisterPayload) {
    return apiRequest<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  verifyEmail(payload: VerifyEmailPayload) {
    return apiRequest<{ user: UserProfile }>('/auth/verify-email', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  login(payload: LoginPayload) {
    return apiRequest<{ user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  logout() {
    return apiRequest<null>('/auth/logout', {
      method: 'POST',
      skipAuthRefresh: true,
    });
  },

  refresh() {
    return apiRequest<{ user: UserProfile }>('/auth/refresh', {
      method: 'POST',
      skipAuthRefresh: true,
    });
  },

  forgotPassword(email: string) {
    return apiRequest<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuthRefresh: true,
    });
  },

  resetPassword(payload: ResetPasswordPayload) {
    return apiRequest<null>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  session() {
    return apiRequest<{ authenticated: boolean; user: UserProfile | null }>('/auth/session', {
      method: 'GET',
      retryCount: 0,
      skipAuthRefresh: true,
    });
  },

  me() {
    return apiRequest<{ user: UserProfile }>('/users/me', {
      method: 'GET',
      retryCount: 0,
    });
  },
};
