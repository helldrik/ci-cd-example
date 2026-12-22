import { defineConfig, devices } from '@playwright/test';

const external = process.env.BASE_URL;
const baseURL = external || 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure', launchOptions: process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {} },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Run the production server unless testing an already deployed environment.
  webServer: external ? undefined : {
    command: 'npm run start',
    env: { PORT: '3100' },
    url: baseURL,
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
