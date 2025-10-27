/**
 * Storage Helper
 * Manages test data storage and retrieval
 */

import * as fs from 'fs'
import * as path from 'path'
import { UserCredentials, TestResult } from '../types'

export class StorageHelper {
  private static storageDir = path.join(process.cwd(), 'test-results', 'data')

  /**
   * Ensure storage directory exists
   */
  private static ensureStorageDir(): void {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true })
    }
  }

  /**
   * Save user credentials to file
   * @param testName - Test name
   * @param credentials - User credentials
   */
  static saveUserCredentials(testName: string, credentials: UserCredentials): string {
    this.ensureStorageDir()

    const fileName = `credentials_${testName}_${Date.now()}.json`
    const filePath = path.join(this.storageDir, fileName)

    const data = {
      testName,
      generatedAt: new Date().toISOString(),
      credentials,
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    return filePath
  }

  /**
   * Save test result to file
   * @param testResult - Test result data
   */
  static saveTestResult(testResult: TestResult): string {
    this.ensureStorageDir()

    const fileName = `result_${testResult.testName}_${Date.now()}.json`
    const filePath = path.join(this.storageDir, fileName)

    fs.writeFileSync(filePath, JSON.stringify(testResult, null, 2))
    return filePath
  }

  /**
   * Read all user credentials
   */
  static readAllUserCredentials(): any[] {
    this.ensureStorageDir()

    const files = fs.readdirSync(this.storageDir).filter((f) => f.startsWith('credentials_'))

    return files.map((file) => {
      const content = fs.readFileSync(path.join(this.storageDir, file), 'utf-8')
      return JSON.parse(content)
    })
  }

  /**
   * Read all test results
   */
  static readAllTestResults(): TestResult[] {
    this.ensureStorageDir()

    const files = fs.readdirSync(this.storageDir).filter((f) => f.startsWith('result_'))

    return files.map((file) => {
      const content = fs.readFileSync(path.join(this.storageDir, file), 'utf-8')
      return JSON.parse(content)
    })
  }

  /**
   * Clean up old files
   * @param daysToKeep - Number of days to keep files
   */
  static cleanupOldFiles(daysToKeep: number = 7): void {
    this.ensureStorageDir()

    const now = Date.now()
    const maxAge = daysToKeep * 24 * 60 * 60 * 1000

    const files = fs.readdirSync(this.storageDir)

    files.forEach((file) => {
      const filePath = path.join(this.storageDir, file)
      const stats = fs.statSync(filePath)

      if (now - stats.mtimeMs > maxAge) {
        fs.unlinkSync(filePath)
      }
    })
  }

  /**
   * Get latest credentials for test
   * @param testName - Test name
   */
  static getLatestCredentials(testName: string): UserCredentials | null {
    const allCredentials = this.readAllUserCredentials()
    const filtered = allCredentials.filter((c) => c.testName === testName)

    if (filtered.length === 0) return null

    // Sort by timestamp and return latest
    filtered.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime())

    return filtered[0].credentials
  }

  /**
   * Save object to JSON file
   * @param fileName - File name
   * @param data - Data to save
   */
  static saveJson(fileName: string, data: any): string {
    this.ensureStorageDir()

    const filePath = path.join(this.storageDir, fileName)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))

    return filePath
  }

  /**
   * Read JSON file
   * @param fileName - File name
   */
  static readJson(fileName: string): any {
    const filePath = path.join(this.storageDir, fileName)

    if (!fs.existsSync(filePath)) {
      return null
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(content)
  }
}
