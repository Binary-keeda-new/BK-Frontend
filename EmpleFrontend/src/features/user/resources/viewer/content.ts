/**
 * Turns the interview-question data into blocks for the document viewer. It only recognises the
 * markup those files use; everything else is shown exactly as written.
 */
import type { InterviewQuestion } from "../types/interviewQuestion";

export type Inline = { kind: "text"; text: string } | { kind: "code"; text: string } | { kind: "bold" | "italic"; children: Inline[] };

export type Block =
  | { kind: "heading"; inline: Inline[] }
  | { kind: "para"; indent: number; inline: Inline[] }
  | { kind: "item"; indent: number; marker: string; inline: Inline[] }
  | { kind: "code"; indent: number; lang: string; lines: string[] }
  | { kind: "table"; indent: number; header: Inline[][]; rows: Inline[][][] }
  | { kind: "image"; src: string; caption: string }
  | { kind: "space" };

export function parseInline(text: string): Inline[] {
  // Code first, so asterisks inside it are never read as emphasis.
  const pattern = /`([^`]+)`|\*\*([\s\S]+?)\*\*|(?<![\w*])\*(?![\s*])([^*\n]+?)(?<!\s)\*(?![\w*])/g;
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: "code", text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: "bold", children: parseInline(m[2]) });
    else out.push({ kind: "italic", children: parseInline(m[3]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

const cells = (line: string) =>
  line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));
const indentOf = (line: string) => line.length - line.trimStart().length;
const boldMarks = (line: string) => line.replace(/`[^`]*`/g, "").split("**").length - 1;

export function parseAnswer(answer: string): Block[] {
  const lines = answer.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const indent = indentOf(line);
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith("```"); i++) {
        code.push(lines[i].slice(Math.min(indent, indentOf(lines[i]))));
      }
      blocks.push({ kind: "code", indent, lang: trimmed.slice(3).trim(), lines: code });
      continue;
    }
    if (trimmed === "") {
      if (blocks.length && blocks[blocks.length - 1].kind !== "space") blocks.push({ kind: "space" });
      continue;
    }
    if (trimmed.startsWith("|") && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1] ?? "")) {
      const header = cells(line).map(parseInline);
      const rows: Inline[][][] = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith("|"); i++) {
        // A note written after the closing pipe ("← must exist in BRANCH") stays in the last cell.
        const row = cells(lines[i]);
        if (row.length > header.length) row.splice(header.length - 1, row.length, row.slice(header.length - 1).join("  "));
        rows.push(row.map(parseInline));
      }
      i--;
      blocks.push({ kind: "table", indent, header, rows });
      continue;
    }
    const image = trimmed.match(/^\[\[IMAGE:(.+)\]\]$/);
    if (image) {
      const [src, caption = ""] = image[1].split("|").map((part) => part.trim());
      blocks.push({ kind: "image", src, caption });
      continue;
    }
    // A sentence that the source wraps inside bold text is one paragraph, not two broken ones.
    while (boldMarks(line) % 2 === 1 && i + 1 < lines.length && lines[i + 1].trim() !== "") line += ` ${lines[++i].trim()}`;
    const text = line.trim();

    const item = text.match(/^(-|\d+[.)])\s+([\s\S]*)$/);
    if (item) {
      blocks.push({ kind: "item", indent, marker: item[1] === "-" ? "•" : item[1], inline: parseInline(item[2]) });
      continue;
    }
    const heading = text.match(/^#{1,6}\s+(.*)$/) ?? text.match(/^\*\*([^*]+:)\*\*$/);
    if (heading) {
      blocks.push({ kind: "heading", inline: parseInline(heading[1]) });
      continue;
    }
    blocks.push({ kind: "para", indent, inline: parseInline(text) });
  }
  while (blocks[blocks.length - 1]?.kind === "space") blocks.pop();
  return blocks;
}

