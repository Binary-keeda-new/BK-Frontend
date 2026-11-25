import type { LearnInfo } from "@/lib/engine/types";

export const rotateMatrixLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an n×n square matrix of integers, rotate it 90 degrees clockwise in place — without allocating a second matrix. Every element must end up in its rotated position using only the original storage.",
    constraints: [
      "The matrix must be square: rows == cols",
      "1 <= n <= 20",
      "-1000 <= matrix[i][j] <= 1000",
      "Rotation is performed in place using O(1) extra space",
    ],
    example: {
      input: "matrix = [[1,2,3],[4,5,6],[7,8,9]]",
      output: "[[7,4,1],[8,5,2],[9,6,3]]",
      explanation: "Transposing swaps the matrix across its main diagonal, then reversing every row completes the 90° clockwise rotation.",
    },
  },
  whatIsIt: "Rotating a square matrix 90° clockwise without allocating a second matrix — every element ends up in its rotated position using only the original storage.",
  whyUseful: "Image rotation, board-game transformations, and any grid-based UI that needs to spin its layout all reduce to this exact operation.",
  howItWorks: [
    "Transpose the matrix: swap element (i, j) with (j, i) for every pair above the main diagonal — this flips the matrix across that diagonal.",
    "After the transpose, each row still holds the right values but in reverse order relative to a clockwise rotation.",
    "Reverse every row in place — combined with the transpose, this produces exactly a 90° clockwise rotation.",
    "Both steps work entirely within the original array: the transpose swaps pairs, and the row reversal swaps pairs again, so no second matrix is ever needed.",
  ],
  limitations: ["Only works for a SQUARE matrix (rows = columns) when done fully in place — a rectangular matrix's rotated dimensions don't match its original storage shape."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-rotate-matrix-90" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Transpose, then reverse every row, to rotate 90° clockwise</text>
  <text x="30" y="40" font-size="11" fill="var(--text-muted)">original</text>
  <rect x="30" y="48" width="38" height="38" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="49" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="72" y="48" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="91" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="114" y="48" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="133" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <rect x="30" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="49" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="72" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="91" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="114" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="133" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  <rect x="30" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="49" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="72" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="91" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="114" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="133" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <path d="M170,110 L260,110" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-rotate-matrix-90)" />
  <text x="175" y="98" font-size="12" fill="var(--text-secondary)">90° CW</text>
  <text x="330" y="40" font-size="11" fill="var(--text-muted)">rotated</text>
  <rect x="330" y="48" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="349" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="372" y="48" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="391" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="414" y="48" width="38" height="38" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="433" y="67" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="330" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="349" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="372" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="391" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="414" y="90" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="433" y="109" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="330" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="349" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <rect x="372" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="391" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  <rect x="414" y="132" width="38" height="38" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="433" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <text x="480" y="60" font-size="12" fill="var(--text-secondary)">top-left corner</text>
  <text x="480" y="75" font-size="12" fill="var(--text-secondary)">moves to top-right</text>
</svg>`,
};
