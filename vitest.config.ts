import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['src/**/*.unit.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      thresholds: { lines: 90, branches: 85 },
      exclude: [
        'src/generated/**',
        'src/prisma/**',
        'src/comment/**',
        'src/common/storage/**',
        'src/auth/decorators/**',
      ],
    },
  },
});
