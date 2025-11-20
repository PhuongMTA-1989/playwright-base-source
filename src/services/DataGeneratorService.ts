/**
 * Data Generator Service
 * Generates test data dynamically
 * Following Single Responsibility Principle
 */

import { UserCredentials, TestData, Address } from '../types'
import { TEST_DATA_DEFAULTS } from '../config/constants'

export class DataGeneratorService {
  /**
   * Generate unique user credentials
   * @param prefix - Optional prefix for username/email
   */
  static generateUserCredentials(
    prefix: string = 'user',
    domain: string = 'example.com',
  ): UserCredentials {
    const timestamp = Date.now()
    const randomSuffix = Math.floor(Math.random() * 10000)
    const uniqueId = `${timestamp}_${randomSuffix}`

    return {
      name: `${prefix}_${uniqueId}`,
      email: `${prefix}_${uniqueId}@${domain}`,
      password: TEST_DATA_DEFAULTS.PASSWORD,
      confirmPassword: TEST_DATA_DEFAULTS.PASSWORD,
    }
  }

  /**
   * Generate user credentials with custom email domain
   * @param domain - Email domain
   * @param prefix - Optional prefix
   */
  static generateUserWithDomain(domain: string, prefix: string = 'user'): UserCredentials {
    const timestamp = Date.now()
    const randomSuffix = Math.floor(Math.random() * 10000)
    const uniqueId = `${timestamp}_${randomSuffix}`

    return {
      name: `${prefix}_${uniqueId}`,
      email: `${prefix}_${uniqueId}@${domain}`,
      password: TEST_DATA_DEFAULTS.PASSWORD,
      confirmPassword: TEST_DATA_DEFAULTS.PASSWORD,
    }
  }

  /**
   * Generate random password
   * @param length - Password length
   * @param includeSpecialChars - Include special characters
   */
  static generatePassword(length: number = 12, includeSpecialChars: boolean = true): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz'
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const numbers = '0123456789'
    const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?'

    let charset = lowercase + uppercase + numbers
    if (includeSpecialChars) {
      charset += specialChars
    }

    let password = ''
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length))
    }

    return password
  }

  /**
   * Generate test address
   */
  static generateAddress(): Address {
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Da Nang']
    const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'VN']
    const randomIndex = Math.floor(Math.random() * cities.length)

    return {
      addressLine1: `${Math.floor(Math.random() * 9999)} Test Street`,
      addressLine2: `Apt ${Math.floor(Math.random() * 999)}`,
      city: cities[randomIndex],
      state: states[randomIndex],
      postalCode: String(Math.floor(Math.random() * 90000) + 10000),
      country: 'US',
    }
  }

  /**
   * Generate phone number
   * @param format - Phone format (US, VN, etc.)
   */
  static generatePhoneNumber(format: 'US' | 'VN' = 'US'): string {
    if (format === 'US') {
      const areaCode = Math.floor(Math.random() * 900) + 100
      const prefix = Math.floor(Math.random() * 900) + 100
      const lineNumber = Math.floor(Math.random() * 9000) + 1000
      return `${areaCode}-${prefix}-${lineNumber}`
    } else if (format === 'VN') {
      const prefix = '090'
      const number = Math.floor(Math.random() * 9000000) + 1000000
      return `${prefix}${number}`
    }
    return ''
  }

  /**
   * Generate complete test data
   * @param userCredentials - Optional user credentials
   */
  static generateTestData(userCredentials?: UserCredentials): TestData {
    const credentials = userCredentials || this.generateUserCredentials()
    const address = this.generateAddress()

    return {
      userCredentials: credentials,
      password: credentials.password,
      fullName: `${this.generateRandomName()} ${this.generateRandomName()}`,
      phone: this.generatePhoneNumber('US'),
      address,
      baseUrl: process.env.BASE_URL || 'https://dummy-demo-njndex.web.app',
    }
  }

  /**
   * Generate random name
   */
  private static generateRandomName(): string {
    const names = [
      'John',
      'Jane',
      'Mike',
      'Sarah',
      'David',
      'Emma',
      'James',
      'Olivia',
      'William',
      'Sophia',
    ]
    return names[Math.floor(Math.random() * names.length)]
  }

  /**
   * Generate random number within range
   * @param min - Minimum value
   * @param max - Maximum value
   */
  static generateRandomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  /**
   * Generate random string
   * @param length - String length
   */
  static generateRandomString(length: number): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length))
    }
    return result
  }

  /**
   * Generate invalid email (for negative testing)
   */
  static generateInvalidEmail(): string {
    const invalidFormats = [
      'invalid-email',
      'invalid@',
      '@example.com',
      'invalid@example',
      'invalid email@example.com',
      'invalid..email@example.com',
    ]
    return invalidFormats[Math.floor(Math.random() * invalidFormats.length)]
  }

  /**
   * Generate weak password (for negative testing)
   */
  static generateWeakPassword(): string {
    const weakPasswords = ['123', 'pass', 'abc', '111111', 'password']
    return weakPasswords[Math.floor(Math.random() * weakPasswords.length)]
  }

  /**
   * Generate normal text up to exact length
   * @param {string} base - base string to repeat (default "Test")
   * @param {number} length
   * @returns {string}
   */
  static generateText(base = 'Test', length = 256) {
    return this.repeatToLength(base, length)
  }

  /**
   * Repeat string until reaching exact length
   * @param {string} str - base string to repeat
   * @param {number} length - required total length
   * @returns {string}
   */
  static repeatToLength(str: string, length: number) {
    return str.repeat(Math.ceil(length / str.length)).slice(0, length)
  }

  /**
   * Generate random email
   */
  static generateEmail(prefix: string = 'test'): string {
    const timestamp = Date.now()
    const randomSuffix = Math.floor(Math.random() * 10000)
    return `${prefix}_${timestamp}_${randomSuffix}@example.com`
  }

  /**
   * Generate email with specific length.
   * Email format: {localPart}@example.com
   * Local part is dynamically generated to match total length.
   *
   * @param {string} base - base text for local part
   * @param {number} length - total email length required
   * @returns {string}
   */
  static generateEmailWithLength(base = 'test', length = 256) {
    const domain = '@example.com'
    const domainLength = domain.length

    const localPartLength = length - domainLength

    const localPart = this.repeatToLength(base, localPartLength)

    return `${localPart}${domain}`
  }
}
