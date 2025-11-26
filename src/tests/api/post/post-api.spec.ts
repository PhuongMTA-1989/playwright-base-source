/**
 * Post API Test Suite
 * API tests covering complete post CRUD operations
 * Following Playwright best practices: https://playwright.dev/docs/api-testing
 */
import { test, expect } from '@/fixtures'
import { PostCategory, PostStatus } from '@/data/post'
import { logger } from '@/utils/Logger'
import { STATUS_CODE } from '@/config/apiConfig'

// API endpoint paths
const API_ENDPOINTS = {
  POSTS: '/api/v1/posts',
  POST_BY_ID: (id: string) => `/api/v1/posts/${id}`,
} as const

interface Post {
  id?: string
  title: string
  content: string
  author: string
  category: PostCategory
  status: PostStatus
  createdAt?: string
  updatedAt?: string
}

test.describe('Post API - CRUD Operations', () => {
  test('should create a new post via API', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Create post via POST /posts')

    const newPost: Post = {
      title: `API Test Post ${Date.now()}`,
      content: 'Content created via API test',
      author: 'API Test Author',
      category: 'Technology',
      status: 'Draft',
    }

    const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: newPost,
    })

    // Validate success response with expected properties
    // Note: API returns 200, not 201 for POST /posts
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
      { property: 'title', type: 'string', required: true },
      { property: 'content', type: 'string', required: true },
      { property: 'author', type: 'string', required: true },
      { property: 'category', type: 'string', required: true },
      { property: 'status', type: 'string', required: true },
    ])

    // Validate expected values using helper (reduces repetitive code)
    apiTestHelper.validateExpectedValues(responseBody, {
      title: newPost.title,
      content: newPost.content,
      author: newPost.author,
      category: newPost.category,
      status: newPost.status,
    })

    logger.info(`✓ Post created with ID: ${responseBody.id}`)

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(responseBody.id)))
  })

  test('should retrieve all posts via API', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Get all posts via GET /posts')

    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS)

    // Validate array response with item structure
    const posts = await apiTestHelper.validateArrayResponse<Post>(response, 0, (post) => {
      expect(post).toHaveProperty('id')
      expect(post).toHaveProperty('title')
      expect(post).toHaveProperty('content')
      expect(post).toHaveProperty('author')
      expect(post).toHaveProperty('category')
      expect(post).toHaveProperty('status')
    })

    logger.info(`✓ Retrieved ${posts.length} posts`)
  })

  test('should retrieve a single post by ID via API', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Create a post first')

    const newPost: Post = {
      title: `API Get Test ${Date.now()}`,
      content: 'Content for get test',
      author: 'API Test',
      category: 'Business',
      status: 'Published',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: newPost,
    })
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = String(createdPost.id)

    logger.step('Step 2: Retrieve post by ID via GET /posts/:id')

    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId))

    // Validate success response
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
      { property: 'title', type: 'string', required: true },
      { property: 'content', type: 'string', required: true },
      { property: 'author', type: 'string', required: true },
      { property: 'category', type: 'string', required: true },
      { property: 'status', type: 'string', required: true },
    ])

    // Validate specific values using helper
    expect(String(responseBody.id)).toBe(postId)
    apiTestHelper.validateExpectedValues(responseBody, {
      title: newPost.title,
      content: newPost.content,
      author: newPost.author,
      category: newPost.category,
      status: newPost.status,
    })

    logger.info(`✓ Retrieved post with ID: ${postId}`)

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
  })

  test('should update a post via API', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Create a post to update')

    const originalPost: Post = {
      title: `API Update Test ${Date.now()}`,
      content: 'Original content',
      author: 'Original Author',
      category: 'Technology',
      status: 'Draft',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: originalPost,
    })
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = String(createdPost.id)

    logger.step('Step 2: Update post via PUT /posts/:id')

    const updatedData: Partial<Post> = {
      title: `${originalPost.title} - Updated`,
      content: 'Updated content via API',
      author: 'Updated Author',
      category: 'Business',
      status: 'Published',
    }

    const response = await authenticatedApiRequest.put(API_ENDPOINTS.POST_BY_ID(postId), {
      data: updatedData,
    })

    // Validate success response
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
    ])

    // Validate updated values using helper
    expect(String(responseBody.id)).toBe(postId)
    apiTestHelper.validateExpectedValues(responseBody, {
      title: updatedData.title,
      content: updatedData.content,
      author: updatedData.author,
      category: updatedData.category,
      status: updatedData.status,
    })

    logger.info(`✓ Post updated with ID: ${postId}`)

    logger.step('Step 3: Verify update by retrieving the post')

    const getResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId))
    const retrievedPost = await apiTestHelper.getResponseBody<Post>(getResponse)

    // Validate retrieved values using helper
    apiTestHelper.validateExpectedValues(retrievedPost as unknown as Record<string, unknown>, {
      title: updatedData.title,
      content: updatedData.content,
    })
    logger.info('✓ Update verified by GET request')

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
  })

  test('should partially update a post via API', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Create a post to update')

    const originalPost: Post = {
      title: `API Patch Test ${Date.now()}`,
      content: 'Original content',
      author: 'Original Author',
      category: 'Travel',
      status: 'Draft',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: originalPost,
    })
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = String(createdPost.id)

    logger.step('Step 2: Partially update post via PATCH /posts/:id')

    const partialUpdate = {
      status: 'Published' as PostStatus,
    }

    const response = await authenticatedApiRequest.patch(API_ENDPOINTS.POST_BY_ID(postId), {
      data: partialUpdate,
    })

    // Validate success response
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
      { property: 'status', type: 'string', required: true },
    ])

    // Validate updated status and unchanged fields using helper
    expect(String(responseBody.id)).toBe(postId)
    apiTestHelper.validateExpectedValues(responseBody, {
      status: partialUpdate.status,
      title: originalPost.title,
      content: originalPost.content,
      author: originalPost.author,
      category: originalPost.category,
    })

    logger.info(`✓ Post partially updated with ID: ${postId}`)

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
  })

  test('should delete a post via API', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Create a post to delete')

    const postToDelete: Post = {
      title: `API Delete Test ${Date.now()}`,
      content: 'Content to be deleted',
      author: 'Test Author',
      category: 'Food',
      status: 'Draft',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: postToDelete,
    })
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = String(createdPost.id)

    logger.step('Step 2: Delete post via DELETE /posts/:id')

    const deleteResponse = await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId))

    // Validate delete response status
    apiTestHelper.validateStatusOneOf(deleteResponse, [STATUS_CODE.OK, STATUS_CODE.NO_CONTENT])
    logger.info(`✓ Post deleted with ID: ${postId}`)

    logger.step('Step 3: Verify post is deleted by trying to retrieve it')

    const getResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId))

    // Validate 404 response
    apiTestHelper.validateStatus(getResponse, STATUS_CODE.NOT_FOUND)
    logger.info('✓ Post deletion verified successfully')
  })

  test('should search posts by query via API', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Create posts with searchable content')

    const uniqueKeyword = `SearchTest${Date.now()}`
    const searchablePosts: Post[] = [
      {
        title: `${uniqueKeyword} Post 1`,
        content: 'First searchable post',
        author: 'Search Author 1',
        category: 'Technology',
        status: 'Published',
      },
      {
        title: `${uniqueKeyword} Post 2`,
        content: 'Second searchable post',
        author: 'Search Author 2',
        category: 'Business',
        status: 'Published',
      },
    ]

    const createdPostIds: (number | string)[] = []
    for (const post of searchablePosts) {
      const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, { data: post })
      const createdPost = await apiTestHelper.getResponseBody<Post>(response)
      createdPostIds.push(createdPost.id!)
    }

    logger.step('Step 2: Search posts via GET /posts with query parameter')

    const searchResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        q: uniqueKeyword,
      },
    })

    // Validate array response with minimum length
    const searchResults = await apiTestHelper.validateArrayResponse<Post>(searchResponse, 2)

    // Verify search results contain our created posts
    const resultTitles = searchResults.map((post) => post.title)
    expect(resultTitles).toContain(`${uniqueKeyword} Post 1`)
    expect(resultTitles).toContain(`${uniqueKeyword} Post 2`)

    logger.info(`✓ Search returned ${searchResults.length} results`)

    // Cleanup: Delete created posts
    for (const postId of createdPostIds) {
      await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
    }
  })

  test('should filter posts by category via API', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Create posts with different categories')

    const testCategory: PostCategory = 'Health'
    const postsToCreate: Post[] = [
      {
        title: `Health Post ${Date.now()}`,
        content: 'Health content',
        author: 'Health Author',
        category: 'Health',
        status: 'Published',
      },
      {
        title: `Tech Post ${Date.now()}`,
        content: 'Tech content',
        author: 'Tech Author',
        category: 'Technology',
        status: 'Published',
      },
    ]

    const createdPostIds: (number | string)[] = []
    for (const post of postsToCreate) {
      const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, { data: post })
      const createdPost = await apiTestHelper.getResponseBody<Post>(response)
      createdPostIds.push(createdPost.id!)
    }

    logger.step('Step 2: Filter posts by category via GET /posts')

    const filterResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        category: testCategory,
      },
    })

    // Validate array response
    const filteredResults = await apiTestHelper.validateArrayResponse<Post>(filterResponse, 0)

    // Verify all results have the correct category
    filteredResults.forEach((post) => {
      expect(post.category).toBe(testCategory)
    })

    logger.info(`✓ Filter returned ${filteredResults.length} results for category: ${testCategory}`)

    // Cleanup: Delete created posts
    for (const postId of createdPostIds) {
      await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
    }
  })

  test('should filter posts by status via API', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Create posts with different statuses')

    const testStatus: PostStatus = 'Published'
    const postsToCreate: Post[] = [
      {
        title: `Published Post ${Date.now()}`,
        content: 'Published content',
        author: 'Publisher',
        category: 'Lifestyle',
        status: 'Published',
      },
      {
        title: `Draft Post ${Date.now()}`,
        content: 'Draft content',
        author: 'Drafter',
        category: 'Lifestyle',
        status: 'Draft',
      },
    ]

    const createdPostIds: (number | string)[] = []
    for (const post of postsToCreate) {
      const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, { data: post })
      const createdPost = await apiTestHelper.getResponseBody<Post>(response)
      createdPostIds.push(createdPost.id!)
    }

    logger.step('Step 2: Filter posts by status via GET /posts')

    const filterResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        status: testStatus,
      },
    })

    // Validate array response
    const filteredResults = await apiTestHelper.validateArrayResponse<Post>(filterResponse, 0)

    // Verify all results have the correct status
    filteredResults.forEach((post) => {
      expect(post.status).toBe(testStatus)
    })

    logger.info(`✓ Filter returned ${filteredResults.length} results for status: ${testStatus}`)

    // Cleanup: Delete created posts
    for (const postId of createdPostIds) {
      await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(String(postId)))
    }
  })

  test('should handle error when retrieving non-existent post', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Attempt to retrieve non-existent post')

    const nonExistentId = 'non-existent-post-id-99999'
    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(nonExistentId))

    // Validate 404 error response
    await apiTestHelper.validateErrorResponse(response, STATUS_CODE.NOT_FOUND, ['error'])
    logger.info('✓ Correctly received 404 for non-existent post')
  })

  test('should handle error when creating post with invalid data', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Attempt to create post with missing required fields')

    const invalidPost = {
      title: '', // Empty title
      content: '',
      // Missing author, category, status
    }

    const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: invalidPost,
    })

    // Validate error response (400 or 422)
    apiTestHelper.validateStatusOneOf(response, [
      STATUS_CODE.BAD_REQUEST,
      STATUS_CODE.VALIDATION_ERROR,
    ])
    await apiTestHelper.validateErrorResponse(response, response.status(), ['error'])
    logger.info('✓ Correctly received error for invalid post data')
  })

  test('should complete full post lifecycle via API', async ({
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
      status: 'Draft',
    }

    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: newPost,
    })
    apiTestHelper.validateStatus(createResponse, STATUS_CODE.CREATED)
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
      title: `${newPost.title} - Updated`,
      status: 'Published' as PostStatus,
    }
    const updateResponse = await authenticatedApiRequest.patch(API_ENDPOINTS.POST_BY_ID(postId), {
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
        q: 'Lifecycle Test',
      },
    })
    const searchResults = await apiTestHelper.validateArrayResponse<Post>(searchResponse, 0)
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
  })
})

