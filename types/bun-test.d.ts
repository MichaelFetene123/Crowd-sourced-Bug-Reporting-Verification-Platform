declare module "bun:test" {
  export function describe(name: string, fn: () => void): void;
  export function it(
    name: string,
    fn: () => void | Promise<void>,
    timeout?: number
  ): void;
  export function afterAll(fn: () => void | Promise<void>): void;
  export function expect<T>(actual: T): {
    toBe(expected: T): void;
    toEqual(expected: T): void;
    toContain(expected: string): void;
    toBeGreaterThan(expected: number): void;
    toBeNull(): void;
    not: {
      toContain(expected: string): void;
      toBe(expected: T): void;
    };
  };
}
