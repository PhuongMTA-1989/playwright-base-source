import { PostCategory, PostStatus } from '../data/post'

export interface Post {
  id?: number
  title: string
  content: string
  author: string
  category: PostCategory
  status: PostStatus
  createdAt?: string
  updatedAt?: string
}
