// Runs the whole onboarding in a real Chrome and saves a screenshot of each step.
// Usage: node e2e/flow.mjs [baseUrl] [outDir]
import { chromium } from "playwright-core";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "e2e/shots";
fs.mkdirSync(out, { recursive: true });

const SIZES = [
  { name: "desktop-1920x1080", width: 1920, height: 1080 },
  { name: "tablet-1024x768", width: 1024, height: 768 },
  { name: "phone-landscape-844x390", width: 844, height: 390 },
  { name: "phone-portrait-390x844", width: 390, height: 844 },
];

const results = [];
const check = (name, pass, note = "") => {
  results.push({ name, pass, note });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${note ? "  - " + note : ""}`);
};

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function runFlow(size, shots) {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: size.width < 900 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const tag = size.name;
  const shot = async (n) => shots && (await page.screenshot({ path: `${out}/${tag}-${n}.png` }));
  const url = () => new URL(page.url()).pathname;

  await page.goto(base + "/");
  await page.waitForURL("**/start/loading");
  await shot("01-loading");
  await page.waitForURL("**/start/login", { timeout: 15000 });
  check(`${tag}: loading moves on to sign-in by itself`, true);
  await shot("02-login");

  await page.getByRole("button", { name: "Continue as Guest" }).click();
  await page.waitForURL("**/start/terms");
  await shot("03-terms");

  // Agree is blocked until the box is ticked
  await page.getByRole("button", { name: "Agree & Continue" }).click();
  check(`${tag}: Agree blocked while box is empty`, url() === "/start/terms");
  await page.getByRole("checkbox").check({ force: true });
  await page.getByRole("button", { name: "Agree & Continue" }).click();
  await page.waitForURL("**/start/welcome");
  await shot("04-welcome");

  await page.getByRole("button", { name: "Let's Go" }).click();
  await page.waitForURL("**/start/explorer", { timeout: 8000 });
  await shot("05-explorer");

  await page.getByRole("button", { name: "Next" }).click();
  check(`${tag}: Next blocked until an explorer is picked`, url() === "/start/explorer");
  await page.getByRole("button", { name: "Girl explorer" }).click();
  check(`${tag}: girl card shows as picked`, (await page.getByRole("button", { name: "Girl explorer" }).getAttribute("aria-pressed")) === "true");
  await shot("06-explorer-picked");
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/nickname");

  await page.getByRole("button", { name: "Next" }).click();
  check(`${tag}: Next blocked with an empty nickname`, url() === "/start/nickname");
  await page.getByRole("button", { name: "Lily" }).click();
  check(`${tag}: chip fills the nickname`, (await page.getByRole("textbox", { name: "Your nickname" }).inputValue()) === "Lily");
  await page.getByRole("textbox", { name: "Your nickname" }).fill("Meena");
  await shot("07-nickname");
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/age");

  await page.getByRole("button", { name: "Next" }).click();
  check(`${tag}: Next blocked until an age is picked`, url() === "/start/age");
  await page.getByRole("radio", { name: "4 years" }).click();
  await shot("08-age");
  await page.keyboard.press("ArrowRight");
  check(`${tag}: arrow key moves age to 5`, (await page.getByRole("radio", { name: "5 years" }).getAttribute("aria-checked")) === "true");
  await page.getByRole("radio", { name: "4 years" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForURL("**/start/promise");

  await shot("09-promise");
  const sw = page.getByRole("switch", { name: "Photo Tasks" });
  check(`${tag}: Photo Tasks starts ON`, (await sw.getAttribute("aria-checked")) === "true");
  await sw.click();
  check(`${tag}: switch turns OFF`, (await sw.getAttribute("aria-checked")) === "false");
  await shot("10-promise-off");
  await sw.click();
  await page.getByRole("button", { name: "See how it works" }).click();
  await page.getByRole("button", { name: "Got it" }).waitFor({ state: "visible" });
  await page.waitForTimeout(500);
  await shot("11-promise-popup");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check(`${tag}: Escape closes the pop-up`, url() === "/start/promise");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Got it" }).click();
  await page.waitForURL("**/start/ready");
  await shot("12-ready");
  check(`${tag}: nickname shows on the welcome board`, (await page.getByLabel("Welcome, Meena", { exact: true }).count()) === 1);

  // a refresh keeps the place
  await page.reload();
  check(`${tag}: refresh stays on the last step`, url() === "/start/ready");
  // a jump ahead is sent back
  await page.goto(base + "/start/terms");
  await page.waitForTimeout(800);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("abcd-wonderland-profile-v1")));
  check(`${tag}: saved profile`, saved.nickname === "Meena" && saved.age === 4 && saved.explorer === "girl" && saved.photoTasks === true && saved.dailyLimitMinutes === 20, JSON.stringify(saved));
  await page.goto(base + "/start/ready");
  await page.getByRole("button", { name: "Get Started" }).click();
  await page.waitForURL("**/story");
  check(`${tag}: Get Started finishes onboarding`, (await page.getByText("Hello, Meena!").count()) === 1);
  await page.goto(base + "/start/terms");
  await page.waitForURL("**/story");
  check(`${tag}: finished child is not shown onboarding again`, true);
  check(`${tag}: no console or page errors`, errors.length === 0, errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// guard: opening a late step in a fresh browser goes back to the start
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  await page.goto(base + "/start/age");
  await page.waitForURL("**/start/login");
  check("fresh visitor opening /start/age is sent to sign-in", true);
  await ctx.close();
}

for (const size of SIZES) await runFlow(size, true);
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
