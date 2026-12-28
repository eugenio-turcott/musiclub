import { defineConfig, devices } from '@playwright/test';

const baseURL = `http://127.0.0.1:${process.env.PLAYWRIGHT_APP_PORT || 3101}`;

export default defineConfig({
  testDir:'./tests/browser',
  testMatch:'**/*.spec.mjs',
  timeout:60000,
  expect:{timeout:15000},
  workers:1,
  retries:process.env.CI?1:0,
  reporter:[['list'],['html',{open:'never'}],...(process.env.CI?[['github']]:[])],
  use:{...(process.env.PLAYWRIGHT_CHANNEL ? {channel:process.env.PLAYWRIGHT_CHANNEL} : {}),launchOptions:{args:['--mute-audio']},baseURL,trace:'retain-on-failure',screenshot:'only-on-failure'},
  projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['Pixel 7']}}],
  webServer:{command:'node tests/browser/start-app.mjs',url:baseURL,timeout:180000,reuseExistingServer:process.env.PLAYWRIGHT_REUSE_SERVER==='1'},
});
