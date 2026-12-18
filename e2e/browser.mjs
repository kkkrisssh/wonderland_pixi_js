// Finds a Chrome (or Edge) to drive on Windows, macOS or Linux.
// Set CHROME_PATH to use a particular browser.
import fs from "node:fs";

const CANDIDATES = [
  process.env.CHROME_PATH,
  // Windows
  process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
  process.env["PROGRAMFILES(X86)"] && `${process.env["PROGRAMFILES(X86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
  process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  process.env["PROGRAMFILES(X86)"] && `${process.env["PROGRAMFILES(X86)"]}\\Microsoft\\Edge\\Application\\msedge.exe`,
  process.env.PROGRAMFILES && `${process.env.PROGRAMFILES}\\Microsoft\\Edge\\Application\\msedge.exe`,
  // macOS
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  // Linux
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

export function chromePath() {
  const found = CANDIDATES.find((p) => p && fs.existsSync(p));
  if (!found) {
    throw new Error("No Chrome or Edge found. Set CHROME_PATH to the browser's executable.");
  }
  return found;
}

/** Launch options that work on every platform. */
export function launchOptions() {
  return { executablePath: chromePath(), args: process.platform === "linux" ? ["--no-sandbox"] : [] };
}
