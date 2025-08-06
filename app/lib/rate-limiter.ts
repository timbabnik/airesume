interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

export class RateLimiter {
  private static buckets: Map<string, TokenBucket> = new Map();
  private static readonly REFILL_RATE = 1; // tokens per second
  private static readonly BUCKET_SIZE = 10; // maximum tokens
  private static readonly COST_PER_REQUEST = 1; // tokens per request

  static canMakeRequest(identifier: string): boolean {
    const now = Date.now();
    let bucket = this.buckets.get(identifier);

    if (!bucket) {
      bucket = { tokens: this.BUCKET_SIZE, lastRefill: now };
      this.buckets.set(identifier, bucket);
      return true;
    }

    // Refill tokens based on time elapsed
    const timePassed = now - bucket.lastRefill;
    const refillAmount = Math.floor(timePassed / 1000) * this.REFILL_RATE;
    bucket.tokens = Math.min(this.BUCKET_SIZE, bucket.tokens + refillAmount);
    bucket.lastRefill = now;

    // Check if enough tokens are available
    if (bucket.tokens >= this.COST_PER_REQUEST) {
      bucket.tokens -= this.COST_PER_REQUEST;
      return true;
    }

    return false;
  }

  static getTimeUntilNextToken(identifier: string): number {
    const bucket = this.buckets.get(identifier);
    if (!bucket || bucket.tokens >= this.COST_PER_REQUEST) {
      return 0;
    }

    const now = Date.now();
    const timeSinceLastRefill = now - bucket.lastRefill;
    const timeNeededForOneToken = 1000 / this.REFILL_RATE;
    return Math.max(0, timeNeededForOneToken - timeSinceLastRefill);
  }
}

export default RateLimiter; 