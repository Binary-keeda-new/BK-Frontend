import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { sumCode, buildSumTrace } from "@/features/visualizer/lib/array-trace";

export const sumOfArrayContent: TopicContent = {
  fileName: { c: "sum.c", cpp: "sum.cpp", java: "Main.java", python: "sum.py" },
  code: sumCode,
  pipeline: {
    c: buildSumTrace("c"),
    cpp: buildSumTrace("cpp"),
    java: buildSumTrace("java"),
    python: buildSumTrace("python"),
  },

  problemStatement:
    "Given an array of integers, compute the sum of all its elements. Walk through the array once, adding each element to a running total that starts at 0, and report the total once every element has been visited.",

  quiz: {
    c: [
      {
        question: "Why must the running total `sum` be initialized to 0 before the loop starts?",
        options: [
          "Because adding to an uninitialized variable would accumulate garbage left over in memory instead of a clean total",
          "C requires every variable to start at 0 by law",
          "It makes the loop run faster",
          "It has no effect either way",
        ],
        answerIndex: 0,
        explanation: "sum = 0 gives the accumulator a known starting point; without it, sum would hold whatever garbage value happened to be in that memory before, and the first addition would be wrong.",
      },
      {
        question: "What is the time complexity of summing an array of n elements with a single loop?",
        options: ["O(n)", "O(1)", "O(n^2)", "O(log n)"],
        answerIndex: 0,
        explanation: "Each of the n elements is added to the total exactly once, so the total work scales linearly with n.",
      },
      {
        question: "Could you compute the sum without a loop variable `i`, e.g. using a library function?",
        options: [
          "Yes, many languages offer a built-in reduce/sum function that does the same O(n) accumulation internally",
          "No, summing always requires manual indexing",
          "Only in Python",
          "Only if the array is sorted",
        ],
        answerIndex: 0,
        explanation: "Built-ins like Python's sum() or C++'s std::accumulate do the exact same accumulation loop internally, they just hide the loop from view.",
      },
      {
        question: "arr = {4, 2, 7, 1, 9}. What does this program print?",
        options: ["23", "22", "9", "5"],
        answerIndex: 0,
        explanation: "4 + 2 + 7 + 1 + 9 = 23.",
      },
      {
        question: "What should the sum of an empty array (size 0) be, and why?",
        options: [
          "0, the loop body never executes, so sum stays at its initial value",
          "Undefined behavior in every case",
          "1, since multiplication's identity is used instead",
          "It must crash the program",
        ],
        answerIndex: 0,
        explanation: "With size 0, the loop condition i < 0 is false immediately, so sum never changes from its initialized value of 0, exactly the mathematically correct sum of no elements.",
      },
    ],
    cpp: [
      {
        question: "Why must the running total `sum` be initialized to 0 before the loop starts?",
        options: [
          "Because adding to an uninitialized variable would accumulate garbage left over in memory instead of a clean total",
          "C++ requires every variable to start at 0 by law",
          "It makes the loop run faster",
          "It has no effect either way",
        ],
        answerIndex: 0,
        explanation: "sum = 0 gives the accumulator a known starting point; without it, sum would hold whatever garbage value happened to be in that memory before, and the first addition would be wrong.",
      },
      {
        question: "What is the time complexity of summing an array of n elements with a single loop?",
        options: ["O(n)", "O(1)", "O(n^2)", "O(log n)"],
        answerIndex: 0,
        explanation: "Each of the n elements is added to the total exactly once, so the total work scales linearly with n.",
      },
      {
        question: "What does std::accumulate(arr, arr + n, 0) do, compared to the hand-written loop here?",
        options: [
          "Exactly the same O(n) accumulation, just performed inside a standard library function instead of a visible loop",
          "It sorts the array first",
          "It only works on floating point numbers",
          "It is O(1) because it's a library call",
        ],
        answerIndex: 0,
        explanation: "std::accumulate still visits every element once internally, it's the same algorithm, just packaged as a reusable function.",
      },
      {
        question: "arr = {4, 2, 7, 1, 9}. What does this program print?",
        options: ["23", "22", "9", "5"],
        answerIndex: 0,
        explanation: "4 + 2 + 7 + 1 + 9 = 23.",
      },
      {
        question: "What should the sum of an empty array (size 0) be, and why?",
        options: [
          "0, the loop body never executes, so sum stays at its initial value",
          "Undefined behavior in every case",
          "1, since multiplication's identity is used instead",
          "It must crash the program",
        ],
        answerIndex: 0,
        explanation: "With size 0, the loop condition i < 0 is false immediately, so sum never changes from its initialized value of 0, exactly the mathematically correct sum of no elements.",
      },
    ],
    java: [
      {
        question: "Why must the running total `sum` be initialized to 0 before the loop starts?",
        options: [
          "Because adding to an uninitialized variable would accumulate garbage left over in memory instead of a clean total",
          "Java requires every variable to start at 0 by law",
          "It makes the loop run faster",
          "It has no effect either way",
        ],
        answerIndex: 0,
        explanation: "sum = 0 gives the accumulator a known starting point; without it, the first addition would be undefined.",
      },
      {
        question: "What is the time complexity of summing an array of n elements with a single loop?",
        options: ["O(n)", "O(1)", "O(n^2)", "O(log n)"],
        answerIndex: 0,
        explanation: "Each of the n elements is added to the total exactly once, so the total work scales linearly with n.",
      },
      {
        question: "What does Arrays.stream(arr).sum() do, compared to the hand-written loop here?",
        options: [
          "Exactly the same O(n) accumulation, just expressed with Java's Stream API instead of an explicit loop",
          "It sorts the array first",
          "It runs in O(1) because streams are lazy",
          "It only works for arrays of size 5",
        ],
        answerIndex: 0,
        explanation: "The stream still has to visit every element once to add it to the total, same algorithm, different syntax.",
      },
      {
        question: "arr = {4, 2, 7, 1, 9}. What does this program print?",
        options: ["23", "22", "9", "5"],
        answerIndex: 0,
        explanation: "4 + 2 + 7 + 1 + 9 = 23.",
      },
      {
        question: "What should the sum of an empty array (size 0) be, and why?",
        options: [
          "0, the loop body never executes, so sum stays at its initial value",
          "Undefined behavior in every case",
          "1, since multiplication's identity is used instead",
          "It must crash the program",
        ],
        answerIndex: 0,
        explanation: "With size 0, the loop condition i < 0 is false immediately, so sum never changes from its initialized value of 0, exactly the mathematically correct sum of no elements.",
      },
    ],
    python: [
      {
        question: "Why must the running total `total` be initialized to 0 before the loop starts?",
        options: [
          "Because adding to an undefined name first would raise a NameError, and a clean total needs a known starting point",
          "Python requires every variable to start at 0 by law",
          "It makes the loop run faster",
          "It has no effect either way",
        ],
        answerIndex: 0,
        explanation: "total = 0 gives the accumulator a known starting point; without it, referencing total before assignment would simply crash.",
      },
      {
        question: "What is the time complexity of summing an array of n elements with a single loop?",
        options: ["O(n)", "O(1)", "O(n^2)", "O(log n)"],
        answerIndex: 0,
        explanation: "Each of the n elements is added to the total exactly once, so the total work scales linearly with n.",
      },
      {
        question: "What does Python's built-in sum(arr) do, compared to the hand-written loop here?",
        options: [
          "Exactly the same O(n) accumulation, just implemented in C inside the interpreter instead of a visible Python loop",
          "It sorts the array first",
          "It runs in O(1) because it's built-in",
          "It only works on tuples",
        ],
        answerIndex: 0,
        explanation: "sum() still visits every element once internally, it's just a faster, pre-written version of the same loop.",
      },
      {
        question: "arr = [4, 2, 7, 1, 9]. What does this program print?",
        options: ["23", "22", "9", "5"],
        answerIndex: 0,
        explanation: "4 + 2 + 7 + 1 + 9 = 23.",
      },
      {
        question: "What should the sum of an empty list be, and why?",
        options: [
          "0, the loop body never executes, so total stays at its initial value",
          "Undefined behavior in every case",
          "It must raise an exception",
          "1, since multiplication's identity is used instead",
        ],
        answerIndex: 0,
        explanation: "With an empty list, range(len(arr)) produces no values, so the loop body never runs and total stays 0, exactly the mathematically correct sum of no elements.",
      },
    ],
  },

  match: {
    c: [
      { id: "accumulator", term: "Accumulator", definition: "A variable (like sum) that collects a running result across iterations of a loop" },
      { id: "init", term: "sum = 0", definition: "Seeds the accumulator with a known starting value before any additions happen" },
      { id: "onepass", term: "Single pass", definition: "Visiting each element exactly once to compute the result, rather than scanning multiple times" },
      { id: "linear", term: "O(n) time", definition: "Work grows proportionally with the number of elements, since each is touched once" },
      { id: "constant", term: "O(1) space", definition: "Only one extra variable (sum) is needed, regardless of how large the array is" },
      { id: "printf", term: 'printf("%d\\n", sum);', definition: "Prints the final accumulated total after the loop finishes" },
    ],
    cpp: [
      { id: "accumulator", term: "Accumulator", definition: "A variable (like sum) that collects a running result across iterations of a loop" },
      { id: "init", term: "sum = 0", definition: "Seeds the accumulator with a known starting value before any additions happen" },
      { id: "onepass", term: "Single pass", definition: "Visiting each element exactly once to compute the result, rather than scanning multiple times" },
      { id: "linear", term: "O(n) time", definition: "Work grows proportionally with the number of elements, since each is touched once" },
      { id: "constant", term: "O(1) space", definition: "Only one extra variable (sum) is needed, regardless of how large the array is" },
      { id: "coutop", term: "cout << sum << endl;", definition: "Streams the final accumulated total to the console after the loop finishes" },
    ],
    java: [
      { id: "accumulator", term: "Accumulator", definition: "A variable (like sum) that collects a running result across iterations of a loop" },
      { id: "init", term: "sum = 0", definition: "Seeds the accumulator with a known starting value before any additions happen" },
      { id: "onepass", term: "Single pass", definition: "Visiting each element exactly once to compute the result, rather than scanning multiple times" },
      { id: "linear", term: "O(n) time", definition: "Work grows proportionally with the number of elements, since each is touched once" },
      { id: "constant", term: "O(1) space", definition: "Only one extra variable (sum) is needed, regardless of how large the array is" },
      { id: "println", term: "System.out.println(sum);", definition: "Prints the final accumulated total after the loop finishes" },
    ],
    python: [
      { id: "accumulator", term: "Accumulator", definition: "A variable (like total) that collects a running result across iterations of a loop" },
      { id: "init", term: "total = 0", definition: "Seeds the accumulator with a known starting value before any additions happen" },
      { id: "onepass", term: "Single pass", definition: "Visiting each element exactly once to compute the result, rather than scanning multiple times" },
      { id: "linear", term: "O(n) time", definition: "Work grows proportionally with the number of elements, since each is touched once" },
      { id: "constant", term: "O(1) space", definition: "Only one extra variable (total) is needed, regardless of how large the array is" },
      { id: "builtin", term: "sum(arr)", definition: "Python's built-in shortcut for the exact same accumulation loop" },
    ],
  },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Summing an array visits each of the n elements exactly once, doing a constant amount of work (one addition) per element, so the total time grows linearly with n: O(n). No extra storage is needed beyond the accumulator itself, one variable regardless of how large the array gets, so the space usage is constant: O(1).",
    proof:
      "Let T(n) be the number of additions performed summing an array of n elements.\n\n" +
      "The loop runs exactly n times (i = 0 to n-1), and each iteration performs exactly one addition (sum = sum + arr[i]), so T(n) = n, which is O(n).\n\n" +
      "No auxiliary data structure grows with n, only the single accumulator variable `sum` (or `total`) and the loop counter `i` exist throughout, both O(1) in size, so the space complexity is O(1).\n\n" +
      "This is optimal: any correct algorithm must inspect every element at least once (otherwise an unseen element could change the true sum), so O(n) is also a lower bound, summing cannot be done faster than linear time in the general case.",
  },
};
