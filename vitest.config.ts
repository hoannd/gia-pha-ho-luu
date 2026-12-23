import { defineConfig } from 'vitest/config';

// tests/thao-tac chạy bằng Playwright, không phải Vitest.
export default defineConfig({ test: { include: ['tests/*.test.ts'] } });
