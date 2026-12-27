import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { expressionEvaluationCode, buildExpressionEvaluationTrace, EVALUATION_SAMPLE_EXPRESSIONS } from "@/features/visualizer/lib/expression-stack-trace";

const DEFAULT_EXPR = "53+82-*";

const quizFor = () => [
  {
    question: "postfix = \"53+82-*\". What is the final evaluated result?",
    options: ["48", "13", "6", "40"],
    answerIndex: 0,
    explanation: "5+3=8, 8-2=6 (using the two most recent operands: 8 and 2), then 8*6=48.",
  },
  {
    question: "When an operator is read, which two values are popped, and in what order should they be assigned?",
    options: [
      "b = pop() (the operand pushed most recently), then a = pop() (the one before it), so the operation is computed as a OP b",
      "Both values are popped simultaneously with no defined order",
      "a = pop() first, then b = pop(), always applied as b OP a",
      "Only one value is ever popped per operator",
    ],
    answerIndex: 0,
    explanation: "Order matters for non-commutative operators like '-' and '/': the operand pushed second (on top) must be 'b', and the one beneath it is 'a', so a - b (not b - a) gives the correct result.",
  },
  {
    question: "Why does evaluating postfix never require parentheses or precedence rules?",
    options: [
      "The order operators appear in the string already fully encodes evaluation order, each operator is applied the moment it's read, to whatever is currently on top of the stack",
      "Postfix expressions never contain more than one operator",
      "Precedence is still needed, it's just computed differently",
      "Parentheses are allowed in postfix, they're just optional",
    ],
    answerIndex: 0,
    explanation: "This is the entire point of postfix: a single left-to-right scan with a stack is enough, there is no ambiguity left to resolve.",
  },
  {
    question: "After the entire postfix string has been processed correctly, how many values remain on the stack?",
    options: [
      "Exactly 1, the final result of the whole expression",
      "Exactly 0",
      "One value per operator in the original expression",
      "It depends on how many parentheses the original infix had",
    ],
    answerIndex: 0,
    explanation: "Every operator consumes exactly two values and produces exactly one, so a valid expression always collapses down to a single remaining value.",
  },
  {
    question: "What would happen if the postfix string were malformed, e.g. \"5+\" (an operator with only one operand available)?",
    options: [
      "Popping a second operand would fail (stack underflow), since only one value was ever pushed",
      "It would silently evaluate to 0",
      "It would be treated as a valid single-operand expression",
      "The algorithm would skip the operator and continue",
    ],
    answerIndex: 0,
    explanation: "A well-formed postfix expression always guarantees enough operands are available by the time each operator is reached, a malformed one breaks that invariant and the pop fails.",
  },
];

const matchFor = () => [
  { id: "operand", term: "Operand (digit)", definition: "Pushed directly onto the stack as a number" },
  { id: "operator", term: "Operator", definition: "Pops two operands (b then a), computes a OP b, pushes the result back" },
  { id: "order", term: "a OP b, not b OP a", definition: "The second-popped value is 'a', the first-popped is 'b', order matters for - and /" },
  { id: "singlepass", term: "Single left-to-right pass", definition: "No backtracking, no precedence lookup, each token is handled once" },
  { id: "finalvalue", term: "Final stack value", definition: "After a well-formed expression finishes, exactly one value remains: the answer" },
];

