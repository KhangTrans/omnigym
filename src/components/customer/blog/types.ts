export interface BlogAuthor {
  id: string;
  email: string;
  avatarUrl?: string | null;
  fullName: string;
}

export interface PublicBlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary?: string | null;
  content: string;
  thumbnailUrl?: string | null;
  authorId: string;
  status: 'PUBLISHED';
  createdAt: string;
  updatedAt: string;
  author: BlogAuthor | null;
}

export interface PublicBlogListResponse {
  data: PublicBlogArticle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary?: string | null;
  thumbnailUrl?: string | null;
  createdAt: string;
}

export interface PublicBlogDetailResponse extends PublicBlogArticle {
  relatedArticles: RelatedArticle[];
}

export type CategoryTab = 'ALL' | 'NUTRITION' | 'WORKOUT' | 'RECOVERY' | 'MINDSET';

export interface CategoryOption {
  id: CategoryTab;
  label: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { id: 'ALL', label: 'All' },
  { id: 'NUTRITION', label: 'Nutrition' },
  { id: 'WORKOUT', label: 'Workout' },
  { id: 'RECOVERY', label: 'Recovery' },
  { id: 'MINDSET', label: 'Mindset' },
];

/**
 * Calculates estimated reading time in minutes based on content length
 */
export function estimateReadTime(content?: string | null): string {
  if (!content) return '3 min';
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(2, Math.ceil(words / 180));
  return `${minutes} min`;
}

/**
 * Returns two-letter initials from author's full name
 */
export function getAuthorInitials(name?: string | null): string {
  if (!name || !name.trim()) return 'OG';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
