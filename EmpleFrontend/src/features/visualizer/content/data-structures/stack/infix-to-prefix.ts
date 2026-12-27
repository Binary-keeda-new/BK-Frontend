import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { infixToPrefixCode, buildInfixToPrefixTrace, POSTFIX_PREFIX_SAMPLE_EXPRESSIONS } from "@/features/visualizer/lib/expression-stack-trace";

const DEFAULT_EXPR = "A+B*(C-D)";

const quizFor = () => [
  {
    question: "What are the three phases of converting infix to prefix?",
    options: [
      "Swap '(' <-> ')' and reverse the string, run a postfix-style stack conversion on it (with a strict precedence rule), then reverse the result",
      "Just reverse the infix string, nothing else",
      "Run the exact same algorithm as infix-to-postfix with no changes at all",
      "Convert to postfix first, then sort the operators alphabetically",
    ],
    answerIndex: 0,
    explanation: "Prefix reuses the postfix machinery on a transformed string (reversed, with parentheses swapped), then reverses the intermediate result to land on the final prefix form.",
  },
  {
    question: "In the stack-conversion phase for prefix, operators are popped while the stacked operator's precedence is...",
    options: [
      "STRICTLY greater than the current operator's (not >=, unlike postfix conversion)",
      "Greater than or equal to, exactly like postfix",
      "Less than the current operator's",
      "Never popped at all",
    ],
    answerIndex: 0,
    explanation: "Using '>' instead of '>=' preserves the correct left-to-right association of equal-precedence operators once the whole process is reversed twice (once for the input, once for the output).",
  },
  {
    question: "Why must '(' and ')' be swapped before reversing the infix string?",
    options: [
      "Reversing a string without swapping would turn a '(' that opened a scope into a ')' that appears to close one, breaking the nesting logic",
      "It's a cosmetic step with no functional effect",
      "Swapping removes the need for a stack entirely",
      "Only ')' needs to be swapped, '(' stays the same",
    ],
    answerIndex: 0,
    explanation: "After reversal, what was an opening parenthesis on the left must still behave like an opening parenthesis (now on the right), swapping the symbols before reversing keeps the nesting consistent.",
  },
  {
    question: "infix = \"A+B*(C-D)\" converts to prefix as...",
    options: [
      "+A*B-CD",
      "AB+CD-*",
      "+-A B*CD",
      "A+B*C-D",
    ],
    answerIndex: 0,
    explanation: "Reading +A*B-CD as a tree: + applies to (A) and (*B(-CD)), i.e. A + (B * (C - D)), matching the original infix exactly.",
  },
  {
    question: "Why would a compiler or calculator ever prefer prefix over postfix notation?",
    options: [
      "Both are equally unambiguous and parenthesis-free; the choice is usually about evaluation order (prefix naturally evaluates left-to-right top-down, useful for some expression trees and Lisp-style languages)",
      "Prefix is always faster to evaluate than postfix",
      "Postfix cannot represent expressions with more than two operators",
      "Prefix requires no stack at all to evaluate",
    ],
    answerIndex: 0,
    explanation: "Prefix and postfix are mathematically equivalent in power, the choice is a matter of which representation fits the evaluator or language design better (Lisp's own syntax is essentially fully-parenthesized prefix).",
  },
];

const matchFor = () => [
  { id: "prefix", term: "Prefix", definition: "Operator before its operands, e.g. +AB, also called Polish notation" },
  { id: "swap", term: "Swap parentheses", definition: "Every '(' becomes ')' and vice versa, done before reversing" },
  { id: "strictpop", term: "Strict '>' precedence rule", definition: "Prefix's stack phase pops only on strictly higher precedence, not >=" },
  { id: "doublereverse", term: "Double reversal", definition: "The input is reversed once before conversion, the output is reversed once after" },
  { id: "reusepostfix", term: "Reuses postfix logic", definition: "The core stack loop is nearly identical to infix-to-postfix, just on transformed input" },
];

