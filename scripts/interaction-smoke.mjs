import { chromium } from "@playwright/test";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://localhost:3000/quotes", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "新增记录" }).click();
await page.getByLabel("名称 / 标题 *").fill("Playwright 表单验证记录");
await page.getByLabel("平台 *").fill("DEMO TEST");
await page.getByLabel("原始链接 *").fill("https://example.com/demo/playwright-form");
await page.getByLabel("用户原话 *").fill("This record verifies that the manual entry form works.");
await page.getByLabel("标记为 DEMO DATA").check();
const responsePromise = page.waitForResponse((response) => response.url().endsWith("/api/items") && response.request().method() === "POST");
await page.getByRole("button", { name: "保存记录" }).click();
const response = await responsePromise;
if (!response.ok()) throw new Error(`Create failed: ${await response.text()}`);
await page.getByText("Playwright 表单验证记录").waitFor();
await browser.close();
console.log("Interaction smoke passed: quote form persisted through API.");
