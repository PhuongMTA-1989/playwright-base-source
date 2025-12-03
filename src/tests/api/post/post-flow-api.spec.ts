/**
 * Post API Test Suite
 * API tests covering complete post CRUD operations
 * Docs: https://playwright.dev/docs/api-testing
 */
import { test, expect } from '@/fixtures'
import { PostCategory, PostStatus } from '@/data/post'
import { logger } from '@/utils/Logger'
import { STATUS_CODE } from '@/config/apiConfig'

// API endpoint paths
const API_ENDPOINTS = {
  POSTS: '/api/v1/posts',
  POST_BY_ID: (id: string | number) => `/api/v1/posts/${id}`,
} as const

interface Post {
  id?: number
  title: string
  content: string
  author: string
  category: PostCategory
  status: PostStatus
  createdAt?: string
  updatedAt?: string
}

test.describe('Post API - Complete Flow', { tag: ['@regression', '@demo'] }, () => {
  test('should complete full post lifecycle', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('=== Starting Complete Post Lifecycle API Test ===')

    // Step 1: Create post
    logger.step('Step 1: Create post')
    const newPost: Post = {
      title: `API Lifecycle Test ${Date.now()}`,
      content: 'Original content for lifecycle test',
      author: 'Lifecycle Tester',
      category: 'Education',
      status: 'draft',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: newPost,
    })
    apiTestHelper.validateStatus(createResponse, STATUS_CODE.OK)
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = String(createdPost.id)
    logger.info(`✓ Post created with ID: ${postId}`)

    // Step 2: Read post
    logger.step('Step 2: Read post')
    const getResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId))
    const retrievedPost = await apiTestHelper.validateSuccessResponse(getResponse, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
      { property: 'title', type: 'string', required: true },
    ])
    apiTestHelper.validateExpectedValues(retrievedPost as unknown as Record<string, unknown>, {
      title: newPost.title,
    })
    logger.info('✓ Post retrieved successfully')

    // Step 3: Update post
    logger.step('Step 3: Update post')
    const updatedData = {
      ...newPost,
      title: `${newPost.title} - Updated`,
      status: 'published' as PostStatus,
    }
    const updateResponse = await authenticatedApiRequest.put(API_ENDPOINTS.POST_BY_ID(postId), {
      data: updatedData,
    })
    const updatedPost = await apiTestHelper.validateSuccessResponse(
      updateResponse,
      STATUS_CODE.OK,
      [
        { property: 'title', type: 'string', required: true },
        { property: 'status', type: 'string', required: true },
      ],
    )
    apiTestHelper.validateExpectedValues(updatedPost as unknown as Record<string, unknown>, {
      title: updatedData.title,
      status: updatedData.status,
    })
    logger.info('✓ Post updated successfully')

    // Step 4: Search for post
    logger.step('Step 4: Search for post')
    const searchResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        search: updatedData.title,
      },
    })
    const { data: searchResults } = await apiTestHelper.validatePaginationResponse<Post>(
      searchResponse,
      undefined,
    )
    const foundPost = searchResults.find((p) => String(p.id) === postId)
    expect(foundPost).toBeDefined()
    logger.info('✓ Post found in search results')

    // Step 5: Delete post
    logger.step('Step 5: Delete post')
    const deleteResponse = await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId))
    apiTestHelper.validateSuccess(deleteResponse)
    logger.info('✓ Post deleted successfully')

    // Step 6: Verify deletion
    logger.step('Step 6: Verify post is deleted')
    const verifyResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId))
    apiTestHelper.validateStatus(verifyResponse, STATUS_CODE.NOT_FOUND)
    logger.info('✓ Post deletion verified')

    logger.step('=== Complete Post Lifecycle API Test Finished Successfully ===')
    logger.info('All steps completed:')
    logger.info('  1. ✅ Created post via API')
    logger.info('  2. ✅ Retrieved post via API')
    logger.info('  3. ✅ Updated post via API')
    logger.info('  4. ✅ Searched for post via API')
    logger.info('  5. ✅ Deleted post via API')
    logger.info('  6. ✅ Verified deletion via API')
  })
})
