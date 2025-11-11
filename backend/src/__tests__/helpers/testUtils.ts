import { vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';

/**
 * Test utilities for common testing operations
 */
export class TestUtils {
  /**
   * Create a mock Express Request object
   */
  static createMockRequest(overrides?: Partial<Request>): Partial<Request> {
    return {
      params: {},
      query: {},
      body: {},
      ...overrides,
    } as Partial<Request>;
  }

  /**
   * Create a mock Express Response object
   */
  static createMockResponse(): Partial<Response> {
    const res: Partial<Response> = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };
    return res;
  }

  /**
   * Create a mock Express NextFunction
   */
  static createMockNext(): NextFunction {
    return vi.fn() as unknown as NextFunction;
  }

  /**
   * Wait for a specified amount of time (useful for async testing)
   */
  static async wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Create a UUID-like string for testing
   */
  static generateUUID(): string {
    return '123e4567-e89b-12d3-a456-426614174000';
  }
}

