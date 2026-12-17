import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
    testDir: "./e2e",
    // As baselines da regressão visual foram geradas no Windows (-win32.png); o CI roda em Linux.
    testIgnore: process.env.CI ? ["**/visual.spec.ts"] : [],
    workers: 1,
    retries: 0,
    timeout: 60_000,
    reporter: [["html", { open: "never" }], ["list"]],
    use: {
        baseURL: "http://localhost:4173",
        trace: "retain-on-failure",
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "mobile", use: { ...devices["Pixel 7"] } },
    ],
    webServer: {
        command: "npm run build && npm run preview -- --port 4173 --strictPort",
        url: "http://localhost:4173",
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
})