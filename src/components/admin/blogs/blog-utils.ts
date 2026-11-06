import { BlogCategory, CategoryOption, BlogFormErrors, CreateBlogPayload } from './types';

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
