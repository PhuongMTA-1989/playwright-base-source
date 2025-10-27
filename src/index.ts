/**
 * Main Entry Point
 * Exports all public APIs
 */

// Configuration
export { env, Environment } from './config/environment.config'
export * from './config/constants'

// Types
export * from './types'

// Core
export { BasePage } from './core/base/BasePage'
export { ElementActions } from './core/actions/ElementActions'
export { WaitActions } from './core/actions/WaitActions'

// Pages
export { LoginPage } from './pages/LoginPage'
export { SignupPage } from './pages/SignupPage'

// Services
export { AuthService } from './services/AuthService'
export { DataGeneratorService } from './services/DataGeneratorService'

// Fixtures
export { test, expect } from './fixtures'
export { authTest } from './fixtures/auth.fixture'

// Utils
export { logger, Logger, LogLevel } from './utils/Logger'
export { StorageHelper } from './utils/StorageHelper'
