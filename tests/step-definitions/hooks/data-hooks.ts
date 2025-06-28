import { After, Before } from '@cucumber/cucumber'
import { DataHelper, TestData } from '@/utils/data-helper'

let testData: TestData
let userData: any

// Data initialization hook
Before({ tags: '@order-flow' }, async function () {
  try {
    // Initialize test data
    testData = DataHelper.createTestData()
    userData = testData.userCredentials

    // Save user credentials at the start of the test
    const credentialsPath = DataHelper.saveUserCredentials(
      "main-flow-order",
      userData
    )
    console.log(`User credentials saved to: ${credentialsPath}`)
  } catch (error) {
    console.error('Failed to initialize test data:', error)
    throw error
  }
})

// Data cleanup hook
After({ tags: '@order-flow' }, async function (scenario) {
  try {
    // Save test result data
    const resultPath = DataHelper.saveTestData(
      "main-flow-order",
      testData,
      scenario.result?.status === 'PASSED' ? 'passed' : 'failed'
    )
    console.log(`Test result saved to: ${resultPath}`)
  } catch (error) {
    console.error('Failed to save test data:', error)
  }
})

// Export data getters
export const getTestData = () => testData
export const getUserData = () => userData 