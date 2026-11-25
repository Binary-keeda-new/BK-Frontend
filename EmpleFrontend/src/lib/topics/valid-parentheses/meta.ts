import type { LearnInfo } from "@/lib/engine/types";

export const validParenthesesLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a string made up of the bracket characters '(', ')', '[', ']', '{', and '}', determine whether the brackets are balanced: every closing bracket must match the type of the most recently opened, still-unclosed bracket, and every opener must eventually be closed.",
    constraints: [
      "1 <= string length <= 20 characters (the visualizer caps input at 20 so the stack stays readable).",
      "Only '(', ')', '[', ']', '{', and '}' are treated as bracket characters; any other character is simply skipped rather than treated as invalid.",
      "The string must contain at least one character.",
      "Brackets must close in last-opened-first-closed (LIFO) order.",
    ],
    example: {
      input: "{[()]}",
      output: "true (valid)",
      explanation: "Each closer matches the most recently pushed, still-open opener — '(' with ')', then '[' with ']', then '{' with '}' — leaving the stack empty.",
    },
  },
  whatIsIt:
    "A classic stack problem: given a string of brackets (), [], {}, determine whether every opener has a matching, correctly-nested closer.",
  whyUseful:
    "This exact pattern — push on one kind of token, pop-and-check on its counterpart — shows up constantly: matching HTML/XML tags, validating nested function calls, parsing expressions, and balancing syntax in a compiler.",
  howItWorks: [
    "Walk the string left to right.",
    "On an opening bracket, push it onto a stack.",
    "On a closing bracket, check the stack's top: if it's the matching opener, pop it; otherwise the string is invalid immediately.",
    "After the full scan, the string is valid only if the stack ended up empty — a non-empty stack means some opener was never closed.",
  ],
  limitations: ["This implementation only recognizes (), [], {} — any other character is simply skipped rather than treated as invalid."],
  diagram: `<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-valid-parentheses" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Scanning "{[()]}" — at index 3 ('(' closer), the stack holds { [ (</text>
  <g font-family="monospace" font-size="15" text-anchor="middle" dominant-baseline="middle">
    <rect x="10" y="30" width="36" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="28" y="48" fill="var(--text-primary)">{</text>
    <rect x="50" y="30" width="36" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="68" y="48" fill="var(--text-primary)">[</text>
    <rect x="90" y="30" width="36" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="108" y="48" fill="var(--text-primary)">(</text>
    <rect x="130" y="30" width="36" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="148" y="48" fill="var(--text-primary)">)</text>
    <rect x="170" y="30" width="36" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="188" y="48" fill="var(--text-primary)">]</text>
    <rect x="210" y="30" width="36" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="228" y="48" fill="var(--text-primary)">}</text>
  </g>
  <text x="148" y="80" font-family="system-ui, sans-serif" font-size="11" fill="var(--accent-cyan)" text-anchor="middle">current char</text>
  <line x1="148" y1="66" x2="148" y2="92" stroke="var(--accent-cyan)" stroke-width="1.5" />
  <text x="340" y="30" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Stack (bottom → top)</text>
  <g font-family="monospace" font-size="15" text-anchor="middle" dominant-baseline="middle">
    <rect x="340" y="140" width="46" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="363" y="159" fill="var(--text-primary)">{</text>
    <rect x="340" y="100" width="46" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="363" y="119" fill="var(--text-primary)">[</text>
    <rect x="340" y="60" width="46" height="36" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="363" y="79" fill="var(--text-primary)">(</text>
  </g>
  <path d="M 150 50 C 260 50, 300 78, 338 78" fill="none" stroke="var(--accent-cyan)" stroke-width="1.5" marker-end="url(#arrow-valid-parentheses)" />
  <text x="460" y="79" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-cyan)">')' matches top '(' → pop</text>
  <text x="460" y="150" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Stack empties fully by the end →</text>
  <text x="460" y="168" font-family="system-ui, sans-serif" font-size="12" fill="var(--accent-green)">"{[()]}" is valid</text>
</svg>`,
};
