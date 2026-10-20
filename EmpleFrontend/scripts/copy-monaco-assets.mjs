// Copies Monaco Editor's prebuilt AMD assets into public/ so the app can
// self-host the code editor instead of fetching it from a CDN at runtime.
// Runs automatically after `npm install` (see package.json's postinstall).
import { cpSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const src = path.join(root, "node_modules", "monaco-editor", "min", "vs");
const dest = path.join(root, "public", "monaco-editor", "vs");

if (!existsSync(src)) {
  console.warn("[copy-monaco-assets] monaco-editor not found in node_modules, skipping.");
  process.exit(0);
}

cpSync(src, dest, { recursive: true });
console.log("[copy-monaco-assets] copied monaco-editor assets to public/monaco-editor/vs");
