export class DataGeneratorService {
  static randomString(length: number = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''

    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    return result
  }

  static randomEmail(prefix: string = 'test'): string {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`
    return `${prefix}_${suffix}@example.com`
  }

  static randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
}