test.describe('Post API - Validation Tests', () => {
  test('should validate required fields when creating post', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Test creating post without required fields')

    const invalidPosts = [
      { content: 'Content', author: 'Author', category: 'Technology', status: 'Draft' }, // Missing title
      { title: 'Title', author: 'Author', category: 'Technology', status: 'Draft' }, // Missing content
      { title: 'Title', content: 'Content', category: 'Technology', status: 'Draft' }, // Missing author
      { title: 'Title', content: 'Content', author: 'Author', status: 'Draft' }, // Missing category
      { title: 'Title', content: 'Content', author: 'Author', category: 'Technology' }, // Missing status
    ]

    for (const invalidPost of invalidPosts) {
      const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
        data: invalidPost,
      })
      apiTestHelper.validateStatusOneOf(response, [
        STATUS_CODE.BAD_REQUEST,
        STATUS_CODE.VALIDATION_ERROR,
      ])
      logger.info(`✓ Validation passed for missing field: ${JSON.stringify(invalidPost)}`)
    }
  })

  test('should validate category values', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Test creating post with invalid category')

    const postWithInvalidCategory = {
      title: `Invalid Category Test ${Date.now()}`,
      content: 'Test content',
      author: 'Test Author',
      category: 'InvalidCategory', // Invalid category
      status: 'Draft',
    }

    const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: postWithInvalidCategory,
    })

    apiTestHelper.validateStatusOneOf(response, [
      STATUS_CODE.BAD_REQUEST,
      STATUS_CODE.VALIDATION_ERROR,
    ])
    logger.info('✓ Invalid category validation passed')
  })

  test('should validate status values', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Test creating post with invalid status')

    const postWithInvalidStatus = {
      title: `Invalid Status Test ${Date.now()}`,
      content: 'Test content',
      author: 'Test Author',
      category: 'Technology',
      status: 'InvalidStatus', // Invalid status
    }

    const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: postWithInvalidStatus,
    })

    apiTestHelper.validateStatusOneOf(response, [
      STATUS_CODE.BAD_REQUEST,
      STATUS_CODE.VALIDATION_ERROR,
    ])
    logger.info('✓ Invalid status validation passed')
  })
})
