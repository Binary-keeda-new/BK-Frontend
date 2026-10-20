import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { ValidParenState, ParenStackItem, ValidParenInput } from "./types";

const OPEN = new Set(["(", "[", "{"]);
const PAIR_FOR_CLOSE: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

function step(
  text: string,
  index: number | null,
  stack: ParenStackItem[],
  highlightId: number | null,
  kind: ValidParenState["kind"],
  isValid: boolean | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ValidParenState> {
  return {
    state: { input: text, index, stack: [...stack], highlightId, kind, isValid },
    tag,
    explanation,
    isFinal,
  };
}

export function runValidParentheses(input: ValidParenInput): ExecutionTrace<ValidParenState> {
  const text = input.text;
  const steps: ExecutionStep<ValidParenState>[] = [];
  const stack: ParenStackItem[] = [];
  let nextId = 1;

  steps.push(step(text, null, stack, null, "none", null, "start", `Scanning "${text}" character by character using a stack of openers.`));

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (OPEN.has(ch)) {
      const item: ParenStackItem = { id: nextId++, char: ch };
      stack.push(item);
      steps.push(step(text, i, stack, item.id, "new", null, "push", `'${ch}' is an opener — push it onto the stack.`));
    } else if (ch in PAIR_FOR_CLOSE) {
      if (stack.length === 0) {
        steps.push(step(text, i, stack, null, "error", false, "mismatch", `'${ch}' has no opener on the stack to match — invalid.`, true));
        return { operationLabel: "Validate", steps };
      }
      const top = stack[stack.length - 1];
      if (top.char !== PAIR_FOR_CLOSE[ch]) {
        steps.push(step(text, i, stack, top.id, "error", false, "mismatch", `'${ch}' does not match the top of the stack ('${top.char}') — invalid.`, true));
        return { operationLabel: "Validate", steps };
      }
      stack.pop();
      steps.push(step(text, i, stack, top.id, "removed", null, "match-pop", `'${ch}' matches '${top.char}' — pop it off the stack.`));
    } else {
      steps.push(step(text, i, stack, null, "none", null, "skip", `'${ch}' is not a bracket character — skip it.`));
    }
  }

  if (stack.length === 0) {
    steps.push(step(text, null, stack, null, "none", true, "valid", `Scan complete and the stack is empty — "${text}" is valid.`, true));
  } else {
    steps.push(step(text, null, stack, null, "error", false, "unbalanced", `Scan complete but ${stack.length} opener(s) were never closed — "${text}" is invalid.`, true));
  }

  return { operationLabel: "Validate", steps };
}

export const validParenthesesOperation: OperationDef<ValidParenInput, ValidParenState> = {
  id: "validate",
  label: "Validate",
  description: "Scan the string left to right, pushing every opening bracket onto a stack and popping it when the matching closer is found. Balanced means the stack ends empty.",
  run: runValidParentheses,
  complexity: { time: { single: "O(n)" }, space: "O(n) worst case, all openers" },
  sourceByLanguage: {
    cpp: {
      code: `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty()) return false;
            char top = st.top();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) {
                return false;
            }
            st.pop();
        }
    }
    return st.empty();
}`,
      lineMap: { start: 1, push: 5, "match-pop": 12, mismatch: 10, skip: 3, valid: 15, unbalanced: 15 },
    },
    python: {
      code: `def is_valid(s):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in pairs:
            if not stack or stack[-1] != pairs[c]:
                return False
            stack.pop()
    return len(stack) == 0`,
      lineMap: { start: 1, push: 6, "match-pop": 10, mismatch: 9, skip: 4, valid: 11, unbalanced: 11 },
    },
    java: {
      code: `boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (stack.isEmpty()) return false;
            char top = stack.peek();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) {
                return false;
            }
            stack.pop();
        }
    }
    return stack.isEmpty();
}`,
      lineMap: { start: 1, push: 5, "match-pop": 12, mismatch: 10, skip: 3, valid: 15, unbalanced: 15 },
    },
    c: {
      code: `int isValid(char* s, int n) {
    char stack[100];
    int top = -1;
    for (int i = 0; i < n; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            stack[++top] = c;
        } else if (c == ')' || c == ']' || c == '}') {
            if (top == -1) return 0;
            char open = stack[top];
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                return 0;
            }
            top--;
        }
    }
    return top == -1;
}`,
      lineMap: { start: 1, push: 7, "match-pop": 14, mismatch: 12, skip: 4, valid: 17, unbalanced: 17 },
    },
  },
};
