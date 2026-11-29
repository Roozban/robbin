import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    ...devices["Desktop Chrome"],
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL as "chrome" } : {}),
  },
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory ../.smoke-site",
    port: 4173,
    reuseExistingServer: !process.env.CI,
  },
});
