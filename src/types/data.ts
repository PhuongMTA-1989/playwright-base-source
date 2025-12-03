export type ValidationTestCaseItem = {
  name: string
  ignoreFillForm?: boolean
  shouldWaitForApiResponse?: boolean
  payload: Record<string, string | number | boolean | null | undefined | Date>
  errors: string[]
}
