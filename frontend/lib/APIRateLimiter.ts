interface IRateLimiter {
  waitForToken(): Promise<void>; // Wait for a token to be available
  makeRequest<T>(requestFn: () => Promise<T>): Promise<T>; // Make a request with rate limiting
}

class APIRateLimiter implements IRateLimiter {
  private maxRequests: number;
  private intervalMs: number;
  private tokens: number;
  private lastRefillTime: number;

  constructor(maxRequests: number, intervalMs: number) {
    this.maxRequests = maxRequests;
    this.intervalMs = intervalMs;
    this.tokens = maxRequests;
    this.lastRefillTime = Date.now();
  }

  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefillTime;
    if (timePassed >= this.intervalMs) {
      this.tokens = this.maxRequests;
      this.lastRefillTime = now;
    }
  }

  public async waitForToken(): Promise<void> {
    while (this.tokens <= 0) {
      const now = Date.now();
      const timeSinceLastRefill = now - this.lastRefillTime;
      const nextRefillIn = this.intervalMs - timeSinceLastRefill;

      if (nextRefillIn > 0) {
        console.log(`Waiting ${nextRefillIn}ms for rate limit...`);
        await new Promise((resolve) => setTimeout(resolve, nextRefillIn));
      }
      this.refillTokens();
    }
    this.tokens--;
  }

  public async makeRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    await this.waitForToken();
    return requestFn();
  }
}

export const ApiLimiter = () => {
  return new APIRateLimiter(5, 10000); // 5 requests every 10s
};