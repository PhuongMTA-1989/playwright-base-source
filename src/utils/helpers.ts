/**
 * Can use page.waitForTimeout(ms) instead.
 * @param ms
 * @returns
 */
export const sleep = (ms: number) => {
  return new Promise<void>((resolve) => setTimeout(() => resolve(), ms)) as Promise<void>
}
