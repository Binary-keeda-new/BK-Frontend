import type { LearnInfo } from "@/lib/engine/types";

export const matrixOperationsLearnInfo: LearnInfo = {
  whatIsIt: "A matrix is a 2D array — a grid of rows and columns. The same insert/delete/update operations from the 1D Array topic extend naturally to two dimensions.",
  whyUseful: "Matrices model grids, images, game boards, adjacency relationships, and tables of data — almost anything naturally arranged in rows and columns.",
  howItWorks: [
    "Insert Row shifts every row at or after the insertion point down by one, then writes the new row.",
    "Delete Row shifts every row after the deleted one up by one.",
    "Update Cell is a direct O(1) write to a specific (row, column) position.",
  ],
  limitations: ["Row insert/delete costs O(rows × cols) since every later row must be copied — column insert/delete would be even more expensive since every row needs its own shift."],
};
