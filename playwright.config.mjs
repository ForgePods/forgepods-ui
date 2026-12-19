import { defineConfig } from '@playwright/test';

const db = process.env.TEST_DATABASE_URL;
if (!db || !['localhost', '127.0.0.1'].includes(new URL(db).hostname)) {
  throw Error('Set TEST_DATABASE_URL to a dedicated, migrated local test database.');
}
const baseURL = 'http://127.0.0.1:28700';
Object.assign(process.env, {
  NODE_ENV: 'development', DATABASE_URL: db, PORT: '28701', APP_ORIGIN: baseURL,
  SESSION_SECRET: 'playwright-only-session-secret-for-local-tests',
  RECOVERY_EMAIL_FROM: 'test@example.test', AWS_REGION: 'us-east-1',
  SENTRY_DSN: '', NEXT_PUBLIC_SENTRY_DSN: '', NEXT_TELEMETRY_DISABLED: '1',
});

export default defineConfig({
  testDir: 'test', workers: 1, timeout: 90000,
  use: { baseURL, reducedMotion: 'reduce', channel: process.env.CHROME_CHANNEL },
  webServer: [
    { command: 'node dist/index.js', cwd: '../forgepods-api', url: 'http://127.0.0.1:28701/ready' },
    { command: 'npm run dev -- --hostname 127.0.0.1 --port 28700', url: baseURL + '/login',
      env: { FORGEPODS_API_ORIGIN: 'http://127.0.0.1:28701' } },
  ],
});
