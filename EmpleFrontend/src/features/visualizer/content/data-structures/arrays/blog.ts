import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const arrayMemoryBlogQuiz: QuizQuestion[] = [
  {
    question: "In a 1-D array, consecutive elements are stored in memory...",
    options: [
      "In contiguous locations, each one offset from the previous by the size of one element",
      "In random, scattered locations chosen by the operating system",
      "In reverse order, from the last element to the first",
      "Always exactly 4 bytes apart, no matter the element's data type",
    ],
    answerIndex: 0,
    explanation:
      "Arrays get O(1) random access precisely because elements sit back-to-back in memory, each slot is exactly sizeof(type) bytes after the previous one.",
  },
  {
    question:
      "int A[10]; base address of A is 2000, and sizeof(int) = 4 bytes. What is the address of A[6]?",
    options: ["2024", "2006", "2028", "2018"],
    answerIndex: 0,
    explanation: "Address(A[i]) = Base + i × size = 2000 + 6 × 4 = 2024.",
  },
  {
    question: "Which formula correctly gives the address of a 1-D array element A[i]?",
    options: [
      "Base + i × size",
      "Base × i + size",
      "Base + i / size",
      "Base − i × size",
    ],
    answerIndex: 0,
    explanation: "Every element is `i` slots past the base, and each slot is `size` bytes wide, so the offset is i × size.",
  },
  {
    question: "Why must a 2-D array be mapped onto linear memory before it can be stored?",
    options: [
      "Physical memory is addressed linearly (1-D), there's no native way to address it by two independent indices",
      "Because 2-D arrays are always too large to fit in memory",
      "Because compilers are unable to read two index values at once",
      "Because row-major order always runs faster than column-major order",
    ],
    answerIndex: 0,
    explanation:
      "RAM is just one long strip of addressable bytes. A matrix's rows and columns are a logical view, the compiler has to flatten that view into a single linear sequence, that's exactly what row-major/column-major order defines.",
  },
  {
    question: "In row-major order, a 2-D array is stored by...",
    options: [
      "Placing all elements of row 0 first, then all of row 1, then row 2, and so on",
      "Placing all elements of column 0 first, then all of column 1, then column 2",
      "Storing elements in a random order decided by the compiler",
      "Interleaving rows and columns one element at a time",
    ],
    answerIndex: 0,
    explanation:
      "Row-major (used by C, C++, Java, Python/NumPy by default) walks row by row, finishing an entire row before moving to the next.",
  },
  {
    question: "In column-major order, which elements end up next to each other in memory?",
    options: [
      "Elements of the same column, across every row",
      "Elements of the same row, across every column",
      "Elements that happen to have equal values",
      "Elements chosen by the programmer at runtime",
    ],
    answerIndex: 0,
    explanation:
      "Column-major (used by Fortran, MATLAB, R) walks straight down a column before moving on to the next column.",
  },
  {
    question:
      "A 2-D array A[4][5] (4 rows, 5 columns) of int (4 bytes) is stored in row-major order starting at base address 1000. What is the address of A[2][3]?",
    options: ["1052", "1048", "1060", "1040"],
    answerIndex: 0,
    explanation:
      "Row-major: Address = Base + (i × cols + j) × size = 1000 + (2 × 5 + 3) × 4 = 1000 + 13 × 4 = 1052.",
  },
  {
    question:
      "The same array A[4][5] of int (4 bytes), base address 1000, is instead stored in column-major order. What is the address of A[2][3]?",
    options: ["1056", "1052", "1044", "1060"],
    answerIndex: 0,
    explanation:
      "Column-major: Address = Base + (j × rows + i) × size = 1000 + (3 × 4 + 2) × 4 = 1000 + 14 × 4 = 1056.",
  },
  {
    question:
      "The row-major formula Base + (i × C + j) × size and the column-major formula Base + (j × R + i) × size depend respectively on...",
    options: [
      "The number of columns (C) for row-major, and the number of rows (R) for column-major",
      "The number of rows (R) for row-major, and the number of columns (C) for column-major",
      "Only the base address, the number of rows and columns never matter",
      "Only the element size, rows and columns are irrelevant to both",
    ],
    answerIndex: 0,
    explanation:
      "Row-major needs to know how many columns make up one full row before jumping to the next row; column-major needs to know how many rows make up one full column, that's the one dimension each formula must be told.",
  },
  {
    question:
      "How many total bytes does a 2-D array A[6][8] of double (8 bytes each) occupy, regardless of row-major or column-major order?",
    options: ["384", "336", "288", "480"],
    answerIndex: 0,
    explanation:
      "Total size = rows × cols × size = 6 × 8 × 8 = 384 bytes. Storage order changes the layout, not the total space used.",
  },
];
