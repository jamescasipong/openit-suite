export class PersistentLoginLimiter {
    private maxAttempts: number;
    private intervalMs: number;
    private storageKey: string;
  
    constructor(maxAttempts: number, intervalMs: number, storageKey: string = "login_attempts") {
      this.maxAttempts = maxAttempts;
      this.intervalMs = intervalMs;
      this.storageKey = storageKey;
    }
  
    public canAttempt(): boolean {
      return this.getRemainingAttempts() > 0;
    }
  
    public getRemainingAttempts(): number {
      const storedData = localStorage.getItem(this.storageKey);
      const now = Date.now();
  
      if (!storedData) {
        return this.maxAttempts;
      }
  
      const { attempts, lastAttemptTime } = JSON.parse(storedData);
  
      // Reset if the interval has passed
      if (now - lastAttemptTime > this.intervalMs) {
        localStorage.removeItem(this.storageKey);
        return this.maxAttempts;
      }
  
      return Math.max(0, this.maxAttempts - attempts);
    }
  
    public getTimeUntilNextAttempt(): number {
      const storedData = localStorage.getItem(this.storageKey);
      if (!storedData) return 0;
  
      const { lastAttemptTime } = JSON.parse(storedData);
      const now = Date.now();
      const elapsed = now - lastAttemptTime;
      
      return Math.max(0, this.intervalMs - elapsed);
    }
  
    public recordAttempt(): void {
      const storedData = localStorage.getItem(this.storageKey);
      const now = Date.now();
  
      let attempts = 1;
      if (storedData) {
        const data = JSON.parse(storedData);
        attempts = data.attempts + 1;
      }
  
      localStorage.setItem(
        this.storageKey,
        JSON.stringify({ attempts, lastAttemptTime: now })
      );
    }
  
    public resetAttempts(): void {
      localStorage.removeItem(this.storageKey);
    }
  }

