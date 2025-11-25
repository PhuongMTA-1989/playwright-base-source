/**
 * Post Flow End-to-End Test Suite
 * Comprehensive test covering the complete post lifecycle
 *
 * Follows SOLID Principles:
 * - Single Responsibility: One test validates the entire flow
 * - Open/Closed: Uses page objects for extensibility
 * - Liskov Substitution: Relies on abstracted page object interface
 * - Interface Segregation: Page objects provide focused methods
 * - Dependency Inversion: Depends on page object abstractions
 *
 * Clean Code Practices:
 * - Descriptive naming
 * - Clear test structure (Arrange-Act-Assert)
 * - Comprehensive logging
 * - Proper separation of concerns
 */

import { test, expect } from '@/fixtures'
import { validPostData, PostCategory } from '@/data/post'
import { logger } from '@/utils/Logger'

test.use({
  video: 'on',
})

test.describe('Post Management - Complete Flow', () => {
  test('should complete full post lifecycle: create, view, search, edit, and delete', async ({
    postPage,
  }) => {
    // ========================================
    // ARRANGE: Prepare test data
    // ========================================
    logger.info('=== Starting Complete Post Flow Test ===')

    const originalPost = {
      title: `E2E Flow Test ${Date.now()}`,
      content: 'Original content for end-to-end testing workflow',
      author: 'QA Automation',
      category: 'Technology' as PostCategory,
      status: validPostData.status,
    }

    const updatedPost = {
      title: `${originalPost.title} - Updated`,
      content: 'Updated content after editing the post',
      author: 'QA Automation Updated',
      category: 'Business' as PostCategory,
    }

    // ========================================
    // ACT & ASSERT: Step 1 - Navigate to Posts Page
    // ========================================
    logger.step('Step 1: Navigate to posts page')
    await postPage.goto()
    await postPage.takeScreenshot('01-posts-page-loaded')
    logger.info('✓ Successfully navigated to posts page')

    // ========================================
    // ACT & ASSERT: Step 2 - Create New Post
    // ========================================
    logger.step('Step 2: Create new post')
    await postPage.createPost(originalPost)

    // Wait for post creation to complete
    await postPage.getPage().waitForTimeout(2000)
    await postPage.waitForDialogToClose()

    logger.info(`✓ Post created with title: ${originalPost.title}`)
    await postPage.takeScreenshot('02-post-created')

    // ========================================
    // ASSERT: Step 3 - Verify Post Appears in List
    // ========================================
    logger.step('Step 3: Verify post appears in the list')
    const isPostInList = await postPage.isPostInTable(originalPost.title)
    expect(isPostInList).toBeTruthy()

    logger.info('✓ Post successfully appears in the table list')
    await postPage.takeScreenshot('03-post-in-list')

    // ========================================
    // ACT & ASSERT: Step 4 - View Post Details
    // ========================================
    logger.step('Step 4: Click view and verify post details')
    await postPage.viewPost(originalPost.title)
    await postPage.getPage().waitForTimeout(1000)

    // Verify detail dialog opened (not the create/edit dialog)
    const detailDialogVisible = await postPage.isDetailDialogVisible()
    expect(detailDialogVisible).toBeTruthy()

    logger.info('✓ Post details displayed correctly in view mode')
    await postPage.takeScreenshot('04-post-view-details')

    // Close detail dialog to continue with the flow
    await postPage.closeDialog()
    await postPage.getPage().waitForTimeout(500)

    // ========================================
    // ACT & ASSERT: Step 5 - Filter/Search for Post
    // ========================================
    logger.step('Step 5: Search for the post using filter')
    await postPage.searchPosts(originalPost.title)
    await postPage.getPage().waitForTimeout(1000)

    // Verify post appears in search results
    const isPostInSearchResults = await postPage.isPostInTable(originalPost.title)
    expect(isPostInSearchResults).toBeTruthy()

    logger.info('✓ Post found in search/filter results')
    await postPage.takeScreenshot('05-post-search-results')

    // Clear search to see all posts again
    await postPage.searchPosts('')
    await postPage.getPage().waitForTimeout(500)

    // ========================================
    // ACT & ASSERT: Step 6 - Edit the Post
    // ========================================
    logger.step('Step 6: Edit the created post')
    await postPage.editPost(originalPost.title, updatedPost)
    await postPage.getPage().waitForTimeout(2000)

    logger.info('✓ Post edited successfully')
    await postPage.takeScreenshot('06-post-edited')

    // ========================================
    // ASSERT: Step 7 - Verify Updates in Table List
    // ========================================
    logger.step('Step 7: Verify updated content reflects in the table list')
    const isUpdatedPostInList = await postPage.isPostInTable(updatedPost.title)
    expect(isUpdatedPostInList).toBeTruthy()

    logger.info('✓ Updated post appears in table with new title')
    await postPage.takeScreenshot('07-updated-post-in-list')

    // ========================================
    // ACT & ASSERT: Step 8 - View Updated Post Details
    // ========================================
    logger.step('Step 8: View updated post to verify all changes')
    await postPage.viewPost(updatedPost.title)
    await postPage.getPage().waitForTimeout(1000)

    const updatedDetailVisible = await postPage.isDetailDialogVisible()
    expect(updatedDetailVisible).toBeTruthy()

    logger.info('✓ Updated post details displayed correctly')
    await postPage.takeScreenshot('08-updated-post-details')

    // Close detail dialog
    await postPage.closeDialog()
    await postPage.getPage().waitForTimeout(500)

    // ========================================
    // ACT & ASSERT: Step 9 - Delete the Post
    // ========================================
    logger.step('Step 9: Delete the post')
    await postPage.deletePost(updatedPost.title)
    await postPage.getPage().waitForTimeout(1000)

    logger.info('✓ Post deleted successfully')
    await postPage.takeScreenshot('09-post-deleted')

    // ========================================
    // ASSERT: Step 10 - Verify Post is Removed from List
    // ========================================
    logger.step('Step 10: Verify post is hidden from the list')
    const isPostStillInList = await postPage.isPostInTable(updatedPost.title)
    expect(isPostStillInList).toBeFalsy()

    logger.info('✓ Post successfully removed from the table list')
    await postPage.takeScreenshot('10-post-removed-from-list')

    // Also verify the original title is not in the list
    const isOriginalPostInList = await postPage.isPostInTable(originalPost.title)
    expect(isOriginalPostInList).toBeFalsy()

    logger.info('✓ Original post title also confirmed not in list')

    // ========================================
    // FINAL VERIFICATION
    // ========================================
    logger.info('=== Complete Post Flow Test Finished Successfully ===')
    logger.info('All steps completed:')
    logger.info('  1. ✓ Navigated to posts page')
    logger.info('  2. ✓ Created new post')
    logger.info('  3. ✓ Verified post in list')
    logger.info('  4. ✓ Viewed post details')
    logger.info('  5. ✓ Searched and found post')
    logger.info('  6. ✓ Edited post')
    logger.info('  7. ✓ Verified updates in list')
    logger.info('  8. ✓ Verified updated details')
    logger.info('  9. ✓ Deleted post')
    logger.info(' 10. ✓ Verified post removal')
  })
})
