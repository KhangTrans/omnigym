import {
  BlogCategory,
  CategoryOption,
  BlogFormErrors,
  BlogStatus,
  StatusOption,
  CategoryFilterOption,
} from './types';

export const BLOG_CATEGORIES: CategoryOption[] = [
  {
    value: 'NUTRITION',
    label: 'Nutrition & Diet',
    description: 'Meal planning, macronutrients, hydration, and nutritional science',
  },
  {
    value: 'WORKOUT',
    label: 'Workout & Training',
    description: 'Exercise mechanics, routines, hypertrophy, and strength training',
  },
  {
    value: 'RECOVERY',
    label: 'Recovery & Mobility',
    description: 'Sleep, stretching, injury prevention, and muscle rejuvenation',
  },
  {
    value: 'MINDSET',
    label: 'Mindset & Habits',
    description: 'Goal setting, motivation, mental toughness, and consistency',
  },
];

export const BLOG_STATUS_FILTER_OPTIONS: StatusOption[] = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'PENDING_REVIEW', label: 'Pending Review' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export const BLOG_CATEGORY_FILTER_OPTIONS: CategoryFilterOption[] = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'NUTRITION', label: 'Nutrition & Diet' },
  { value: 'WORKOUT', label: 'Workout & Training' },
  { value: 'RECOVERY', label: 'Recovery & Mobility' },
  { value: 'MINDSET', label: 'Mindset & Habits' },
];

export function getBlogStatusBadgeClass(status: BlogStatus): string {
  switch (status) {
    case 'PUBLISHED':
      return 'bg-emerald-950/50 text-emerald-400 border-emerald-800/60';
    case 'PENDING_REVIEW':
      return 'bg-amber-950/50 text-amber-300 border-amber-800/60';
    case 'DRAFT':
      return 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60';
    case 'ARCHIVED':
      return 'bg-purple-950/50 text-purple-300 border-purple-800/60';
    default:
      return 'bg-zinc-800 text-zinc-400 border-zinc-700';
  }
}

export function getBlogStatusLabel(status: BlogStatus): string {
  switch (status) {
    case 'PUBLISHED':
      return 'Published';
    case 'PENDING_REVIEW':
      return 'Pending Review';
    case 'DRAFT':
      return 'Draft';
    case 'ARCHIVED':
      return 'Archived';
    default:
      return status;
  }
}

export function getBlogCategoryBadgeClass(category: BlogCategory | string): string {
  const cat = (category || '').toUpperCase();
  switch (cat) {
    case 'NUTRITION':
      return 'bg-emerald-950/30 text-emerald-300 border-emerald-800/50';
    case 'WORKOUT':
      return 'bg-teal-950/30 text-teal-300 border-teal-800/50';
    case 'RECOVERY':
      return 'bg-cyan-950/30 text-cyan-300 border-cyan-800/50';
    case 'MINDSET':
      return 'bg-violet-950/30 text-violet-300 border-violet-800/50';
    default:
      return 'bg-zinc-800/60 text-zinc-300 border-zinc-700/50';
  }
}

export function getBlogCategoryLabel(category: BlogCategory | string): string {
  const cat = (category || '').toUpperCase();
  const match = BLOG_CATEGORIES.find((c) => c.value === cat);
  return match ? match.label : category;
}

export function validateBlogForm(data: {
  title: string;
  category: string;
  content: string;
  summary?: string;
  thumbnailUrl?: string;
}): { isValid: boolean; errors: BlogFormErrors } {
  const errors: BlogFormErrors = {};

  const trimmedTitle = data.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Title is required and cannot be empty.';
  } else if (trimmedTitle.length < 5) {
    errors.title = 'Title must be at least 5 characters long.';
  } else if (trimmedTitle.length > 200) {
    errors.title = 'Title must not exceed 200 characters.';
  }

  if (!data.category) {
    errors.category = 'Please select a valid editorial category.';
  }

  const trimmedContent = data.content.trim();
  if (!trimmedContent) {
    errors.content = 'Article body content cannot be empty.';
  } else if (trimmedContent.length < 20) {
    errors.content = 'Article content should contain at least 20 characters.';
  }

  if (data.summary && data.summary.trim().length > 500) {
    errors.summary = 'Summary must not exceed 500 characters.';
  }

  if (data.thumbnailUrl && data.thumbnailUrl.trim()) {
    try {
      const parsed = new URL(data.thumbnailUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.thumbnailUrl = 'Thumbnail URL must use HTTP or HTTPS protocol.';
      }
    } catch {
      errors.thumbnailUrl = 'Please provide a valid image URL.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateSlugPreview(title: string): string {
  if (!title) return '';
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
