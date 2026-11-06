export type BlogStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'ARCHIVED';

export type BlogCategory = 'NUTRITION' | 'WORKOUT' | 'RECOVERY' | 'MINDSET';

export interface CategoryOption {
  value: BlogCategory;
  label: string;
  description: string;
}

export interface CreateBlogPayload {
  title: string;
  category: BlogCategory;
  summary?: string;
  content: string;
  thumbnailUrl?: string;
  status: BlogStatus;
}

export interface BlogFormErrors {
  title?: string;
  category?: string;
  summary?: string;
  content?: string;
  thumbnailUrl?: string;
  general?: string;
}

export interface BlogAuthorInfo {
  id: string;
  email: string;
  avatarUrl?: string | null;
  fullName?: string | null;
}

export interface BlogDetail {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  summary?: string | null;
  content: string;
  thumbnailUrl?: string | null;
  status: BlogStatus;
  authorId: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  author?: BlogAuthorInfo;
}
