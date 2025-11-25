/**
 * Environment Configuration
 * Centralized configuration management for different environments
 */

import { config } from 'dotenv'

// Load environment variables from .env file
config()

export interface EnvironmentConfig {
  baseUrl: string
  apiUrl?: string
  timeout: {
    default: number
    navigation: number
    assertion: number
  }
  retries: number
  workers: number
  testUser: {
    name: string
    email: string
    password: string
  }
}

export class Environment {
  private static instance: Environment
  private config: EnvironmentConfig

  private constructor() {
    const env = process.env.TEST_ENV || 'staging'
    this.config = this.loadConfig(env)
  }

  static getInstance(): Environment {
    if (!Environment.instance) {
      Environment.instance = new Environment()
    }
    return Environment.instance
  }

  private loadConfig(env: string): EnvironmentConfig {
    const configs: Record<string, EnvironmentConfig> = {
      local: {
        baseUrl: process.env.BASE_URL || 'http://localhost:3000',
        apiUrl: process.env.API_URL || 'http://localhost:3000/api',
        timeout: {
          default: 30000,
          navigation: 30000,
          assertion: 5000,
        },
        retries: 0,
        workers: 4,
        testUser: {
          name: process.env.TEST_USER_NAME || 'Test User 001',
          email: process.env.TEST_USER_EMAIL || 'user001@user.com',
          password: process.env.TEST_USER_PASSWORD || 'secret',
        },
      },
      staging: {
        baseUrl: process.env.BASE_URL || 'https://dummy-demo-njndex.web.app',
        apiUrl: process.env.API_URL || 'https://dummy-demo-njndex.web.app/api',
        timeout: {
          default: 40000,
          navigation: 40000,
          assertion: 10000,
        },
        retries: 1,
        workers: 2,
        testUser: {
          name: process.env.TEST_USER_NAME || 'Test User 001',
          email: process.env.TEST_USER_EMAIL || 'user001@user.com',
          password: process.env.TEST_USER_PASSWORD || 'secret',
        },
      },
      production: {
        baseUrl: process.env.BASE_URL || 'https://dummy-demo-njndex.web.app',
        apiUrl: process.env.API_URL || 'https://dummy-demo-njndex.web.app/api',
        timeout: {
          default: 60000,
          navigation: 60000,
          assertion: 15000,
        },
        retries: 2,
        workers: 1,
        testUser: {
          name: process.env.TEST_USER_NAME || 'Test User 001',
          email: process.env.TEST_USER_EMAIL || 'user001@user.com',
          password: process.env.TEST_USER_PASSWORD || 'secret',
        },
      },
    }

    return configs[env] || configs.staging
  }

  getConfig(): EnvironmentConfig {
    return this.config
  }

  get baseUrl(): string {
    return this.config.baseUrl
  }

  get apiUrl(): string {
    return this.config.apiUrl || this.config.baseUrl
  }

  get timeout() {
    return this.config.timeout
  }

  get retries(): number {
    return this.config.retries
  }

  get workers(): number {
    return this.config.workers
  }

  get testUser() {
    return this.config.testUser
  }
}

export const env = Environment.getInstance()
