import * as fs from 'fs'
import * as path from 'path'

export class StorageHelper {
  private static readonly storageDir = path.join(process.cwd(), 'test-results', 'data')

  private static ensureStorageDir(): void {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir, { recursive: true })
    }
  }

  static saveJson(fileName: string, data: unknown): string {
    this.ensureStorageDir()

    const filePath = path.join(this.storageDir, fileName)
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))

    return filePath
  }

  static readJson<T>(fileName: string): T | null {
    const filePath = path.join(this.storageDir, fileName)

    if (!fs.existsSync(filePath)) {
      return null
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(content) as T
  }
}
