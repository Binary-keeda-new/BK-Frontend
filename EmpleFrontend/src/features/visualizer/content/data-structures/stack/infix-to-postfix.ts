import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { infixToPostfixCode, buildInfixToPostfixTrace, POSTFIX_PREFIX_SAMPLE_EXPRESSIONS } from "@/features/visualizer/lib/expression-stack-trace";

const DEFAULT_EXPR = "A+B*(C-D)";

const quizFor = () => [
  {
    question: "infix = \"A+B*(C-D)\". Why is '*' pushed directly onto the stack when the stack already holds '+'?",
    options: [
      "'*' has strictly higher precedence than '+', so '+' is NOT popped first, '*' is simply pushed above it",
      "Operators are always pushed without checking the stack",
      "'+' is popped because the stack is non-empty",
      "'*' can never be pushed while '+' is on the stack",
    ],
    answerIndex: 0,
    explanation: "We only pop while the stacked operator's precedence is >= the current one. '+' (precedence 1) is lower than '*' (precedence 2), so it stays, and '*' is pushed on top of it.",
  },
  {
    question: "Why does an opening parenthesis '(' get pushed onto the stack unconditionally, with no precedence check?",
    options: [
      "'(' acts as a wall, nothing is ever popped past it, it's only removed when its matching ')' is found",
      "'(' has the highest precedence of all symbols",
      "'(' is treated exactly like an operand",
      "'(' is never actually pushed",
    ],
    answerIndex: 0,
    explanation: "The algorithm treats '(' purely as a boundary marker, the while-pop loop always stops the moment it sees '(' on top, regardless of precedence.",
  },
  {
    question: "What happens when a closing parenthesis ')' is read?",
    options: [
      "Pop and output every operator until '(' is found, then discard that '(' (it is never written to output)",
      "Push ')' onto the stack",
      "Immediately stop processing the expression",
      "Pop exactly one operator, regardless of what it is",
    ],
    answerIndex: 0,
    explanation: "')' triggers a drain of everything back to the matching '(', which represents \"everything inside these parentheses is now fully converted\", and the parentheses themselves never appear in postfix output.",
  },
  {
    question: "After the entire infix string has been scanned, what must still happen?",
    options: [
      "Any operators still sitting on the stack are popped and appended to the output, in order",
      "Nothing, the output is already complete",
      "The stack is pushed to the output as a single block, unordered",
      "The entire output is discarded and rebuilt from the stack",
    ],
    answerIndex: 0,
    explanation: "Operators of equal precedence that never got displaced, or operators left above a never-closed scope, are flushed out after the main loop, left to right pop order.",
  },
  {
    question: "Why is postfix notation useful even though it looks harder to read than infix?",
    options: [
      "It needs no parentheses and no precedence rules to evaluate, a single left-to-right pass with a stack evaluates it unambiguously",
      "It's shorter to type",
      "Computers cannot parse infix expressions at all",
      "It only works for addition and subtraction",
    ],
    answerIndex: 0,
    explanation: "Postfix removes all ambiguity about operator order, which is exactly why compilers and calculators convert to it internally before evaluating.",
  },
];

const matchFor = () => [
  { id: "infix", term: "Infix", definition: "Operator between operands, e.g. A + B, needs precedence rules and parentheses" },
  { id: "postfix", term: "Postfix", definition: "Operator after its operands, e.g. A B +, unambiguous with no parentheses needed" },
  { id: "precedence", term: "Precedence", definition: "* and / (2) bind tighter than + and - (1), controlling pop order" },
  { id: "openparen", term: "'(' on the stack", definition: "Acts as a wall, the pop loop always stops the instant it sees '(' " },
  { id: "drain", term: "Final drain", definition: "After scanning ends, any leftover operators are popped and appended in order" },
];

