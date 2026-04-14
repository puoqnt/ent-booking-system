class InMemoryCache {
  private cache: Map<string, { value: any; expiry: number }>;

  constructor() {
    this.cache = new Map();
  }

  set(key: string, value: any, ttlMinutes: number) {
    const expiry = Date.now() + ttlMinutes * 60 * 1000;
    this.cache.set(key, { value, expiry });

    // Tự động xóa sau khi hết hạn
    setTimeout(() => {
      this.deleteIfExpired(key);
    }, ttlMinutes * 60 * 1000);
  }

  get(key: string): any | null {
    const data = this.cache.get(key);
    if (!data) return null;

    if (Date.now() > data.expiry) {
      this.cache.delete(key);
      return null;
    }
    return data.value;
  }

  delete(key: string) {
    this.cache.delete(key);
  }

  private deleteIfExpired(key: string) {
    const data = this.cache.get(key);
    if (data && Date.now() > data.expiry) {
      this.cache.delete(key);
    }
  }
}

export const inMemoryCache = new InMemoryCache();
