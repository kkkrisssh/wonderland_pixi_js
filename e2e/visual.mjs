// Takes extra screenshots of states that the flow test only touches briefly.
import { chromium } from "playwright-core";
import { launchOptions } from "./browser.mjs";
const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "e2e/shots";
const browser = await chromium.launch(launchOptions());

// Buttons pulse for ever: tap with force once the control shows and the cloud wipe has parted.
async function tap(locator) {
  await locator.waitFor({ state: "visible" });
  await locator.page().waitForFunction(() => !document.querySelector(".wl-clouds:not(.open)"));
  await locator.click({ force: true });
}
const sizes = [
  ["desktop", 1920, 1080],
  ["phone-landscape", 844, 390],
  ["phone-portrait", 390, 844],
];
for (const [n, w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(base + "/start/login");
  await tap(page.getByRole("button", { name: "Continue as Guest" }));
  await page.waitForURL("**/start/terms");
  // wait for the clouds to part and the camera to settle before ticking the box
  await page.waitForFunction(
    () => !document.querySelector(".wl-clouds:not(.open)") && !document.documentElement.classList.contains("wl-arrive"),
  );
  await page.getByRole("checkbox").check({ force: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-terms-ticked.png` });
  await page.getByRole("link", { name: "x" }).count();
  await tap(page.getByRole("button", { name: "Full Terms & Conditions" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-terms-doc.png` });
  await page.keyboard.press("Escape");
  await tap(page.getByRole("button", { name: "Agree & Continue" }));
  await page.waitForURL("**/start/welcome");
  await tap(page.getByRole("button", { name: "Let's Go" }));
  await page.waitForURL("**/start/explorer", { timeout: 8000 });
  await tap(page.getByRole("button", { name: "Boy explorer" }));
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/x-${n}-explorer-boy.png` });
  await tap(page.getByRole("button", { name: "Next", exact: true }));
  await page.waitForURL("**/start/nickname");
  await page.getByRole("textbox", { name: "Your nickname" }).fill("Leo");
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/x-${n}-nickname.png` });
  await tap(page.getByRole("button", { name: "Next", exact: true }));
  await page.waitForURL("**/start/age");
  await tap(page.getByRole("radio", { name: "7 years" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-age7.png` });
  await tap(page.getByRole("button", { name: "Next", exact: true }));
  await page.waitForURL("**/start/promise");
  await tap(page.getByRole("switch", { name: "Photo Tasks" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/x-${n}-promise-off.png` });
  await ctx.close();
}
await browser.close();