export const infixToPostfixContent: TopicContent = {
  fileName: { c: "infix_to_postfix.c", cpp: "infix_to_postfix.cpp", java: "Main.java", python: "infix_to_postfix.py" },
  code: {
    c: infixToPostfixCode("c", DEFAULT_EXPR),
    cpp: infixToPostfixCode("cpp", DEFAULT_EXPR),
    java: infixToPostfixCode("java", DEFAULT_EXPR),
    python: infixToPostfixCode("python", DEFAULT_EXPR),
  },
  pipeline: {
    c: buildInfixToPostfixTrace("c", DEFAULT_EXPR),
    cpp: buildInfixToPostfixTrace("cpp", DEFAULT_EXPR),
    java: buildInfixToPostfixTrace("java", DEFAULT_EXPR),
    python: buildInfixToPostfixTrace("python", DEFAULT_EXPR),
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
    return { code: infixToPostfixCode(lang, expr), pipeline: buildInfixToPostfixTrace(lang, expr) };
  },

  problemStatement:
    "Given an infix expression like \"A+B*(C-D)\", convert it to postfix (Reverse Polish) notation using a single operator stack: operands go straight to the output, operators and parentheses are staged on the stack according to precedence, so the result has no ambiguity and needs no parentheses to evaluate.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(n)",
    explanation:
      "Every character of the infix string is visited exactly once by the outer loop. The nested while-loops that pop operators look expensive, but each operator is pushed onto the stack exactly once and popped off at most once over the entire run, so the total number of pop operations across the whole algorithm is bounded by n, not n^2. This is the same amortized argument used for the two-pointer and sliding-window patterns: a loop that looks nested can still be linear if every element only ever leaves the data structure once.",
    proof:
      "Amortized analysis: let P(n) be the total number of push operations and Q(n) the total number of pop operations across the entire run.\n\n" +
      "Every character causes at most one push (either the operand goes to output directly, or exactly one symbol, the operator/parenthesis itself, is pushed). So P(n) <= n.\n\n" +
      "Every pop removes one element that was pushed earlier, so the total number of pops across the WHOLE run can never exceed the total number of pushes: Q(n) <= P(n) <= n.\n\n" +
      "Total work = (n character reads) + (<=n pushes) + (<=n pops) = O(n), even though pops are nested inside the character loop.\n\n" +
      "Space: the stack holds at most n symbols (worst case, a string of nothing but opening parentheses and operators), and the output string holds exactly the n operand/operator characters, so O(n) space.",
  },

  referenceTable: {
    c: {
      title: "Symbol Handling",
      columns: ["Symbol seen", "Action", "Why"],
      rows: [
        ["Operand (A-Z)", "Append directly to output", "Operands never wait, order among them never changes"],
        ["'('", "Push unconditionally", "Marks a boundary nothing may pop past"],
        ["')'", "Pop/output until '(' , then discard it", "Everything inside the parens is now fully resolved"],
        ["Operator", "Pop while top has precedence >=, then push", "Higher/equal precedence must resolve first"],
        ["End of string", "Pop and output everything remaining", "Flush whatever never got displaced"],
      ],
    },
    cpp: {
      title: "Symbol Handling",
      columns: ["Symbol seen", "Action", "Why"],
      rows: [
        ["Operand (A-Z)", "Append directly to output", "Operands never wait, order among them never changes"],
        ["'('", "Push unconditionally", "Marks a boundary nothing may pop past"],
        ["')'", "Pop/output until '(' , then discard it", "Everything inside the parens is now fully resolved"],
        ["Operator", "Pop while top has precedence >=, then push", "Higher/equal precedence must resolve first"],
        ["End of string", "Pop and output everything remaining", "Flush whatever never got displaced"],
      ],
    },
    java: {
      title: "Symbol Handling",
      columns: ["Symbol seen", "Action", "Why"],
      rows: [
        ["Operand (A-Z)", "Append directly to output", "Operands never wait, order among them never changes"],
        ["'('", "Push unconditionally", "Marks a boundary nothing may pop past"],
        ["')'", "Pop/output until '(' , then discard it", "Everything inside the parens is now fully resolved"],
        ["Operator", "Pop while top has precedence >=, then push", "Higher/equal precedence must resolve first"],
        ["End of string", "Pop and output everything remaining", "Flush whatever never got displaced"],
      ],
    },
    python: {
      title: "Symbol Handling",
      columns: ["Symbol seen", "Action", "Why"],
      rows: [
        ["Operand (A-Z)", "Append directly to output", "Operands never wait, order among them never changes"],
        ["'('", "Push unconditionally", "Marks a boundary nothing may pop past"],
        ["')'", "Pop/output until '(' , then discard it", "Everything inside the parens is now fully resolved"],
        ["Operator", "Pop while top has precedence >=, then push", "Higher/equal precedence must resolve first"],
        ["End of string", "Pop and output everything remaining", "Flush whatever never got displaced"],
      ],
    },
  },

  arrayLabel: "Stack",
  arrayOrientation: "vertical",
};
