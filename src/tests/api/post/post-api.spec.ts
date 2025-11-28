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

const newPost: Post = {
  title: `API Test Post ${Date.now()}`,
  content: 'Content created',
  author: 'API Test Author',
  category: 'Technology',
  status: 'Draft',
}

test.describe('Post API - CRUD Operations', () => {
  test('should create a new post', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Create post via POST /posts')

    const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: newPost,
    })

    // Validate success response with expected properties
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
      { property: 'title', type: 'string', required: true },
      { property: 'content', type: 'string', required: true },
      { property: 'author', type: 'string', required: true },
      { property: 'category', type: 'string', required: true },
      { property: 'status', type: 'string', required: true },
    ])
    newPost.id = responseBody.id as number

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
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(responseBody.id as number))
  })

  test('should retrieve all posts', async ({ authenticatedApiRequest, apiTestHelper }) => {
    logger.step('Step 1: Get all posts via GET /posts')

    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS)

    // Validate paginated response with item structure
    const { data: posts } = await apiTestHelper.validatePaginationResponse<Post>(
      response,
      undefined,
      (post) => {
        expect(post).toHaveProperty('id')
        expect(post).toHaveProperty('title')
        expect(post).toHaveProperty('content')
        expect(post).toHaveProperty('author')
        expect(post).toHaveProperty('category')
        expect(post).toHaveProperty('status')
      },
    )

    logger.info(`✓ Retrieved ${posts.length} posts`)
  })

  test('should retrieve posts with pagination and sorting', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    const expectedPerPage = 5
    const sortDirections: Array<'asc' | 'desc'> = ['asc', 'desc']

    for (const [index, sortDirection] of sortDirections.entries()) {
      const directionLabel = sortDirection === 'asc' ? 'ascending' : 'descending'
      logger.step(
        `Step ${index + 1}: Get posts with pagination and sorting by id (${directionLabel})`,
      )

      const response = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
        params: {
          page: 1,
          per_page: expectedPerPage,
          sort_by: 'id',
          sort_direction: sortDirection,
        },
      })

      // Validate paginated response with exact length and item structure
      const { data: posts } = await apiTestHelper.validatePaginationResponse<Post>(
        response,
        expectedPerPage,
        (post) => {
          expect(post).toHaveProperty('id')
          expect(post).toHaveProperty('title')
          expect(post).toHaveProperty('content')
          expect(post).toHaveProperty('author')
          expect(post).toHaveProperty('category')
          expect(post).toHaveProperty('status')
        },
      )

      // Verify sorting order
      if (posts.length > 1) {
        for (let i = 1; i < posts.length; i++) {
          if (sortDirection === 'asc') {
            expect(posts[i].id! >= posts[i - 1].id!).toBeTruthy()
          } else {
            expect(posts[i].id! <= posts[i - 1].id!).toBeTruthy()
          }
        }
      }

      logger.info(
        `✓ Retrieved ${posts.length} posts sorted by id (${directionLabel}) (per_page: ${expectedPerPage})`,
      )
    }
  })

  test('should retrieve a single post', async ({ authenticatedApiRequest, apiTestHelper }) => {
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
    const postId = createdPost.id

    logger.step('Step 2: Retrieve post by ID via GET /posts/:id')

    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(postId as number))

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
    expect(responseBody.id).toBe(postId)
    apiTestHelper.validateExpectedValues(responseBody, {
      title: newPost.title,
      content: newPost.content,
      author: newPost.author,
      category: newPost.category,
      status: newPost.status,
    })

    logger.info(`✓ Retrieved post with ID: ${postId}`)

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId as number))
  })

  test('should update a post', async ({ authenticatedApiRequest, apiTestHelper }) => {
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
    const postId = createdPost.id

    logger.step('Step 2: Update post via PUT /posts/:id')

    const updatedData: Partial<Post> = {
      title: `${originalPost.title} - Updated`,
      content: 'Updated content via API',
      author: 'Updated Author',
      category: 'Business',
      status: 'Published',
    }

    const response = await authenticatedApiRequest.put(API_ENDPOINTS.POST_BY_ID(postId as number), {
      data: updatedData,
    })

    // Validate success response
    const responseBody = await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'id', type: 'number', required: true },
    ])

    // Validate updated values using helper
    expect(responseBody.id).toBe(postId)
    apiTestHelper.validateExpectedValues(responseBody, {
      title: updatedData.title,
      content: updatedData.content,
      author: updatedData.author,
      category: updatedData.category,
      status: updatedData.status,
    })

    logger.info(`✓ Post updated with ID: ${postId}`)

    logger.step('Step 3: Verify update by retrieving the post')

    const getResponse = await authenticatedApiRequest.get(
      API_ENDPOINTS.POST_BY_ID(postId as number),
    )
    const retrievedPost = await apiTestHelper.getResponseBody<Post>(getResponse)

    // Validate retrieved values using helper
    apiTestHelper.validateExpectedValues(retrievedPost as unknown as Record<string, unknown>, {
      title: updatedData.title,
      content: updatedData.content,
    })
    logger.info('✓ Update verified by GET request')

    // Cleanup: Delete the post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId as number))
  })

  test('should delete a post', async ({ authenticatedApiRequest, apiTestHelper }) => {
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
    const postId = createdPost.id

    logger.step('Step 2: Delete post via DELETE /posts/:id')

    const deleteResponse = await authenticatedApiRequest.delete(
      API_ENDPOINTS.POST_BY_ID(postId as number),
    )

    // Validate delete response status
    apiTestHelper.validateStatusOneOf(deleteResponse, [STATUS_CODE.OK, STATUS_CODE.NO_CONTENT])
    logger.info(`✓ Post deleted with ID: ${postId}`)

    logger.step('Step 3: Verify post is deleted by trying to retrieve it')

    const getResponse = await authenticatedApiRequest.get(
      API_ENDPOINTS.POST_BY_ID(postId as number),
    )

    // Validate 404 response
    apiTestHelper.validateStatus(getResponse, STATUS_CODE.NOT_FOUND)
    logger.info('✓ Post deletion verified successfully')
  })

  test('should search posts by query', async ({ authenticatedApiRequest, apiTestHelper }) => {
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

    const createdPostIds: number[] = []
    for (const post of searchablePosts) {
      const response = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, { data: post })
      const createdPost = await apiTestHelper.getResponseBody<Post>(response)
      createdPostIds.push(createdPost.id!)
    }

    logger.step('Step 2: Search posts via GET /posts with query parameter')

    const searchResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        search: uniqueKeyword,
      },
    })

    // Validate paginated response with minimum length
    const { data: searchResults } = await apiTestHelper.validatePaginationResponse<Post>(
      searchResponse,
      2,
    )

    // Verify search results contain our created posts
    const resultTitles = searchResults.map((post) => post.title)
    expect(resultTitles).toContain(`${uniqueKeyword} Post 1`)
    expect(resultTitles).toContain(`${uniqueKeyword} Post 2`)

    logger.info(`✓ Search returned ${searchResults.length} results`)

    // Cleanup: Delete created posts
    for (const postId of createdPostIds) {
      await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId))
    }
  })

  test('should filter posts by category and status', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    const payload: Post = {
      title: `Health Post ${Date.now()}`,
      content: 'Health content',
      author: 'Health Author',
      category: 'Health' as PostCategory,
      status: 'Published' as PostStatus,
    }

    logger.step('Step 1: Create post')
    const createResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: payload,
    })
    const createdPost = await apiTestHelper.getResponseBody<Post>(createResponse)
    const postId = createdPost.id!

    logger.step('Step 2: Filter posts by category and status via GET /posts')

    const filterResponse = await authenticatedApiRequest.get(API_ENDPOINTS.POSTS, {
      params: {
        category: payload.category,
        status: payload.status,
        sort_by: 'id',
        sort_direction: 'desc',
      },
    })

    // Validate paginated response
    const { data: filteredResults } = await apiTestHelper.validatePaginationResponse<Post>(
      filterResponse,
      undefined,
    )

    // Verify created post appears in filtered results
    const foundPost = filteredResults.find((post) => post.id === postId)
    expect(foundPost).toBeDefined()
    expect(foundPost?.category).toEqual(payload.category)
    expect(foundPost?.status).toEqual(payload.status)
    expect(foundPost?.title).toEqual(payload.title)

    logger.info(
      `✓ Filter returned ${filteredResults.length} results for category: ${payload.category} and status: ${payload.status}`,
    )
    // Cleanup: Delete created post
    await authenticatedApiRequest.delete(API_ENDPOINTS.POST_BY_ID(postId))
  })

  test('should handle error when retrieving non-existent post', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Attempt to retrieve non-existent post')

    const nonExistentId = '999999999999999999999999999999999999'
    const response = await authenticatedApiRequest.get(API_ENDPOINTS.POST_BY_ID(nonExistentId))
    const responseBody = await apiTestHelper.getResponseBody<Post>(response)
    console.log(responseBody)

    // Validate 404 error response
    await apiTestHelper.validateErrorResponse(response, STATUS_CODE.NOT_FOUND, [])
    logger.info('✓ Correctly received 404 for non-existent post')
  })
})

test.describe('Post API - Validation Tests', () => {
  test('should validate required fields when creating post with empty payload', async ({
    authenticatedApiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Test with empty payload')

    const emptyPayloadResponse = await authenticatedApiRequest.post(API_ENDPOINTS.POSTS, {
      data: {},
    })

    // Validate empty payload returns 400 with all required field errors
    const expectedErrors = {
      title: ['The title field is required.'],
      content: ['The content field is required.'],
      author: ['The author field is required.'],
      category: ['The category field is required.'],
      status: ['The status field is required.'],
    }
    await apiTestHelper.validateValidationErrorResponse(
      emptyPayloadResponse,
      ['title', 'content', 'author', 'category', 'status'],
      STATUS_CODE.BAD_REQUEST,
      'The given data was invalid.',
      expectedErrors,
    )

    logger.info('✓ Empty payload validation passed')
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

    apiTestHelper.validateStatusOneOf(response, [STATUS_CODE.BAD_REQUEST])
    logger.info('✓ Invalid status validation passed')
  })
})
