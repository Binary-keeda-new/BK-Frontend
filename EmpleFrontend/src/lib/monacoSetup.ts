import { loader } from "@monaco-editor/react";

/** By default @monaco-editor/react fetches Monaco's AMD bundle from a CDN
 * (jsdelivr) the first time an <Editor> mounts — a slow, external network
 * round-trip on every cold load, and one more third-party dependency at
 * runtime. This points the loader at a copy of the same assets served from
 * our own `public/` folder instead (copied from the `monaco-editor` npm
 * package's `min/vs` build — see package.json's `postinstall` script).
 *
 * This uses Monaco's own AMD loader (`paths.vs`) rather than importing the
 * `monaco-editor` ESM package directly: the AMD loader resolves its own
 * worker scripts via plain relative URLs under that same `vs/` folder, so
 * workers (used for bracket-pair matching etc. even in a read-only editor)
 * just work — no manual `MonacoEnvironment.getWorker` wiring, and no risk
 * of the bundler choking on a `new Worker(new URL(...))` pointed at a bare
 * package specifier (Turbopack can't statically resolve that). */
let configured = false;

export function ensureMonacoConfigured(): void {
  if (configured || typeof window === "undefined") return;
  configured = true;
  loader.config({ paths: { vs: "/monaco-editor/vs" } });
}
