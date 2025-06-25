import { FileHelper, TestResultData } from './file-helper';

export interface UserCredentials {
  username: string;
  email: string;
  password: string;
}

export interface TestData {
  userCredentials: UserCredentials;
  password: string;
  fullName: string;
  phone: string;
  city: string;
  state: string;
  postalCode: string;
  addressLine1: string;
  productName: string;
  baseUrl: string;
  expectedItemsAvailable: string;
  productId: number;
}

export class DataHelper {
  /**
   * Generates dynamic user data with timestamp and random suffix
   */
  static generateDynamicUser(): UserCredentials {
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000);
    const username = `user_${timestamp}_${randomSuffix}`;
    const email = `user_${timestamp}_${randomSuffix}@example.com`;
    
    return {
      username,
      email,
      password: 'secret' // Default password for testing
    };
  }

  /**
   * Creates test data with dynamic user credentials
   */
  static createTestData(): TestData {
    return {
      userCredentials: this.generateDynamicUser(),
      password: 'secret',
      fullName: 'Nguyen Duc Xinh',
      phone: '0905111222',
      city: 'Da nang',
      state: 'Danang',
      postalCode: '55555',
      addressLine1: 'Hoa Chau',
      productName: 'Beginner\'s Science Kit',
      baseUrl: 'https://dummy-demo-njndex.web.app/',
      // baseUrl: 'http://localhost:3000/',
      expectedItemsAvailable: '142 items available',
      productId: 1
    };
  }

  /**
   * Saves test data and returns the file path
   */
  static saveTestData(testName: string, testData: TestData, testStatus: 'passed' | 'failed' | 'skipped' = 'passed'): string {
    const resultData: TestResultData = {
      testName,
      timestamp: new Date().toISOString(),
      userCredentials: testData.userCredentials,
      testStatus,
      additionalData: {
        fullName: testData.fullName,
        phone: testData.phone,
        city: testData.city,
        state: testData.state,
        postalCode: testData.postalCode,
        addressLine1: testData.addressLine1,
        productName: testData.productName,
        baseUrl: testData.baseUrl
      }
    };

    return FileHelper.saveTestResult(resultData);
  }

  /**
   * Saves only user credentials
   */
  static saveUserCredentials(testName: string, credentials: UserCredentials): string {
    return FileHelper.saveUserCredentials(testName, credentials);
  }

  /**
   * Validates user credentials format
   */
  static validateCredentials(credentials: UserCredentials): boolean {
    return !!(
      credentials.username &&
      credentials.email &&
      credentials.password &&
      credentials.email.includes('@') &&
      credentials.username.length >= 3
    );
  }

  /**
   * Gets the latest test result for a specific test
   */
  static getLatestTestResult(testName: string): TestResultData | null {
    const allResults = FileHelper.readAllTestResults();
    return allResults.find(result => result.testName === testName) || null;
  }

  /**
   * Gets all test results for a specific test
   */
  static getTestResults(testName: string): TestResultData[] {
    const allResults = FileHelper.readAllTestResults();
    return allResults.filter(result => result.testName === testName);
  }

  /**
   * Gets the latest user credentials for a specific test
   */
  static getLatestUserCredentials(testName: string): UserCredentials | null {
    const allCredentials = FileHelper.readAllUserCredentials();
    const testCredentials = allCredentials.filter(cred => cred.testName === testName);
    return testCredentials.length > 0 ? testCredentials[0].credentials : null;
  }

  /**
   * Cleans up old test data files
   */
  static cleanupOldData(daysToKeep: number = 7): void {
    FileHelper.cleanupOldResults(daysToKeep);
  }

  /**
   * Exports test data to a summary report
   */
  static exportTestSummary(): string {
    const allResults = FileHelper.readAllTestResults();
    const allCredentials = FileHelper.readAllUserCredentials();
    
    const summary = {
      generatedAt: new Date().toISOString(),
      totalTestRuns: allResults.length,
      totalUserCredentials: allCredentials.length,
      testResults: allResults.map(result => ({
        testName: result.testName,
        timestamp: result.timestamp,
        status: result.testStatus,
        username: result.userCredentials.username,
        email: result.userCredentials.email
      })),
      recentCredentials: allCredentials.slice(0, 10).map(cred => ({
        testName: cred.testName,
        generatedAt: cred.generatedAt,
        username: cred.credentials.username,
        email: cred.credentials.email
      }))
    };

    const summaryPath = `test-results/summary_${Date.now()}.json`;
    const fs = require('fs');
    fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
    
    return summaryPath;
  }
}
