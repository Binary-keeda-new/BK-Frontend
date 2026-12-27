import type { Language } from "@/features/visualizer/lib/topics";
import { cn } from "@/features/visualizer/lib/utils";

const KEYWORDS: Record<Language, string[]> = {
  c: ["int", "return", "void", "include", "if", "else", "for", "while", "do", "char", "float", "double"],
  cpp: [
    "int",
    "return",
    "void",
    "include",
    "using",
    "namespace",
    "class",
    "public",
    "if",
    "else",
    "for",
    "while",
    "do",
  ],
  java: ["public", "class", "static", "void", "return", "if", "else", "for", "while", "do", "new", "String"],
  python: ["def", "return", "if", "elif", "else", "for", "while", "import", "class", "print"],
};

const TOKEN_RE =
  /(\/\/.*$)|(#\s*\w+)|("(?:[^"\\]|\\.)*")|(\b\d+\b)|(\b[A-Za-z_]\w*\b)|([{}()[\];,.])/gm;

function highlight(code: string, lang: Language) {
  const keywords = new Set(KEYWORDS[lang]);
  const parts: { text: string; cls: string }[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((match = TOKEN_RE.exec(code))) {
    if (match.index > last) {
      parts.push({ text: code.slice(last, match.index), cls: "" });
    }
    const [full, comment, directive, str, num, word, punct] = match;
    if (comment) parts.push({ text: full, cls: "text-text-dim" });
    else if (directive) parts.push({ text: full, cls: "text-accent" });
    else if (str) parts.push({ text: full, cls: "text-emerald-400" });
    else if (num) parts.push({ text: full, cls: "text-sky-400" });
    else if (word) parts.push({ text: full, cls: keywords.has(full) ? "text-fuchsia-400" : "" });
    else if (punct) parts.push({ text: full, cls: "text-text-dim" });
    last = match.index + full.length;
  }
  if (last < code.length) parts.push({ text: code.slice(last), cls: "" });
  return parts;
}

export function CodeBlock({
  code,
  language,
  highlightLine,
}: {
  code: string;
  language: Language;
  /** 1-indexed line number to highlight as "currently executing". */
  highlightLine?: number;
}) {
  const lines = code.split("\n");
  return (
    <pre className="overflow-x-auto rounded-lg bg-bg py-2 font-mono text-[13px] leading-relaxed">
      <code>
        {lines.map((lineText, i) => {
          const lineNo = i + 1;
          const isActive = lineNo === highlightLine;
          return (
            <div
              key={i}
              data-active-line={isActive || undefined}
              className={cn(
                "flex gap-4 border-l-2 px-4",
                isActive ? "border-accent bg-accent-soft" : "border-transparent"
              )}
            >
              <span className="w-4 shrink-0 select-none text-right text-text-dim">{lineNo}</span>
              <span className="whitespace-pre">
                {highlight(lineText, language).map((p, j) => (
                  <span key={j} className={p.cls}>
                    {p.text}
                  </span>
                ))}
                {lineText.length === 0 && " "}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
