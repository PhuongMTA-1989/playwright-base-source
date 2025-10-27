/**
 * Logger Utility
 * Provides consistent logging across the framework
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export class Logger {
  private static instance: Logger
  private logLevel: LogLevel

  private constructor() {
    this.logLevel = this.getLogLevelFromEnv()
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  private getLogLevelFromEnv(): LogLevel {
    const level = process.env.LOG_LEVEL?.toUpperCase() || 'INFO'
    return LogLevel[level as keyof typeof LogLevel] || LogLevel.INFO
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR]
    return levels.indexOf(level) >= levels.indexOf(this.logLevel)
  }

  private formatMessage(level: LogLevel, message: string, data?: any): string {
    const timestamp = new Date().toISOString()
    let formattedMessage = `[${timestamp}] [${level}] ${message}`

    if (data) {
      formattedMessage += `\n${JSON.stringify(data, null, 2)}`
    }

    return formattedMessage
  }

  debug(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(this.formatMessage(LogLevel.DEBUG, message, data))
    }
  }

  info(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log(this.formatMessage(LogLevel.INFO, message, data))
    }
  }

  warn(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage(LogLevel.WARN, message, data))
    }
  }

  error(message: string, error?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const errorData =
        error instanceof Error ? { message: error.message, stack: error.stack } : error
      console.error(this.formatMessage(LogLevel.ERROR, message, errorData))
    }
  }

  step(stepName: string): void {
    this.info(`📍 Step: ${stepName}`)
  }

  testStart(testName: string): void {
    this.info(`🚀 Test Started: ${testName}`)
  }

  testEnd(testName: string, status: 'passed' | 'failed' | 'skipped'): void {
    const emoji = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⏭️'
    this.info(`${emoji} Test ${status}: ${testName}`)
  }
}

export const logger = Logger.getInstance()
