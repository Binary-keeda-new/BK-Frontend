import type { LearnInfo } from "@/lib/engine/types";

export const allocatePagesLearnInfo: LearnInfo = {
  whatIsIt:
    "Given a sequence of books (each with a page count) and a number of students, assign each student a contiguous block of books so that the student who reads the most pages reads as few as possible.",
  whyUseful:
    "It's the canonical example of \"binary search on the answer\": instead of searching an array, you binary search over the space of possible ANSWERS (here, the minimum achievable maximum), using a cheap feasibility check at each guess.",
  howItWorks: [
    "The answer must be between max(pages) (one student per book extreme) and sum(pages) (one student gets everything).",
    "For a candidate max-pages-per-student, greedily walk the books: keep adding to the current student's pile until it would exceed the cap, then start a new student.",
    "If the number of students needed ≤ available students, the candidate is feasible — try a smaller cap.",
    "If not, the candidate is too tight — try a larger cap.",
    "Binary search converges on the smallest feasible cap.",
  ],
  limitations: ["Assumes books must stay in their given order (contiguous allocation) — reordering books isn't considered."],
};