/** Question index search: digits match the question number, anything else the title. */
export function searchQuestions(questions: InterviewQuestion[], query: string) {
  const entries = questions.map((question, index) => ({ number: index + 1, title: question.question }));
  const wanted = query.trim().toLowerCase();
  if (!wanted) return entries;
  const digits = wanted.match(/^(?:q\s*)?#?(\d+)\.?$/)?.[1];
  return entries.filter((entry) =>
    digits ? String(entry.number).startsWith(digits) : entry.title.toLowerCase().includes(wanted));
}

/** One piece that must stay on a single page. */
export type Unit =
  | { kind: "question"; number: number; text: string; companies: string[] }
  | { kind: "label"; text: string }
  | { kind: "note"; text: string }
  | { kind: "images"; images: { src: string; caption: string; alt: string }[] }
  | { kind: "code"; indent: number; lang: string; lines: string[]; first: boolean; last: boolean }
  | { kind: "table"; indent: number; header: Inline[][]; rows: Inline[][][] }
  | Exclude<Block, { kind: "code" | "table" | "image" }>;

/** How much of a code block or table goes into one piece; phone pages hold less. */
export const PIECES = { wide: { code: 10, rows: 6, images: 2 }, narrow: { code: 8, rows: 3, images: 1 } };

/** Long code and tables are cut into page-sized pieces; tables repeat their header. */
export function buildUnits(questions: InterviewQuestion[], note: string, piece = PIECES.wide): Unit[] {
  const units: Unit[] = [{ kind: "note", text: note }];
  questions.forEach((question, index) => {
    units.push({ kind: "question", number: index + 1, text: question.question, companies: question.companies });
    units.push({ kind: "label", text: "Solution" });
    let images = 0;
    const alt = () => `${question.question} image ${++images}`;
    for (const block of parseAnswer(question.answer)) {
      if (block.kind === "code") {
        for (let at = 0; at < Math.max(block.lines.length, 1); at += piece.code) {
          units.push({ ...block, lines: block.lines.slice(at, at + piece.code), first: at === 0, last: at + piece.code >= block.lines.length });
        }
      } else if (block.kind === "table") {
        for (let at = 0; at < Math.max(block.rows.length, 1); at += piece.rows) {
          units.push({ ...block, rows: block.rows.slice(at, at + piece.rows) });
        }
      } else if (block.kind === "image") {
        units.push({ kind: "images", images: [{ src: block.src, caption: block.caption, alt: alt() }] });
      } else {
        units.push(block);
      }
    }
    const sources = question.imageUrls ?? (question.imageUrl ? [question.imageUrl] : []);
    for (let at = 0; at < sources.length; at += piece.images) {
      units.push({
        kind: "images",
        images: sources.slice(at, at + piece.images).map((src, i) => ({ src, caption: question.imageCaptions?.[at + i] ?? "", alt: alt() })),
      });
    }
  });
  return units;
}

/** Headings, question titles and labels are not left alone at the foot of a page. */
export const keepsWithNext = (unit: Unit) => unit.kind === "question" || unit.kind === "label" || unit.kind === "heading";

/** Fills pages in order. Returns the unit indexes of every page. */
export function paginate(heights: number[], keep: boolean[], pageHeight: number): number[][] {
  const pages: number[][] = [];
  let page: number[] = [];
  let used = 0;
  for (let i = 0; i < heights.length; ) {
    // A run of "keep with next" units moves together with the unit that follows it.
    let end = i;
    while (keep[end] && end + 1 < heights.length) end++;
    let group = 0;
    for (let j = i; j <= end; j++) group += heights[j];
    if (page.length && used + group > pageHeight) {
      pages.push(page);
      page = [];
      used = 0;
    }
    if (group > pageHeight) end = i; // too tall to keep together
    for (; i <= end; i++) {
      if (page.length && used + heights[i] > pageHeight) {
        pages.push(page);
        page = [];
        used = 0;
      }
      page.push(i);
      used += heights[i];
    }
  }
  if (page.length) pages.push(page);
  return pages;
}