export const expressionEvaluationContent: TopicContent = {
  fileName: { c: "eval_postfix.c", cpp: "eval_postfix.cpp", java: "Main.java", python: "eval_postfix.py" },
  code: {
    c: expressionEvaluationCode("c", DEFAULT_EXPR),
    cpp: expressionEvaluationCode("cpp", DEFAULT_EXPR),
    java: expressionEvaluationCode("java", DEFAULT_EXPR),
    python: expressionEvaluationCode("python", DEFAULT_EXPR),
  },
  pipeline: {
    c: buildExpressionEvaluationTrace("c", DEFAULT_EXPR),
    cpp: buildExpressionEvaluationTrace("cpp", DEFAULT_EXPR),
    java: buildExpressionEvaluationTrace("java", DEFAULT_EXPR),
    python: buildExpressionEvaluationTrace("python", DEFAULT_EXPR),
  },

  inputs: [
    {
      type: "select",
      key: "expr",
      label: "Postfix Expression",
      defaultValue: DEFAULT_EXPR,
      options: EVALUATION_SAMPLE_EXPRESSIONS,
    },
  ],
  rebuild: (lang, values) => {
    const expr = String(values.expr ?? DEFAULT_EXPR);
    return { code: expressionEvaluationCode(lang, expr), pipeline: buildExpressionEvaluationTrace(lang, expr) };
  },

  problemStatement:
    "Given a postfix expression like \"53+82-*\", evaluate it to a single number using one operand stack: push every digit; whenever an operator is read, pop the top two values, apply the operator, and push the result back. The one value left at the end is the answer.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n)",
    space: "O(n)",
    explanation:
      "Every token of the postfix string is processed exactly once: a digit causes one push, an operator causes exactly two pops and one push. Since each of these is an O(1) stack operation, and there are n tokens total, the whole evaluation is a single linear pass, O(n). This is the direct payoff of having converted to postfix in the first place, evaluation no longer needs precedence comparisons or backtracking.",
    proof:
      "Let n be the number of tokens (digits and operators) in the postfix string.\n\n" +
      "Each digit token contributes exactly 1 push: O(1) work, n times at most => O(n).\n\n" +
      "Each operator token contributes exactly 2 pops + 1 push = 3 stack operations, each O(1): O(1) work per operator, at most n times => O(n).\n\n" +
      "Total work across all tokens: O(n) + O(n) = O(n), a single pass with no nested loops over the input.\n\n" +
      "Space: the stack holds at most ceil(n/2) values at its peak (roughly one slot per operand before any operator reduces them), which is O(n) in the worst case (an expression that is mostly operands with operators only at the very end).",
  },

  referenceTable: {
    c: {
      title: "Evaluation Trace for \"53+82-*\"",
      columns: ["Token", "Action", "Stack after"],
      rows: [
        ["5", "push 5", "[5]"],
        ["3", "push 3", "[5, 3]"],
        ["+", "pop 3, pop 5, push 5+3=8", "[8]"],
        ["8", "push 8", "[8, 8]"],
        ["2", "push 2", "[8, 8, 2]"],
        ["-", "pop 2, pop 8, push 8-2=6", "[8, 6]"],
        ["*", "pop 6, pop 8, push 8*6=48", "[48]"],
      ],
    },
    cpp: {
      title: "Evaluation Trace for \"53+82-*\"",
      columns: ["Token", "Action", "Stack after"],
      rows: [
        ["5", "push 5", "[5]"],
        ["3", "push 3", "[5, 3]"],
        ["+", "pop 3, pop 5, push 5+3=8", "[8]"],
        ["8", "push 8", "[8, 8]"],
        ["2", "push 2", "[8, 8, 2]"],
        ["-", "pop 2, pop 8, push 8-2=6", "[8, 6]"],
        ["*", "pop 6, pop 8, push 8*6=48", "[48]"],
      ],
    },
    java: {
      title: "Evaluation Trace for \"53+82-*\"",
      columns: ["Token", "Action", "Stack after"],
      rows: [
        ["5", "push 5", "[5]"],
        ["3", "push 3", "[5, 3]"],
        ["+", "pop 3, pop 5, push 5+3=8", "[8]"],
        ["8", "push 8", "[8, 8]"],
        ["2", "push 2", "[8, 8, 2]"],
        ["-", "pop 2, pop 8, push 8-2=6", "[8, 6]"],
        ["*", "pop 6, pop 8, push 8*6=48", "[48]"],
      ],
    },
    python: {
      title: "Evaluation Trace for \"53+82-*\"",
      columns: ["Token", "Action", "Stack after"],
      rows: [
        ["5", "push 5", "[5]"],
        ["3", "push 3", "[5, 3]"],
        ["+", "pop 3, pop 5, push 5+3=8", "[8]"],
        ["8", "push 8", "[8, 8]"],
        ["2", "push 2", "[8, 8, 2]"],
        ["-", "pop 2, pop 8, push 8-2=6", "[8, 6]"],
        ["*", "pop 6, pop 8, push 8*6=48", "[48]"],
      ],
    },
  },

  arrayLabel: "Stack",
  arrayOrientation: "vertical",
};
