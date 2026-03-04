export interface ApiValidationError {
  message: string
  errors: Record<string, string[]>
}

export interface TestResult {
  testName: string
  timestamp: string
  status: 'passed' | 'failed' | 'skipped'
  error?: string
  durationMs?: number
}

export type WaitForState = 'visible' | 'hidden' | 'attached' | 'detached'
