import { config } from 'dotenv'

config()

export interface EnvironmentConfig {
  baseUrl: string
  apiUrl: string
  timeout: {
    default: number
    navigation: number
    assertion: number
  }
  retries: number
  workers: number
}

export class Environment {
  private static instance: Environment
  private readonly config: EnvironmentConfig

  private constructor() {
    this.config = this.loadConfig()
  }

  static getInstance(): Environment {
    if (!Environment.instance) {
      Environment.instance = new Environment()
    }
    return Environment.instance
  }

  private loadConfig(): EnvironmentConfig {
    return {
      baseUrl: process.env.BASE_URL || 'https://example.com',
      apiUrl: process.env.API_URL || 'https://api.example.com',
      timeout: {
        default: Number(process.env.DEFAULT_TIMEOUT || 30_000),
        navigation: Number(process.env.NAVIGATION_TIMEOUT || 30_000),
        assertion: Number(process.env.ASSERTION_TIMEOUT || 5_000),
      },
      retries: Number(process.env.RETRIES || 0),
      workers: Number(process.env.WORKERS || 1),
    }
  }

  getConfig(): EnvironmentConfig {
    return this.config
  }

  get baseUrl(): string {
    return this.config.baseUrl
  }

  get apiUrl(): string {
    return this.config.apiUrl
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
}

export const env = Environment.getInstance()
