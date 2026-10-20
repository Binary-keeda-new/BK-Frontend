import type { LearnInfo } from "@/lib/engine/types";

export const rotateMatrixLearnInfo: LearnInfo = {
  whatIsIt: "Rotating a square matrix 90° clockwise without allocating a second matrix — every element ends up in its rotated position using only the original storage.",
  whyUseful: "Image rotation, board-game transformations, and any grid-based UI that needs to spin its layout all reduce to this exact operation.",
  howItWorks: [
    "Transpose the matrix: swap element (i, j) with (j, i) for every pair above the diagonal — this flips the matrix across its main diagonal.",
    "Reverse every row — combined with the transpose, this produces exactly a 90° clockwise rotation.",
  ],
  limitations: ["Only works for a SQUARE matrix (rows = columns) when done fully in place — a rectangular matrix's rotated dimensions don't match its original storage shape."],
};
