import type { LearnInfo } from "@/lib/engine/types";

export const matrixOperationsLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a 2D matrix of integers, support three operations on it directly: insert a new row at a given position, delete an existing row, and overwrite the value stored at a specific (row, column) cell. Each operation mutates the stored matrix and must keep every row the same length.",
    constraints: [
      "1 <= rows, cols <= 20",
      "0 <= rowIndex <= rows for Insert Row, 0 <= rowIndex < rows for Delete Row",
      "A newly inserted row must contain exactly cols values",
      "0 <= row < rows and 0 <= col < cols for Update Cell",
      "-1000 <= value <= 1000",
    ],
    example: {
      input: "matrix = [[1,2,3],[4,5,6],[7,8,9]], Insert Row at index 1 with values [10, 11, 12]",
      output: "[[1,2,3],[10,11,12],[4,5,6],[7,8,9]]",
      explanation: "Rows 1 and 2 shift down by one to make room, then the new row [10, 11, 12] is written into the freed slot at index 1.",
    },
  },
  whatIsIt: "A matrix is a 2D array — a grid of rows and columns. The same insert/delete/update operations from the 1D Array topic extend naturally to two dimensions.",
  whyUseful: "Matrices model grids, images, game boards, adjacency relationships, and tables of data — almost anything naturally arranged in rows and columns.",
  howItWorks: [
    "Insert Row shifts every row at or after the insertion point down by one, opening a gap, then writes the new row into that gap.",
    "Delete Row shifts every row after the deleted one up by one to close the gap it leaves behind.",
    "Update Cell is a direct O(1) write to a specific (row, column) position — no shifting of any other cell is needed.",
    "Because rows are stored contiguously, any row-level change touches every later row, while a single-cell update only ever touches one.",
  ],
  limitations: ["Row insert/delete costs O(rows × cols) since every later row must be copied — column insert/delete would be even more expensive since every row needs its own shift."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-matrix-ops" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="20" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Insert [10, 11, 12] at row index 1 — rows below shift down</text>
  <text x="20" y="48" font-size="10" fill="var(--text-muted)">row 0</text>
  <rect x="60" y="30" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="82" y="47" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">1</text>
  <rect x="108" y="30" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="130" y="47" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">2</text>
  <rect x="156" y="30" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="178" y="47" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <text x="20" y="97" font-size="10" fill="var(--text-muted)">row 1 (new)</text>
  <rect x="60" y="79" width="44" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="82" y="96" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <rect x="108" y="79" width="44" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="130" y="96" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">11</text>
  <rect x="156" y="79" width="44" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="178" y="96" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">12</text>
  <text x="20" y="146" font-size="10" fill="var(--text-muted)">row 2 (was row 1)</text>
  <rect x="60" y="128" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="82" y="145" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">4</text>
  <rect x="108" y="128" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="130" y="145" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">5</text>
  <rect x="156" y="128" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="178" y="145" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">6</text>
  <text x="20" y="195" font-size="10" fill="var(--text-muted)">row 3 (was row 2)</text>
  <rect x="60" y="177" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="82" y="194" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">7</text>
  <rect x="108" y="177" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="130" y="194" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">8</text>
  <rect x="156" y="177" width="44" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="178" y="194" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <path d="M250,96 C320,96 320,145 400,145" fill="none" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-matrix-ops)" />
  <text x="420" y="149" font-size="12" fill="var(--text-secondary)">shifted down</text>
  <path d="M250,145 C300,145 300,194 400,194" fill="none" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-matrix-ops)" />
  <text x="420" y="198" font-size="12" fill="var(--text-secondary)">shifted down</text>
</svg>`,
};
