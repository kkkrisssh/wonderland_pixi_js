// Takes extra screenshots of states that the flow test only touches briefly.
import { chromium } from "playwright-core";
const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "e2e/shots";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const sizes = [
  ["desktop", 1920, 1080],
  ["phone-landscape", 844, 390],
  ["phone-portrait", 390, 844],
];
for (const [n, w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(base + "/start/login");
  await page.getByRole("button", { name: "Continue as Guest" }).click();
  await page.waitForURL("**/start/terms");
  await page.getByRole("checkbox").check({ force: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-terms-ticked.png` });
  await page.getByRole("link", { name: "x" }).count();
  await page.getByRole("button", { name: "Full Terms & Conditions" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-terms-doc.png` });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Agree & Continue" }).click();
  await page.waitForURL("**/start/welcome");
  await page.getByRole("button", { name: "Let's Go" }).click();
  await page.waitForURL("**/start/explorer", { timeout: 8000 });
  await page.getByRole("button", { name: "Boy explorer" }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/x-${n}-explorer-boy.png` });
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/nickname");
  await page.getByRole("textbox", { name: "Your nickname" }).fill("Leo");
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/x-${n}-nickname.png` });
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/age");
  await page.getByRole("radio", { name: "7 years" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-age7.png` });
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/promise");
  await page.getByRole("switch", { name: "Photo Tasks" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-promise-off.png` });
  await ctx.close();
}
await browser.close();
