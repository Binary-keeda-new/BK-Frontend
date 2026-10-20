"use client";

import { useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2 } from "lucide-react";
import type { Language } from "@/lib/engine/types";
import { LanguageSelector } from "./LanguageSelector";
import { ensureMonacoConfigured } from "@/lib/monacoSetup";

const MONACO_LANGUAGE: Record<Language, string> = {
  cpp: "cpp",
  python: "python",
  java: "java",
  c: "c",
};

interface CodeEditorPanelProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  code: string;
  originalCode: string;
  onCodeChange: (code: string) => void;
  activeLine: number | null;
  /** Changes exactly when a new source snippet should be displayed (e.g. `${language}:${operationId}`).
   * Drives a smooth fade transition instead of the text swapping instantly. */
  loadToken?: string;
}

export function CodeEditorPanel({
  language,
  onLanguageChange,
  code,
  activeLine,
  loadToken,
}: CodeEditorPanelProps) {
  ensureMonacoConfigured();

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const decorationIds = useRef<string[]>([]);
  const [isSwapping, setIsSwapping] = useState(false);
  const prevLoadToken = useRef<string | undefined>(undefined);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  useEffect(() => {
    if (loadToken === undefined) return;
    if (prevLoadToken.current === loadToken) return;
    prevLoadToken.current = loadToken;
    setIsSwapping(true);
    const t = setTimeout(() => setIsSwapping(false), 260);
    return () => clearTimeout(t);
  }, [loadToken]);

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    if (activeLine == null) {
      decorationIds.current = editor.deltaDecorations(decorationIds.current, []);
      return;
    }
    decorationIds.current = editor.deltaDecorations(decorationIds.current, [
      {
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: "active-code-line",
          glyphMarginClassName: "active-code-line-glyph",
        },
      },
    ]);
    editor.revealLineInCenter(activeLine);
  }, [activeLine]);

  return (
    <div className="flex h-full flex-col gap-3">
      <style>{`
        .active-code-line { background: rgba(244, 88, 31, 0.16); border-left: 3px solid var(--brand); }
      `}</style>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <LanguageSelector value={language} onChange={onLanguageChange} />
        <span className="rounded-full border border-border-subtle bg-bg-surface px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
          Read-only reference
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-xl border border-border-subtle">
        <div className="absolute right-3 top-2 z-10 rounded-md bg-bg-base/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
          {language}
        </div>
        <Editor
          height="100%"
          theme="vs-dark"
          language={MONACO_LANGUAGE[language]}
          value={code}
          onMount={handleMount}
          loading={
            <div className="flex h-full w-full items-center justify-center gap-2 bg-bg-panel text-xs text-text-muted">
              <Code2 size={16} className="animate-pulse text-brand" /> Loading editor…
            </div>
          }
          options={{
            readOnly: true,
            domReadOnly: true,
            fontSize: 13,
            fontFamily: "Fira Code, JetBrains Mono, Consolas, Menlo, monospace",
            minimap: { enabled: false },
            lineNumbers: "on",
            glyphMargin: true,
            scrollBeyondLastLine: false,
            renderLineHighlight: "line",
            automaticLayout: true,
            padding: { top: 12 },
            cursorStyle: "line-thin",
            contextmenu: false,
          }}
        />
        <AnimatePresence>
          {isSwapping && (
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.26, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-20 bg-bg-base"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
