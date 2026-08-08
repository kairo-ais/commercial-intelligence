import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({ headless: true });
const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
desktop.on("pageerror", (error) => errors.push(error.message));
desktop.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });

await desktop.goto("http://localhost:3000", { waitUntil: "networkidle" });
await desktop.screenshot({ path: "artifacts/dashboard-desktop.png", fullPage: true });
if (!(await desktop.getByText("情报总览").count())) throw new Error("Dashboard heading missing");
if (!(await desktop.getByText("高分机会").count())) throw new Error("Opportunity section missing");

await desktop.goto("http://localhost:3000/quotes", { waitUntil: "networkidle" });
await desktop.screenshot({ path: "artifacts/quotes-desktop.png", fullPage: true });
if (!(await desktop.getByText("用户原话库").count())) throw new Error("Quotes heading missing");
if (!(await desktop.getByText("DEMO DATA").count())) throw new Error("Demo marker missing");

const firstDetail = await desktop.locator('a[href^="/items/"]').first().getAttribute("href");
if (!firstDetail) throw new Error("Detail link missing");
await desktop.goto(`http://localhost:3000${firstDetail}`, { waitUntil: "networkidle" });
await desktop.screenshot({ path: "artifacts/detail-desktop.png", fullPage: true });
if (!(await desktop.getByText("原始来源").count())) throw new Error("Source section missing");

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto("http://localhost:3000", { waitUntil: "networkidle" });
await mobile.screenshot({ path: "artifacts/dashboard-mobile.png", fullPage: true });
if (!(await mobile.getByText("情报总览").count())) throw new Error("Mobile Dashboard missing");

await browser.close();
if (errors.length) throw new Error(`Browser errors: ${errors.join(" | ")}`);
console.log("Browser smoke passed: dashboard, quotes, detail, mobile.");
