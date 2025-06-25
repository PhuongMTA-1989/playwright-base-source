import * as fs from 'fs';
import * as path from 'path';

export interface TestResultData {
  testName: string;
  timestamp: string;
  userCredentials: {
    username: string;
    email: string;
    password: string;
  };
  testStatus: 'passed' | 'failed' | 'skipped';
  additionalData?: Record<string, any>;
}

export class FileHelper {
  private static readonly RESULTS_DIR = 'test-results/data';
  private static readonly AUTH_DIR = 'data/auth/results';

  /**
   * Ensures the results directory exists
   */
  private static ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Saves test result data to a JSON file
   */
  static saveTestResult(data: TestResultData): string {
    this.ensureDirectoryExists(this.RESULTS_DIR);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${data.testName}_${timestamp}.json`;
    const filePath = path.join(this.RESULTS_DIR, fileName);
    
    const resultData = {
      ...data,
      savedAt: new Date().toISOString(),
      testRunId: `run_${Date.now()}`
    };
    
    fs.writeFileSync(filePath, JSON.stringify(resultData, null, 2));
    console.log(`Test result saved to: ${filePath}`);
    
    return filePath;
  }

  /**
   * Saves user credentials to auth results directory
   */
  static saveUserCredentials(testName: string, credentials: {
    username: string;
    email: string;
    password: string;
  }): string {
    this.ensureDirectoryExists(this.AUTH_DIR);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${testName}_credentials_${timestamp}.json`;
    const filePath = path.join(this.AUTH_DIR, fileName);
    
    const credentialData = {
      testName,
      generatedAt: new Date().toISOString(),
      credentials,
      note: 'Generated for automated testing'
    };
    
    fs.writeFileSync(filePath, JSON.stringify(credentialData, null, 2));
    console.log(`User credentials saved to: ${filePath}`);
    
    return filePath;
  }

  /**
   * Reads all saved test results
   */
  static readAllTestResults(): TestResultData[] {
    this.ensureDirectoryExists(this.RESULTS_DIR);
    
    const files = fs.readdirSync(this.RESULTS_DIR)
      .filter(file => file.endsWith('.json'))
      .sort((a, b) => b.localeCompare(a)); // Sort by newest first
    
    return files.map(file => {
      const filePath = path.join(this.RESULTS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    });
  }

  /**
   * Reads all saved user credentials
   */
  static readAllUserCredentials(): any[] {
    this.ensureDirectoryExists(this.AUTH_DIR);
    
    const files = fs.readdirSync(this.AUTH_DIR)
      .filter(file => file.endsWith('.json'))
      .sort((a, b) => b.localeCompare(a)); // Sort by newest first
    
    return files.map(file => {
      const filePath = path.join(this.AUTH_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    });
  }

  /**
   * Cleans up old test result files (older than specified days)
   */
  static cleanupOldResults(daysToKeep: number = 7): void {
    this.ensureDirectoryExists(this.RESULTS_DIR);
    this.ensureDirectoryExists(this.AUTH_DIR);
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const directories = [this.RESULTS_DIR, this.AUTH_DIR];
    
    directories.forEach(dir => {
      const files = fs.readdirSync(dir)
        .filter(file => file.endsWith('.json'));
      
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtime < cutoffDate) {
          fs.unlinkSync(filePath);
          console.log(`Deleted old file: ${filePath}`);
        }
      });
    });
  }
}
