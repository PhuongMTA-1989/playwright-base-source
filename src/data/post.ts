/**
 * Post Test Data
 */

export const POST_CATEGORIES = [
  'Technology',
  'Travel',
  'Food',
  'Lifestyle',
  'Business',
  'Health',
  'Education',
  'Entertainment',
] as const

export const POST_STATUSES = ['Draft', 'Published', 'Archived'] as const

export type PostCategory = (typeof POST_CATEGORIES)[number]
export type PostStatus = (typeof POST_STATUSES)[number]

export const validPostData: {
  title: string
  content: string
  author: string
  category: PostCategory
  status: PostStatus
} = {
  title: 'Test Post Title for Automation',
  content: 'This is test content for automation testing purposes.',
  author: 'Test Author',
  category: 'Technology',
  status: 'Draft',
}
