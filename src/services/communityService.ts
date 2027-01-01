import { apiRequest } from '../api/client';
import type { CommunityPost } from '../types/prenovia';

export interface CreatePostPayload {
  topic: 'Cerita Kehamilan' | 'Pengalaman Promil' | 'Diskusi Edukatif';
  stageLabel: string;
  title: string;
  content: string;
}

export interface ReportPostPayload {
  postId: string;
  reason:
    | 'Data Kesehatan Pribadi'
    | 'Klaim Medis Menyesatkan'
    | 'Spam atau Promosi'
    | 'Bahasa Tidak Pantas';
  details?: string;
}

export const communityService = {
  listPosts() {
    return apiRequest<{ posts: CommunityPost[] }>('/community/posts', {
      method: 'GET',
      skipAuthRefresh: true,
    });
  },

  createPost(payload: CreatePostPayload) {
    return apiRequest<{ post: CommunityPost }>('/community/posts', {
      method: 'POST',
      body: payload,
    });
  },

  reportPost(payload: ReportPostPayload) {
    return apiRequest<null>(`/community/posts/${encodeURIComponent(payload.postId)}/report`, {
      method: 'POST',
      body: {
        reason: payload.reason,
        details: payload.details || '',
      },
      skipAuthRefresh: true,
    });
  },
};
