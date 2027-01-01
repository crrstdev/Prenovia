import { apiRequest } from '../api/client';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export const contactService = {
  submit(payload: ContactPayload) {
    return apiRequest<null>('/contact', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
  },

  checkHealth() {
    return apiRequest<{ status: string; timestamp: string }>('/health', {
      method: 'GET',
      timeoutMs: 4000,
      retryCount: 0,
      skipAuthRefresh: true,
    });
  },
};
