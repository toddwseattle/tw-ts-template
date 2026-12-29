import { crc32 } from 'node:zlib';

import { defineConfig, devices } from '@playwright/test';

// Parallel worktrees need distinct servers. Fail on a collision instead of testing
// another checkout. An explicit URL means the caller owns the server.
const externalURL = process.env.PLAYWRIGHT_BASE_URL;
const port = 20000 + (crc32(__dirname) % 10000);
const baseURL = externalURL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './src',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: externalURL
    ? undefined
    : {
        command: `pnpm --filter web dev --host 127.0.0.1 --port ${port} --strictPort`,
        url: baseURL,
        reuseExistingServer: false,
      },
});
