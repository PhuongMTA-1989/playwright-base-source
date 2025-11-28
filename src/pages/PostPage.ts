/**
 * Post Page Object
 * Handles post management page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'
import { logger } from '../utils/Logger'
import { interceptAndLogApiResponse } from '../utils/ApiInterceptor'
import { PostCategory, PostStatus } from '../data/post'

export class PostPage extends BasePage {
  // Page elements
  private readonly newPostButton: Locator
  private readonly searchInput: Locator
  private readonly categoryFilter: Locator
  private readonly statusFilter: Locator
  private readonly postsTable: Locator

  // Dialog elements
  private readonly createPostDialog: Locator
  private readonly dialogTitleInput: Locator
  private readonly dialogContentInput: Locator
  private readonly dialogAuthorInput: Locator
  private readonly dialogCategorySelect: Locator
  private readonly dialogStatusSelect: Locator
  private readonly createButton: Locator
  private readonly cancelButton: Locator
  private readonly closeDialogButton: Locator

  // Notification elements
  private readonly notificationRegion: Locator

  constructor(page: Page) {
    super(page)

    // Initialize page elements
    this.newPostButton = this.page.getByRole('button', { name: 'New Post' })
    this.searchInput = this.page.getByPlaceholder('Search posts...')
    this.categoryFilter = this.page
      .getByRole('combobox')
      .filter({ hasText: /Category|All Categories/ })
      .first()
    this.statusFilter = this.page
      .getByRole('combobox')
      .filter({ hasText: /Status|All Status/ })
      .first()
    this.postsTable = this.page.getByRole('table')

    // Initialize dialog elements
    this.createPostDialog = this.page.getByRole('dialog', { name: 'Create New Post' })
    this.dialogTitleInput = this.page.getByPlaceholder('Enter post title')
    this.dialogContentInput = this.page.getByPlaceholder('Enter post content')
    this.dialogAuthorInput = this.page.getByPlaceholder('Enter author name')
    this.dialogCategorySelect = this.page.getByRole('combobox', { name: 'Category' })
    this.dialogStatusSelect = this.page.getByRole('combobox', { name: 'Status' })
    this.createButton = this.page.getByRole('button', { name: 'Create', exact: true })
    this.cancelButton = this.page.getByRole('button', { name: 'Cancel' })
    this.closeDialogButton = this.page.getByRole('button', { name: 'Close' })

    // Initialize notification element
    this.notificationRegion = this.page.getByRole('region', { name: 'Notifications' })
  }

  /**
   * Navigate to posts page
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.POSTS)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for posts page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.newPostButton)
    await this.waitForVisible(this.postsTable)
  }

  /**
   * Click on New Post button to open create dialog
   */
  async clickNewPost(): Promise<void> {
    logger.step('Clicking New Post button')
    await this.elementActions.click(this.newPostButton)
    await this.waitForVisible(this.createPostDialog)
    logger.step('Create post dialog opened')
  }

  /**
   * Fill post form fields
   */
  async fillPostForm(params: {
    title: string
    content: string
    author: string
    category: PostCategory
    status?: PostStatus
  }): Promise<void> {
    const { title, content, author, category, status } = params

    logger.step(`Filling post form with title: ${title}`)

    // Fill text fields
    await this.elementActions.fill(this.dialogTitleInput, title)
    await this.elementActions.fill(this.dialogContentInput, content)
    await this.elementActions.fill(this.dialogAuthorInput, author)

    // Select category
    logger.step(`Selecting category: ${category}`)
    await this.elementActions.click(this.dialogCategorySelect)
    await this.page.waitForTimeout(300)
    await this.page.getByRole('option', { name: category }).click()

    // Select status if provided
    if (status) {
      logger.step(`Selecting status: ${status}`)
      await this.elementActions.click(this.dialogStatusSelect)
      await this.page.waitForTimeout(300)
      await this.page.getByRole('option', { name: status }).click()
    }

    logger.step('Post form filled successfully')
  }

  /**
   * Submit the create post form
   * Intercepts and logs API request/response for debugging
   */
  async submitPost(): Promise<void> {
    logger.step('Submitting post form')
    await interceptAndLogApiResponse(
      this.page,
      () => this.elementActions.click(this.createButton),
      'create',
      {
        urlPatterns: ['/posts', '/post'],
        methods: ['POST', 'PUT', 'PATCH'],
      },
    )
  }

  /**
   * Create a new post (complete flow)
   */
  async createPost(params: {
    title: string
    content: string
    author: string
    category: PostCategory
    status?: PostStatus
  }): Promise<void> {
    await this.clickNewPost()
    await this.fillPostForm(params)
    await this.submitPost()
  }

  /**
   * Check if create dialog is visible
   */
  async isCreateDialogVisible(): Promise<boolean> {
    return await this.createPostDialog.isVisible()
  }

  /**
   * Check if create dialog is closed
   */
  async isCreateDialogClosed(): Promise<boolean> {
    return !(await this.createPostDialog.isVisible())
  }

  /**
   * Wait for dialog to close
   */
  async waitForDialogToClose(): Promise<void> {
    await this.page.waitForTimeout(500)
    await this.createPostDialog.waitFor({ state: 'hidden' })
  }

  /**
   * Check if detail/view dialog is visible
   * Detail dialog uses the post title as the heading
   */
  async isDetailDialogVisible(): Promise<boolean> {
    try {
      const detailDialog = this.page.getByRole('dialog').first()
      return await detailDialog.isVisible()
    } catch {
      return false
    }
  }

  /**
   * Wait for detail dialog to close
   */
  async waitForDetailDialogToClose(): Promise<void> {
    await this.page.waitForTimeout(500)
    const detailDialog = this.page.getByRole('dialog').first()
    await detailDialog.waitFor({ state: 'hidden' })
  }

  /**
   * Search for posts
   */
  async searchPosts(searchTerm: string): Promise<void> {
    logger.step(`Searching for posts: ${searchTerm}`)
    await this.elementActions.fill(this.searchInput, searchTerm)
  }

  /**
   * Check if a post with given title exists in the table
   */
  async isPostInTable(title: string): Promise<boolean> {
    try {
      const postCell = this.page.getByRole('cell', { name: title, exact: true })
      return await postCell.isVisible()
    } catch {
      return false
    }
  }

  /**
   * Get notification text
   */
  async getNotificationText(): Promise<string> {
    try {
      await this.notificationRegion.waitFor({ state: 'visible', timeout: 5000 })
      return (await this.notificationRegion.textContent()) || ''
    } catch {
      return ''
    }
  }

  /**
   * Cancel post creation
   */
  async cancelPostCreation(): Promise<void> {
    logger.step('Cancelling post creation')
    await this.elementActions.click(this.cancelButton)
  }

  /**
   * Close dialog using X button
   */
  async closeDialog(): Promise<void> {
    logger.step('Closing dialog')
    await this.elementActions.click(this.closeDialogButton)
  }

  /**
   * Get post row by title
   */
  private getPostRow(title: string): Locator {
    return this.page.getByRole('row').filter({ hasText: title })
  }

  /**
   * Click view button for a specific post
   */
  async viewPost(title: string): Promise<void> {
    logger.step(`Viewing post: ${title}`)
    const row = this.getPostRow(title)

    // Open the dropdown menu (three dots button)
    await row.getByRole('button', { name: 'Open menu' }).click()
    await this.page.waitForTimeout(300)

    // Click the View option in the dropdown
    await this.page.getByRole('menuitem', { name: 'View' }).click()
  }

  /**
   * Click edit button for a specific post
   */
  async clickEditPost(title: string): Promise<void> {
    logger.step(`Clicking edit for post: ${title}`)
    const row = this.getPostRow(title)

    // Open the dropdown menu (three dots button)
    await row.getByRole('button', { name: 'Open menu' }).click()
    await this.page.waitForTimeout(300)

    // Click the Edit option in the dropdown
    await this.page.getByRole('menuitem', { name: 'Edit' }).click()
    await this.page.waitForTimeout(500)
  }

  /**
   * Click delete button for a specific post
   */
  async clickDeletePost(title: string): Promise<void> {
    logger.step(`Clicking delete for post: ${title}`)
    const row = this.getPostRow(title)

    // Open the dropdown menu (three dots button)
    await row.getByRole('button', { name: 'Open menu' }).click()
    await this.page.waitForTimeout(300)

    // Click the Delete option in the dropdown
    await this.page.getByRole('menuitem', { name: 'Delete' }).click()
    await this.page.waitForTimeout(300)
  }

  /**
   * Confirm delete in confirmation dialog
   */
  async confirmDelete(): Promise<void> {
    logger.step('Confirming delete action')
    const deleteButton = this.page.getByRole('button', { name: 'Delete', exact: true })
    const deleteDialog = this.page.getByRole('alertdialog')

    // Click delete and wait for dialog to close
    await deleteButton.click()

    // Wait for the dialog to close (indicating deletion is complete)
    await deleteDialog.waitFor({ state: 'hidden', timeout: 10000 })

    // Wait for any loading states to clear
    await this.page.waitForLoadState('networkidle')

    logger.step('Delete action completed')
  }

  /**
   * Cancel delete in confirmation dialog
   */
  async cancelDelete(): Promise<void> {
    logger.step('Cancelling delete action')
    await this.page.getByRole('button', { name: 'Cancel' }).click()
  }

  /**
   * Delete post (complete flow)
   */
  async deletePost(title: string): Promise<void> {
    await this.clickDeletePost(title)
    await this.confirmDelete()

    // Wait for success notification
    await this.page.waitForTimeout(500)
  }

  /**
   * Edit post (complete flow)
   */
  async editPost(
    currentTitle: string,
    updates: {
      title?: string
      content?: string
      author?: string
      category?: PostCategory
      status?: PostStatus
    },
  ): Promise<void> {
    await this.clickEditPost(currentTitle)

    // Update only provided fields
    if (updates.title) {
      await this.elementActions.fill(this.dialogTitleInput, updates.title)
    }
    if (updates.content) {
      await this.elementActions.fill(this.dialogContentInput, updates.content)
    }
    if (updates.author) {
      await this.elementActions.fill(this.dialogAuthorInput, updates.author)
    }
    if (updates.category) {
      await this.elementActions.click(this.dialogCategorySelect)
      await this.page.waitForTimeout(300)
      await this.page.getByRole('option', { name: updates.category }).click()
    }
    if (updates.status) {
      await this.elementActions.click(this.dialogStatusSelect)
      await this.page.waitForTimeout(300)
      await this.page.getByRole('option', { name: updates.status }).click()
    }

    // Submit update with API interception
    await interceptAndLogApiResponse(
      this.page,
      () => this.page.getByRole('button', { name: 'Update' }).click(),
      'update',
      {
        urlPatterns: ['/posts', '/post'],
        methods: ['POST', 'PUT', 'PATCH'],
      },
    )
  }

  /**
   * Filter posts by category
   */
  async filterByCategory(category: PostCategory): Promise<void> {
    logger.step(`Filtering by category: ${category}`)
    // Click on category select trigger
    await this.page
      .locator('[aria-label="Category"]')
      .or(this.page.getByRole('combobox').first())
      .click()
    await this.page.waitForTimeout(300)
    // Select the category option
    await this.page.getByRole('option', { name: category, exact: true }).click()
    await this.page.waitForTimeout(500)
  }

  /**
   * Filter posts by status
   */
  async filterByStatus(status: PostStatus): Promise<void> {
    logger.step(`Filtering by status: ${status}`)
    // Click on status select trigger (second combobox)
    await this.page
      .locator('[aria-label="Status"]')
      .or(this.page.getByRole('combobox').last())
      .click()
    await this.page.waitForTimeout(300)
    // Select the status option
    await this.page.getByRole('option', { name: status, exact: true }).click()
    await this.page.waitForTimeout(500)
  }

  /**
   * Clear all filters
   */
  async clearFilters(): Promise<void> {
    logger.step('Clearing all filters')
    // Clear search input
    await this.searchInput.clear()

    // Reset category filter to "All Categories"
    await this.page
      .locator('[aria-label="Category"]')
      .or(this.page.getByRole('combobox').first())
      .click()
    await this.page.waitForTimeout(300)
    await this.page.getByRole('option', { name: 'All Categories' }).click()
    await this.page.waitForTimeout(300)

    // Reset status filter to "All Status"
    await this.page
      .locator('[aria-label="Status"]')
      .or(this.page.getByRole('combobox').last())
      .click()
    await this.page.waitForTimeout(300)
    await this.page.getByRole('option', { name: 'All Status' }).click()
    await this.page.waitForTimeout(500)
  } /**
   * Get total posts count from pagination info
   */
  async getTotalPostsCount(): Promise<number> {
    const paginationText = await this.page
      .locator('text=/Showing .* of (\\d+) posts/')
      .textContent()
    const match = paginationText?.match(/of (\d+) posts/)
    return match ? parseInt(match[1], 10) : 0
  }

  /**
   * Get all post titles from current page
   */
  async getPostTitlesOnPage(): Promise<string[]> {
    const titleCells = this.postsTable.locator('tbody tr td:nth-child(2)')
    const count = await titleCells.count()
    const titles: string[] = []

    for (let i = 0; i < count; i++) {
      const text = await titleCells.nth(i).textContent()
      if (text) titles.push(text.trim())
    }

    return titles
  }

  /**
   * Click on a specific page number
   */
  async goToPage(pageNumber: number): Promise<void> {
    logger.step(`Navigating to page ${pageNumber}`)
    // Find pagination link by text content
    const pageLink = this.page
      .locator(`nav[aria-label="pagination"] a`)
      .filter({ hasText: new RegExp(`^${pageNumber}$`) })
    await pageLink.click()
    await this.page.waitForTimeout(1000)
  }

  /**
   * Click next page button
   */
  async goToNextPage(): Promise<void> {
    logger.step('Navigating to next page')
    // Find Next button by aria-label or text
    const nextButton = this.page.locator(
      'nav[aria-label="pagination"] a[aria-label="Go to next page"]',
    )
    await nextButton.click()
    await this.page.waitForTimeout(1000)
  }

  /**
   * Click previous page button
   */
  async goToPreviousPage(): Promise<void> {
    logger.step('Navigating to previous page')
    // Find Previous button by aria-label
    const prevButton = this.page.locator(
      'nav[aria-label="pagination"] a[aria-label="Go to previous page"]',
    )
    await prevButton.click()
    await this.page.waitForTimeout(1000)
  }

  /**
   * Sort posts by a specific column
   */
  async sortBy(
    column: 'ID' | 'Title' | 'Author' | 'Category' | 'Status' | 'Updated',
  ): Promise<void> {
    logger.step(`Sorting by ${column}`)
    await this.page.getByRole('button', { name: column }).click()
    await this.page.waitForTimeout(500)
  }

  /**
   * Select/deselect all posts
   */
  async toggleSelectAll(): Promise<void> {
    logger.step('Toggling select all posts')
    const selectAllCheckbox = this.page.getByRole('checkbox', { name: 'Select all' })
    await selectAllCheckbox.click()
  }

  /**
   * Select a specific post by title
   */
  async selectPost(title: string): Promise<void> {
    logger.step(`Selecting post: ${title}`)
    const row = this.getPostRow(title)
    await row.getByRole('checkbox').click()
  }

  /**
   * Click bulk delete button
   */
  async clickBulkDelete(): Promise<void> {
    logger.step('Clicking bulk delete button')
    await this.page.getByRole('button', { name: /Delete \(\d+\)/ }).click()
  }

  /**
   * Check if delete confirmation dialog is visible
   */
  async isDeleteDialogVisible(): Promise<boolean> {
    const dialog = this.page.getByRole('alertdialog')
    return await dialog.isVisible()
  }

  /**
   * Wait for success notification
   */
  async waitForSuccessNotification(expectedText?: string): Promise<boolean> {
    try {
      await this.notificationRegion.waitFor({ state: 'visible', timeout: 5000 })
      if (expectedText) {
        const text = await this.notificationRegion.textContent()
        return text?.includes(expectedText) ?? false
      }
      return true
    } catch {
      return false
    }
  }
}
