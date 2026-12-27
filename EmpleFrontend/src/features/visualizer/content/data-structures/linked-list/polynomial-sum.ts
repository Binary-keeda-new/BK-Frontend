import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { polynomialSumCode, buildPolynomialSumTrace } from "@/features/visualizer/lib/linked-list-algo-trace";

const FILE_NAME = { c: "polynomial.c", cpp: "polynomial.cpp", java: "Main.java", python: "polynomial.py" };

const quizFor = () => [
  {
    question: "In a linked-list polynomial, each node typically stores:",
    options: ["A coefficient and an exponent", "Only a coefficient", "Only an exponent", "A row and column index"],
    answerIndex: 0,
    explanation: "A term like 5x^2 needs both pieces: the coefficient (5) and the exponent (2).",
  },
  {
    question: "Why are polynomial lists kept sorted by exponent?",
    options: [
      "So like terms line up, letting addition proceed like a merge of two sorted lists",
      "So the coefficients are always increasing",
      "It's just a convention, it has no effect on the algorithm",
      "So the list can be searched with binary search",
    ],
    answerIndex: 0,
    explanation: "Consistent ordering means the addition algorithm can walk both lists in lockstep, comparing exponents directly.",
  },
  {
    question: "When both current terms share the same exponent, what happens?",
    options: [
      "Their coefficients are added into one term, dropped entirely if the sum is 0",
      "Both terms are kept unchanged",
      "Their coefficients are multiplied",
      "Both terms are always discarded",
    ],
    answerIndex: 0,
    explanation: "Like terms combine by adding coefficients, exactly like ordinary polynomial algebra.",
  },
  {
    question: "When the two current terms have DIFFERENT exponents, what happens?",
    options: [
      "The term with the exponent that comes first in order is copied through, and only that list's pointer advances",
      "Both exponents are added together",
      "Both terms are skipped",
      "The algorithm stops",
    ],
    answerIndex: 0,
    explanation: "An unmatched term has nothing to combine with yet, it's copied as-is, same logic as merging two sorted lists.",
  },
  {
    question: "What is the time complexity of adding two polynomials of length m and n?",
    options: ["O(m+n)", "O(m*n)", "O(m^2+n^2)", "O(log(m+n))"],
    answerIndex: 0,
    explanation: "Each term from both polynomials is visited at most once, the same shape as a sorted-list merge.",
  },
];

const matchFor = () => [
  { id: "term", term: "Term", definition: "One node: a (coefficient, exponent) pair" },
  { id: "liketerms", term: "Like terms", definition: "Two terms sharing the same exponent, combined by adding coefficients" },
  { id: "cancel", term: "Cancellation", definition: "When combined coefficients sum to 0, the term is dropped entirely" },
  { id: "sortedexp", term: "Sorted by exponent", definition: "Keeps both polynomials aligned so addition can proceed like a merge" },
];

export const polynomialSumContent: TopicContent = {
  fileName: FILE_NAME,
  code: { c: polynomialSumCode("c"), cpp: polynomialSumCode("cpp"), java: polynomialSumCode("java"), python: polynomialSumCode("python") },
  pipeline: { c: buildPolynomialSumTrace("c"), cpp: buildPolynomialSumTrace("cpp"), java: buildPolynomialSumTrace("java"), python: buildPolynomialSumTrace("python") },
  problemStatement:
    "Given two polynomials represented as linked lists of (coefficient, exponent) terms sorted by exponent, compute their sum as a new linked list, combining like terms.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(m + n)",
    space: "O(m + n) worst case",
    explanation:
      "Adding two polynomials walks both term lists in lockstep, exactly like merging two sorted lists, comparing exponents instead of plain values. Each term from both inputs is visited exactly once.",
    proof:
      "The main loop runs until both lists are exhausted, at most m+n iterations, each doing O(1) comparison and term-construction work, O(m+n) time. Up to one new result node is allocated per input term, O(m+n) space in the worst case (fewer if terms cancel out).",
  },

  arrayLabel: "Linked List",
};
