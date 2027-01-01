import { apiRequest } from '../api/client';
import type {
  ActiveSessionInfo,
  AdaptiveChallengePayload,
  SecurityDashboardSummaryDto,
  SyncHealthRecordItem,
  UserProfile,
} from '../types/prenovia';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  journeyStage: UserProfile['journeyStage'];
  acceptTerms: boolean;
  website?: string;
  challengeToken?: string;
  challengeAnswer?: string;
}

export interface RegisterResponse {
  user?: UserProfile;
  requiresVerification: boolean;
  verificationDemoCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberSession?: boolean;
  website?: string;
  challengeToken?: string;
  challengeAnswer?: string;
}

export interface LoginResponse {
  user?: UserProfile;
  requiresMfa?: boolean;
  mfaTicket?: string;
  rememberSession?: boolean;
  adminRequiresMfaSetup?: boolean;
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
  getChallenge(action: 'register' | 'login' | 'forgot') {
    return apiRequest<{ challenge: AdaptiveChallengePayload }>(
      `/auth/challenge?action=${encodeURIComponent(action)}`,
      {
        method: 'GET',
        retryCount: 0,
        skipAuthRefresh: true,
      },
    );
  },

  register(payload: RegisterPayload) {
    return apiRequest<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  resendVerification(email: string) {
    return apiRequest<{ verificationDemoCode?: string }>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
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
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  mfaLoginVerify(payload: { mfaTicket: string; code: string; rememberSession?: boolean }) {
    return apiRequest<{ user: UserProfile }>('/auth/mfa/login-verify', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  mfaSetup() {
    return apiRequest<{ secret: string; otpauthUri: string }>('/auth/mfa/setup', {
      method: 'POST',
    });
  },

  mfaEnable(code: string) {
    return apiRequest<{ user: UserProfile; recoveryCodes: string[] }>('/auth/mfa/enable', {
      method: 'POST',
      body: { code },
    });
  },

  mfaDisable() {
    return apiRequest<{ user: UserProfile }>('/auth/mfa/disable', {
      method: 'POST',
    });
  },

  logout() {
    return apiRequest<null>('/auth/logout', {
      method: 'POST',
      skipAuthRefresh: true,
    });
  },

  logoutAll() {
    return apiRequest<{ revokedCount: number }>('/auth/logout-all', {
      method: 'POST',
    });
  },

  refresh() {
    return apiRequest<{ user: UserProfile }>('/auth/refresh', {
      method: 'POST',
      skipAuthRefresh: true,
    });
  },

  forgotPassword(email: string, website = '') {
    return apiRequest<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: { email, website },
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

  changePassword(payload: { currentPassword: string; newPassword: string }) {
    return apiRequest<{ user: UserProfile }>('/auth/change-password', {
      method: 'POST',
      body: payload,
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
    return apiRequest<{ user: UserProfile }>('/user/profile', {
      method: 'GET',
      retryCount: 0,
    });
  },

  updateProfile(payload: { name?: string; journeyStage?: UserProfile['journeyStage'] }) {
    return apiRequest<{ user: UserProfile }>('/user/profile', {
      method: 'PATCH',
      body: payload,
    });
  },

  listSessions() {
    return apiRequest<{ sessions: ActiveSessionInfo[] }>('/user/sessions', {
      method: 'GET',
      retryCount: 0,
    });
  },

  revokeSession(sessionId: string) {
    return apiRequest<null>(`/user/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  },

  syncPush(
    records: Array<{
      id: string;
      recordType: SyncHealthRecordItem['recordType'];
      data: Record<string, string | number | boolean | null>;
    }>,
  ) {
    return apiRequest<{ records: SyncHealthRecordItem[] }>('/sync/push', {
      method: 'POST',
      body: { records },
    });
  },

  syncPull() {
    return apiRequest<{ records: SyncHealthRecordItem[] }>('/sync/pull', {
      method: 'GET',
      retryCount: 0,
    });
  },

  deleteSyncRecord(id: string) {
    return apiRequest<null>(`/sync/records/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  adminBootstrapStatus() {
    return apiRequest<{ hasAdmin: boolean; bootstrapOpen: boolean; requiresPasscode: boolean }>(
      '/admin/bootstrap/status',
      {
        method: 'GET',
        retryCount: 0,
        skipAuthRefresh: true,
      },
    );
  },

  adminBootstrap(payload: { name: string; email: string; password: string; passcode?: string }) {
    return apiRequest<{
      user: UserProfile;
      mfaSecret: string;
      otpauthUri: string;
      recoveryCodes: string[];
    }>('/admin/bootstrap', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  adminSecuritySummary() {
    return apiRequest<SecurityDashboardSummaryDto>('/admin/security/summary', {
      method: 'GET',
      retryCount: 0,
    });
  },

  adminCreateBackup() {
    return apiRequest<{ backup: { filePath: string; sizeBytes: number; createdAt: string } }>(
      '/admin/security/backup',
      {
        method: 'POST',
      },
    );
  },
};
