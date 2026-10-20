import type { LearnInfo } from "@/lib/engine/types";

export const arrayLearnInfo: LearnInfo = {
  whatIsIt:
    "An array stores elements in contiguous memory so any index can be read or written in constant time. This visualizer models a dynamic array (like C++ vector, Python list, or Java ArrayList): a fixed-capacity block that reallocates and doubles when it fills up.",
  whyUseful:
    "Arrays give O(1) random access and are the building block for strings, matrices, hash tables, and most other data structures.",
  howItWorks: [
    "Elements live in a contiguous block of memory of size `capacity`, with `size` tracking how many slots are actually used.",
    "Reading or writing arr[i] is O(1) because the address is computed directly from the index.",
    "Inserting or deleting in the middle requires shifting every element after that position by one slot.",
    "When size would exceed capacity, a new, larger block (here, double the size) is allocated and every element is copied over.",
  ],
  limitations: [
    "Insertion or deletion at the beginning or middle is O(n) due to shifting.",
    "Growth is amortized O(1) per append, but any single growing append costs O(n) to copy.",
  ],
};
