import { cn } from "@/features/visualizer/lib/utils";

interface Block {
  type: "paragraph" | "heading" | "equation";
  text: string;
}

function isHeadingUnderline(line: string) {
  return /^-{3,}$/.test(line.trim());
}

function isEquationLine(line: string) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.endsWith(":") || !trimmed.includes("=") || trimmed.length > 70) {
    return false;
  }
  const longWords = trimmed.match(/[A-Za-z]{5,}/g) || [];
  return longWords.length <= 1;
}

function isListStart(line: string) {
  return /^\s*-\s/.test(line);
}

function parseProof(proof: string): Block[] {
  const rawLines = proof.split("\n");
  const blocks: Block[] = [];
  let buffer: string[] = [];

  function flush() {
    if (buffer.length) {
      blocks.push({ type: "paragraph", text: buffer.join(" ").replace(/\s+/g, " ").trim() });
      buffer = [];
    }
  }

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();
    const next = rawLines[i + 1];

    if (trimmed && next !== undefined && isHeadingUnderline(next)) {
      flush();
      blocks.push({ type: "heading", text: trimmed });
      i++;
      continue;
    }

    if (!trimmed) {
      flush();
      continue;
    }

    if (isEquationLine(line)) {
      flush();
      blocks.push({ type: "equation", text: trimmed });
      continue;
    }

    if (isListStart(line)) {
      flush();
      buffer.push(trimmed);
      continue;
    }

    buffer.push(trimmed);
  }
  flush();

  return blocks.filter((b) => b.text.length > 0);
}

export function ProofBlock({ proof }: { proof: string }) {
  const blocks = parseProof(proof);

  return (
    <div className="overflow-x-auto rounded-lg border border-border-soft border-l-2 border-l-fuchsia-500/50 bg-bg p-4 font-mono text-[12.5px] leading-relaxed text-text-muted">
      {blocks.map((b, i) => {
        if (b.type === "heading") {
          return (
            <h4
              key={i}
              className={cn(
                "border-b border-border-soft pb-1.5 text-[13px] font-bold text-text",
                i === 0 ? "mb-3" : "mb-3 mt-6"
              )}
            >
              {b.text}
            </h4>
          );
        }
        if (b.type === "equation") {
          return (
            <p key={i} className="my-3 text-center font-semibold text-accent">
              {b.text}
            </p>
          );
        }
        return (
          <p key={i} className="mb-3 text-justify last:mb-0">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}