export const infixToPrefixContent: TopicContent = {
  fileName: { c: "infix_to_prefix.c", cpp: "infix_to_prefix.cpp", java: "Main.java", python: "infix_to_prefix.py" },
  code: {
    c: infixToPrefixCode("c", DEFAULT_EXPR),
    cpp: infixToPrefixCode("cpp", DEFAULT_EXPR),
    java: infixToPrefixCode("java", DEFAULT_EXPR),
    python: infixToPrefixCode("python", DEFAULT_EXPR),
  },
  pipeline: {
    c: buildInfixToPrefixTrace("c", DEFAULT_EXPR),
    cpp: buildInfixToPrefixTrace("cpp", DEFAULT_EXPR),
    java: buildInfixToPrefixTrace("java", DEFAULT_EXPR),
    python: buildInfixToPrefixTrace("python", DEFAULT_EXPR),
  },

  inputs: [
    {
      type: "select",
      key: "expr",
      label: "Infix Expression",
      defaultValue: DEFAULT_EXPR,
      options: POSTFIX_PREFIX_SAMPLE_EXPRESSIONS,
    },
  ],
  rebuild: (lang, values) => {
    const expr = String(values.expr ?? DEFAULT_EXPR);
    return { code: infixToPrefixCode(lang, expr), pipeline: buildInfixToPrefixTrace(lang, expr) };
  },

  problemStatement:
    "Given an infix expression like \"A+B*(C-D)\", convert it to prefix (Polish) notation: swap and reverse the string, run a stack-based postfix-style conversion with a strict precedence rule on it, then reverse that intermediate result to get the final prefix expression.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(n)",
    explanation:
      "Swapping parentheses and reversing the string are both single O(n) passes. The stack-conversion phase is the same amortized-linear argument as infix-to-postfix: every character causes at most one push, and every pushed symbol is popped at most once, so the total pop count across the run is bounded by n. The final reversal of the output is another O(n) pass. Four O(n) phases chained together is still O(n) overall.",
    proof:
      "Phase 1 (swap + reverse input): a single pass over n characters, O(n).\n\n" +
      "Phase 2 (stack conversion): identical amortized argument to postfix conversion, every symbol is pushed at most once (P(n) <= n) and popped at most once (Q(n) <= P(n) <= n), so this phase is O(n).\n\n" +
      "Phase 3 (reverse the intermediate output): another single pass, O(n).\n\n" +
      "Total: O(n) + O(n) + O(n) = O(n).\n\n" +
      "Space: the swapped/reversed copy of the input, the stack, and the output string are each at most n characters, so O(n) space overall.",
  },

  referenceTable: {
    c: {
      title: "Postfix vs Prefix Conversion",
      columns: ["Aspect", "Infix -> Postfix", "Infix -> Prefix"],
      rows: [
        ["Input preprocessing", "None, scan left to right as-is", "Swap '(' <-> ')', then reverse the string"],
        ["Pop-while condition", "precedence(top) >= precedence(current)", "precedence(top) > precedence(current) (strict)"],
        ["Output preprocessing", "None needed", "Reverse the intermediate result at the end"],
        ["Result for A+B*(C-D)", "ABCD-*+", "+A*B-CD"],
      ],
    },
    cpp: {
      title: "Postfix vs Prefix Conversion",
      columns: ["Aspect", "Infix -> Postfix", "Infix -> Prefix"],
      rows: [
        ["Input preprocessing", "None, scan left to right as-is", "Swap '(' <-> ')', then reverse the string"],
        ["Pop-while condition", "precedence(top) >= precedence(current)", "precedence(top) > precedence(current) (strict)"],
        ["Output preprocessing", "None needed", "Reverse the intermediate result at the end"],
        ["Result for A+B*(C-D)", "ABCD-*+", "+A*B-CD"],
      ],
    },
    java: {
      title: "Postfix vs Prefix Conversion",
      columns: ["Aspect", "Infix -> Postfix", "Infix -> Prefix"],
      rows: [
        ["Input preprocessing", "None, scan left to right as-is", "Swap '(' <-> ')', then reverse the string"],
        ["Pop-while condition", "precedence(top) >= precedence(current)", "precedence(top) > precedence(current) (strict)"],
        ["Output preprocessing", "None needed", "Reverse the intermediate result at the end"],
        ["Result for A+B*(C-D)", "ABCD-*+", "+A*B-CD"],
      ],
    },
    python: {
      title: "Postfix vs Prefix Conversion",
      columns: ["Aspect", "Infix -> Postfix", "Infix -> Prefix"],
      rows: [
        ["Input preprocessing", "None, scan left to right as-is", "Swap '(' <-> ')', then reverse the string"],
        ["Pop-while condition", "precedence(top) >= precedence(current)", "precedence(top) > precedence(current) (strict)"],
        ["Output preprocessing", "None needed", "Reverse the intermediate result at the end"],
        ["Result for A+B*(C-D)", "ABCD-*+", "+A*B-CD"],
      ],
    },
  },

  arrayLabel: "Stack",
  arrayOrientation: "vertical",
};
