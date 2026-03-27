import { Business } from '../types';

/**
 * In-memory store using a Map.
 *
 * Migration path to a real DB:
 *   1. Replace `store` Map with a DB client (e.g. Prisma, Knex, Mongoose).
 *   2. Make each method async and swap the Map operations for DB queries.
 *   3. The service layer already awaits these calls, so no further changes needed there.
 */
class InMemoryStore {
  private businesses: Map<string, Business> = new Map();

  findById(id: string): Business | undefined {
    return this.businesses.get(id);
  }

  findByFein(fein: string): Business | undefined {
    return Array.from(this.businesses.values()).find((b) => b.fein === fein);
  }

  findAll(filter?: Partial<Pick<Business, 'stage' | 'industry'>>): Business[] {
    let results = Array.from(this.businesses.values());
    if (filter?.stage) {
      results = results.filter((b) => b.stage === filter.stage);
    }
    if (filter?.industry) {
      results = results.filter((b) => b.industry === filter.industry);
    }
    return results;
  }

  save(business: Business): Business {
    this.businesses.set(business.id, { ...business });
    return this.businesses.get(business.id)!;
  }

  count(): number {
    return this.businesses.size;
  }

  /** Wipes all data — intended for test teardown only. */
  clear(): void {
    this.businesses.clear();
  }
}

export const store = new InMemoryStore();
