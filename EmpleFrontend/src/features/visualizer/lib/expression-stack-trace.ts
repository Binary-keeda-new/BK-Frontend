import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, stage, introStages, pointer } from "@/features/visualizer/lib/trace-helpers";

const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };
const isOperand = (c: string) => /[A-Za-z]/.test(c);

/* ================================================================
   INFIX TO POSTFIX
   ================================================================ */

interface PostfixLines {
  enterMain: number;
  operand: number;
  openParen: number;
  closeParenEntry: number;
  popInClose: number;
  discardClose: number;
  operatorEntry: number;
  popInOperator: number;
  pushOperator: number;
  drainEntry: number;
  popInDrain: number;
  print: number;
  end: number;
}

const POSTFIX_LINES: Record<Language, PostfixLines> = {
  c: { enterMain: 8, operand: 17, openParen: 19, closeParenEntry: 20, popInClose: 22, discardClose: 24, operatorEntry: 25, popInOperator: 27, pushOperator: 29, drainEntry: 32, popInDrain: 33, print: 36, end: 38 },
  cpp: { enterMain: 9, operand: 17, openParen: 19, closeParenEntry: 20, popInClose: 22, discardClose: 24, operatorEntry: 25, popInOperator: 27, pushOperator: 29, drainEntry: 32, popInDrain: 33, print: 35, end: 37 },
  java: { enterMain: 7, operand: 15, openParen: 17, closeParenEntry: 18, popInClose: 20, discardClose: 22, operatorEntry: 23, popInOperator: 25, pushOperator: 27, drainEntry: 30, popInDrain: 31, print: 33, end: 35 },
  python: { enterMain: 29, operand: 14, openParen: 16, closeParenEntry: 17, popInClose: 19, discardClose: 20, operatorEntry: 21, popInOperator: 23, pushOperator: 24, drainEntry: 25, popInDrain: 26, print: 27, end: 27 },
};

export const POSTFIX_PREFIX_SAMPLE_EXPRESSIONS = [
  { label: "A+B*(C-D)", value: "A+B*(C-D)" },
  { label: "(A+B)*(C-D)", value: "(A+B)*(C-D)" },
  { label: "A+B*C-D/E", value: "A+B*C-D/E" },
  { label: "(A-B/C)*(D+E)", value: "(A-B/C)*(D+E)" },
];

const INFIX_POSTFIX_TEMPLATE: Record<Language, string> = {
  c: `#include <stdio.h>
#include <ctype.h>
int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}
int main() {
    char infix[] = "A+B*(C-D)";
    char stack[20];
    int top = -1;
    char output[20];
    int oi = 0;
    for (int i = 0; infix[i] != '\\0'; i++) {
        char c = infix[i];
        if (isalpha(c)) {
            output[oi++] = c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (stack[top] != '(') {
                output[oi++] = stack[top--];
            }
            top--;
        } else {
            while (top >= 0 && stack[top] != '(' && precedence(stack[top]) >= precedence(c)) {
                output[oi++] = stack[top--];
            }
            stack[++top] = c;
        }
    }
    while (top >= 0) {
        output[oi++] = stack[top--];
    }
    output[oi] = '\\0';
    printf("%s\\n", output);
    return 0;
}`,
  cpp: `#include <iostream>
#include <cctype>
using namespace std;
int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}
int main() {
    string infix = "A+B*(C-D)";
    char stack[20];
    int top = -1;
    string output = "";
    for (int i = 0; i < (int)infix.size(); i++) {
        char c = infix[i];
        if (isalpha(c)) {
            output += c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (stack[top] != '(') {
                output += stack[top--];
            }
            top--;
        } else {
            while (top >= 0 && stack[top] != '(' && precedence(stack[top]) >= precedence(c)) {
                output += stack[top--];
            }
            stack[++top] = c;
        }
    }
    while (top >= 0) {
        output += stack[top--];
    }
    cout << output << endl;
    return 0;
}`,
  java: `public class Main {
    static int precedence(char op) {
        if (op == '+' || op == '-') return 1;
        if (op == '*' || op == '/') return 2;
        return 0;
    }
    public static void main(String[] args) {
        String infix = "A+B*(C-D)";
        char[] stack = new char[20];
        int top = -1;
        StringBuilder output = new StringBuilder();
        for (int i = 0; i < infix.length(); i++) {
            char c = infix.charAt(i);
            if (Character.isLetter(c)) {
                output.append(c);
            } else if (c == '(') {
                stack[++top] = c;
            } else if (c == ')') {
                while (stack[top] != '(') {
                    output.append(stack[top--]);
                }
                top--;
            } else {
                while (top >= 0 && stack[top] != '(' && precedence(stack[top]) >= precedence(c)) {
                    output.append(stack[top--]);
                }
                stack[++top] = c;
            }
        }
        while (top >= 0) {
            output.append(stack[top--]);
        }
        System.out.println(output.toString());
    }
}`,
  python: `def precedence(op):
    if op in "+-":
        return 1
    if op in "*/":
        return 2
    return 0

def main():
    infix = "A+B*(C-D)"
    stack = []
    output = []
    for c in infix:
        if c.isalpha():
            output.append(c)
        elif c == "(":
            stack.append(c)
        elif c == ")":
            while stack[-1] != "(":
                output.append(stack.pop())
            stack.pop()
        else:
            while stack and stack[-1] != "(" and precedence(stack[-1]) >= precedence(c):
                output.append(stack.pop())
            stack.append(c)
    while stack:
        output.append(stack.pop())
    print("".join(output))

main()`,
};

export function infixToPostfixCode(lang: Language, infix: string = "A+B*(C-D)"): string {
  return INFIX_POSTFIX_TEMPLATE[lang].replace('"A+B*(C-D)"', `"${infix}"`);
}

function stackPointers(stack: string[]) {
  return stack.length ? [pointer("top", stack.length - 1)] : [];
}

export function buildInfixToPostfixTrace(lang: Language, infix: string = "A+B*(C-D)"): PipelineStage[] {
  const L = POSTFIX_LINES[lang];
  const stack: string[] = [];
  let output = "";
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the infix expression", `infix = "${infix}"`, L.enterMain, snapshot([])));

  for (const c of infix) {
    if (isOperand(c)) {
      output += c;
      stages.push(stage(`Read '${c}' (operand)`, `Branch taken: operand. '${c}' is an operand, append it directly to the output: "${output}".`, L.operand, snapshot([...stack], { pointers: stackPointers(stack) }), output));
    } else if (c === "(") {
      stack.push(c);
      stages.push(stage(`Read '('`, `Branch taken: open parenthesis. It is always pushed, marking a boundary that later operators must not cross.`, L.openParen, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
    } else if (c === ")") {
      stages.push(stage(`Read ')'`, `Branch taken: close parenthesis. Pop and output operators until the matching '(' is found.`, L.closeParenEntry, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
      while (stack[stack.length - 1] !== "(") {
        const op = stack.pop()!;
        output += op;
        stages.push(stage(`Pop '${op}'`, `Inside the while loop draining to '(': '${op}' is popped and appended to the output: "${output}".`, L.popInClose, snapshot([...stack], { pointers: stackPointers(stack) }), output));
      }
      stack.pop();
      stages.push(stage(`Discard '('`, `The matching '(' is popped and discarded, its job is done.`, L.discardClose, snapshot([...stack], { pointers: stackPointers(stack) }), output));
    } else {
      stages.push(stage(`Read operator '${c}'`, `Branch taken: operator (the final else). Before '${c}' can be pushed, any stacked operator of >= precedence must be popped first.`, L.operatorEntry, snapshot([...stack], { active: stack.length ? [stack.length - 1] : [], pointers: stackPointers(stack) }), output));
      while (stack.length && stack[stack.length - 1] !== "(" && PREC[stack[stack.length - 1]] >= PREC[c]) {
        const op = stack.pop()!;
        output += op;
        stages.push(stage(`Pop '${op}' (precedence >= '${c}')`, `Inside the operator's while loop: '${op}' is popped and appended: "${output}".`, L.popInOperator, snapshot([...stack], { pointers: stackPointers(stack) }), output));
      }
      stack.push(c);
      stages.push(stage(`Push '${c}'`, `'${c}' is pushed, waiting for a later operand or a lower/equal-precedence operator to trigger its pop.`, L.pushOperator, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
    }
  }

  stages.push(stage("End of expression: drain the stack", "Every remaining operator is popped and appended, in order.", L.drainEntry, snapshot([...stack], { pointers: stackPointers(stack) }), output));
  while (stack.length) {
    const op = stack.pop()!;
    output += op;
    stages.push(stage(`Pop '${op}'`, `'${op}' is appended: "${output}".`, L.popInDrain, snapshot([...stack], { pointers: stackPointers(stack) }), output));
  }

  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the postfix expression: ${output}.`, L.print, snapshot([]), output));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot([]), output));
  }

  return stages;
}

/* ================================================================
   INFIX TO PREFIX
   ================================================================ */

interface PrefixLines {
  enterMain: number;
  prepSwap: number;
  prepReverse: number;
  operand: number;
  openParen: number;
  closeParenEntry: number;
  popInClose: number;
  discardClose: number;
  operatorEntry: number;
  popInOperator: number;
  pushOperator: number;
  drainEntry: number;
  popInDrain: number;
  reverseBack: number;
  print: number;
  end: number;
}

const PREFIX_LINES: Record<Language, PrefixLines> = {
  c: { enterMain: 9, prepSwap: 12, prepReverse: 16, operand: 26, openParen: 28, closeParenEntry: 29, popInClose: 30, discardClose: 31, operatorEntry: 32, popInOperator: 34, pushOperator: 35, drainEntry: 38, popInDrain: 38, reverseBack: 39, print: 43, end: 45 },
  cpp: { enterMain: 10, prepSwap: 12, prepReverse: 16, operand: 23, openParen: 25, closeParenEntry: 26, popInClose: 27, discardClose: 28, operatorEntry: 29, popInOperator: 31, pushOperator: 32, drainEntry: 35, popInDrain: 35, reverseBack: 36, print: 37, end: 39 },
  java: { enterMain: 7, prepSwap: 9, prepReverse: 14, operand: 21, openParen: 23, closeParenEntry: 24, popInClose: 25, discardClose: 26, operatorEntry: 27, popInOperator: 29, pushOperator: 30, drainEntry: 33, popInDrain: 33, reverseBack: 34, print: 35, end: 37 },
  python: { enterMain: 32, prepSwap: 10, prepReverse: 11, operand: 17, openParen: 19, closeParenEntry: 21, popInClose: 22, discardClose: 23, operatorEntry: 24, popInOperator: 26, pushOperator: 27, drainEntry: 28, popInDrain: 29, reverseBack: 30, print: 30, end: 30 },
};

const INFIX_PREFIX_TEMPLATE: Record<Language, string> = {
  c: `#include <stdio.h>
#include <string.h>
#include <ctype.h>
int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}
int main() {
    char infix[] = "A+B*(C-D)";
    int n = strlen(infix);
    for (int i = 0; i < n; i++) {
        if (infix[i] == '(') infix[i] = ')';
        else if (infix[i] == ')') infix[i] = '(';
    }
    for (int i = 0; i < n / 2; i++) {
        char t = infix[i]; infix[i] = infix[n - 1 - i]; infix[n - 1 - i] = t;
    }
    char stack[20];
    int top = -1;
    char output[20];
    int oi = 0;
    for (int i = 0; i < n; i++) {
        char c = infix[i];
        if (isalpha(c)) {
            output[oi++] = c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (stack[top] != '(') output[oi++] = stack[top--];
            top--;
        } else {
            while (top >= 0 && stack[top] != '(' && precedence(stack[top]) > precedence(c))
                output[oi++] = stack[top--];
            stack[++top] = c;
        }
    }
    while (top >= 0) output[oi++] = stack[top--];
    for (int i = 0; i < oi / 2; i++) {
        char t = output[i]; output[i] = output[oi - 1 - i]; output[oi - 1 - i] = t;
    }
    output[oi] = '\\0';
    printf("%s\\n", output);
    return 0;
}`,
  cpp: `#include <iostream>
#include <algorithm>
#include <cctype>
using namespace std;
int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}
int main() {
    string infix = "A+B*(C-D)";
    for (char& c : infix) {
        if (c == '(') c = ')';
        else if (c == ')') c = '(';
    }
    reverse(infix.begin(), infix.end());
    char stack[20];
    int top = -1;
    string output = "";
    for (int i = 0; i < (int)infix.size(); i++) {
        char c = infix[i];
        if (isalpha(c)) {
            output += c;
        } else if (c == '(') {
            stack[++top] = c;
        } else if (c == ')') {
            while (stack[top] != '(') output += stack[top--];
            top--;
        } else {
            while (top >= 0 && stack[top] != '(' && precedence(stack[top]) > precedence(c))
                output += stack[top--];
            stack[++top] = c;
        }
    }
    while (top >= 0) output += stack[top--];
    reverse(output.begin(), output.end());
    cout << output << endl;
    return 0;
}`,
  java: `public class Main {
    static int precedence(char op) {
        if (op == '+' || op == '-') return 1;
        if (op == '*' || op == '/') return 2;
        return 0;
    }
    public static void main(String[] args) {
        StringBuilder infix = new StringBuilder("A+B*(C-D)");
        for (int i = 0; i < infix.length(); i++) {
            char c = infix.charAt(i);
            if (c == '(') infix.setCharAt(i, ')');
            else if (c == ')') infix.setCharAt(i, '(');
        }
        infix.reverse();
        char[] stack = new char[20];
        int top = -1;
        StringBuilder output = new StringBuilder();
        for (int i = 0; i < infix.length(); i++) {
            char c = infix.charAt(i);
            if (Character.isLetter(c)) {
                output.append(c);
            } else if (c == '(') {
                stack[++top] = c;
            } else if (c == ')') {
                while (stack[top] != '(') output.append(stack[top--]);
                top--;
            } else {
                while (top >= 0 && stack[top] != '(' && precedence(stack[top]) > precedence(c))
                    output.append(stack[top--]);
                stack[++top] = c;
            }
        }
        while (top >= 0) output.append(stack[top--]);
        output.reverse();
        System.out.println(output.toString());
    }
}`,
  python: `def precedence(op):
    if op in "+-":
        return 1
    if op in "*/":
        return 2
    return 0

def main():
    infix = "A+B*(C-D)"
    swapped = "".join(")" if c == "(" else "(" if c == ")" else c for c in infix)
    reversed_infix = swapped[::-1]

    stack = []
    output = []
    for c in reversed_infix:
        if c.isalpha():
            output.append(c)
        elif c == "(":
            stack.append(c)
        elif c == ")":
            while stack[-1] != "(":
                output.append(stack.pop())
            stack.pop()
        else:
            while stack and stack[-1] != "(" and precedence(stack[-1]) > precedence(c):
                output.append(stack.pop())
            stack.append(c)
    while stack:
        output.append(stack.pop())
    print("".join(reversed(output)))

main()`,
};

export function infixToPrefixCode(lang: Language, infix: string = "A+B*(C-D)"): string {
  return INFIX_PREFIX_TEMPLATE[lang].replace('"A+B*(C-D)"', `"${infix}"`);
}

export function buildInfixToPrefixTrace(lang: Language, infix: string = "A+B*(C-D)"): PipelineStage[] {
  const L = PREFIX_LINES[lang];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the infix expression", `infix = "${infix}"`, L.enterMain, snapshot([])));

  const swapped = [...infix].map((c) => (c === "(" ? ")" : c === ")" ? "(" : c)).join("");
  stages.push(stage("Swap every '(' and ')'", `Parentheses are swapped: "${swapped}".`, L.prepSwap, snapshot([])));

  const reversedInfix = [...swapped].reverse().join("");
  stages.push(stage("Reverse the string", `The swapped string is reversed: "${reversedInfix}". We'll now run postfix conversion on THIS string.`, L.prepReverse, snapshot([])));

  const stack: string[] = [];
  let output = "";

  for (const c of reversedInfix) {
    if (isOperand(c)) {
      output += c;
      stages.push(stage(`Read '${c}' (operand)`, `Branch taken: operand. '${c}' is appended to the (intermediate) output: "${output}".`, L.operand, snapshot([...stack], { pointers: stackPointers(stack) }), output));
    } else if (c === "(") {
      stack.push(c);
      stages.push(stage(`Read '('`, `Branch taken: open parenthesis. It is pushed unconditionally.`, L.openParen, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
    } else if (c === ")") {
      stages.push(stage(`Read ')'`, `Branch taken: close parenthesis. Pop and output operators until the matching '(' is found.`, L.closeParenEntry, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
      while (stack[stack.length - 1] !== "(") {
        const op = stack.pop()!;
        output += op;
        stages.push(stage(`Pop '${op}'`, `Inside the while loop draining to '(': '${op}' is appended: "${output}".`, L.popInClose, snapshot([...stack], { pointers: stackPointers(stack) }), output));
      }
      stack.pop();
      stages.push(stage(`Discard '('`, `The matching '(' is discarded.`, L.discardClose, snapshot([...stack], { pointers: stackPointers(stack) }), output));
    } else {
      stages.push(stage(`Read operator '${c}'`, `Branch taken: operator (the final else). For prefix, pop only while the stacked operator's precedence is STRICTLY greater (not >=), this is the key difference from postfix conversion.`, L.operatorEntry, snapshot([...stack], { active: stack.length ? [stack.length - 1] : [], pointers: stackPointers(stack) }), output));
      while (stack.length && stack[stack.length - 1] !== "(" && PREC[stack[stack.length - 1]] > PREC[c]) {
        const op = stack.pop()!;
        output += op;
        stages.push(stage(`Pop '${op}' (strictly higher precedence)`, `Inside the operator's while loop: '${op}' is appended: "${output}".`, L.popInOperator, snapshot([...stack], { pointers: stackPointers(stack) }), output));
      }
      stack.push(c);
      stages.push(stage(`Push '${c}'`, `'${c}' is pushed.`, L.pushOperator, snapshot([...stack], { active: [stack.length - 1], pointers: stackPointers(stack) }), output));
    }
  }

  stages.push(stage("End of string: drain the stack", "Every remaining operator is popped and appended.", L.drainEntry, snapshot([...stack], { pointers: stackPointers(stack) }), output));
  while (stack.length) {
    const op = stack.pop()!;
    output += op;
    stages.push(stage(`Pop '${op}'`, `'${op}' is appended: "${output}".`, L.popInDrain, snapshot([...stack], { pointers: stackPointers(stack) }), output));
  }

  const finalPrefix = [...output].reverse().join("");
  stages.push(stage("Reverse the intermediate result", `Reversing "${output}" gives the final prefix expression: "${finalPrefix}".`, L.reverseBack, snapshot([]), finalPrefix));

  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the prefix expression: ${finalPrefix}.`, L.print, snapshot([]), finalPrefix));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot([]), finalPrefix));
  }

  return stages;
}

/* ================================================================
   POSTFIX EXPRESSION EVALUATION
   ================================================================ */

interface EvalLines {
  enterMain: number;
  digitPush: number;
  operatorEntry: number;
  popB: number;
  popA: number;
  computePlus: number;
  computeMinus: number;
  computeMul: number;
  computeDiv: number;
  pushResult: number;
  print: number;
  end: number;
}

const EVAL_LINES: Record<Language, EvalLines> = {
  c: { enterMain: 3, digitPush: 10, operatorEntry: 11, popB: 12, popA: 13, computePlus: 15, computeMinus: 16, computeMul: 17, computeDiv: 18, pushResult: 19, print: 22, end: 24 },
  cpp: { enterMain: 4, digitPush: 11, operatorEntry: 12, popB: 13, popA: 14, computePlus: 16, computeMinus: 17, computeMul: 18, computeDiv: 19, pushResult: 20, print: 23, end: 25 },
  java: { enterMain: 2, digitPush: 9, operatorEntry: 10, popB: 11, popA: 12, computePlus: 14, computeMinus: 15, computeMul: 16, computeDiv: 17, pushResult: 18, print: 21, end: 23 },
  python: { enterMain: 21, digitPush: 6, operatorEntry: 7, popB: 8, popA: 9, computePlus: 11, computeMinus: 13, computeMul: 15, computeDiv: 17, pushResult: 18, print: 19, end: 19 },
};

export const EVALUATION_SAMPLE_EXPRESSIONS = [
  { label: "53+82-*  (= 48)", value: "53+82-*" },
  { label: "62+5*  (= 40)", value: "62+5*" },
  { label: "93-5*  (= 30)", value: "93-5*" },
  { label: "84/2+3*  (= 12)", value: "84/2+3*" },
];

const EVALUATION_TEMPLATE: Record<Language, string> = {
  c: `#include <stdio.h>
#include <ctype.h>
int main() {
    char postfix[] = "53+82-*";
    int stack[20];
    int top = -1;
    for (int i = 0; postfix[i] != '\\0'; i++) {
        char c = postfix[i];
        if (isdigit(c)) {
            stack[++top] = c - '0';
        } else {
            int b = stack[top--];
            int a = stack[top--];
            int result;
            if (c == '+') result = a + b;
            else if (c == '-') result = a - b;
            else if (c == '*') result = a * b;
            else result = a / b;
            stack[++top] = result;
        }
    }
    printf("%d\\n", stack[top]);
    return 0;
}`,
  cpp: `#include <iostream>
#include <cctype>
using namespace std;
int main() {
    string postfix = "53+82-*";
    int stack[20];
    int top = -1;
    for (int i = 0; i < (int)postfix.size(); i++) {
        char c = postfix[i];
        if (isdigit(c)) {
            stack[++top] = c - '0';
        } else {
            int b = stack[top--];
            int a = stack[top--];
            int result;
            if (c == '+') result = a + b;
            else if (c == '-') result = a - b;
            else if (c == '*') result = a * b;
            else result = a / b;
            stack[++top] = result;
        }
    }
    cout << stack[top] << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        String postfix = "53+82-*";
        int[] stack = new int[20];
        int top = -1;
        for (int i = 0; i < postfix.length(); i++) {
            char c = postfix.charAt(i);
            if (Character.isDigit(c)) {
                stack[++top] = c - '0';
            } else {
                int b = stack[top--];
                int a = stack[top--];
                int result;
                if (c == '+') result = a + b;
                else if (c == '-') result = a - b;
                else if (c == '*') result = a * b;
                else result = a / b;
                stack[++top] = result;
            }
        }
        System.out.println(stack[top]);
    }
}`,
  python: `def main():
    postfix = "53+82-*"
    stack = []
    for c in postfix:
        if c.isdigit():
            stack.append(int(c))
        else:
            b = stack.pop()
            a = stack.pop()
            if c == "+":
                result = a + b
            elif c == "-":
                result = a - b
            elif c == "*":
                result = a * b
            else:
                result = a // b
            stack.append(result)
    print(stack[-1])

main()`,
};

export function expressionEvaluationCode(lang: Language, postfix: string = "53+82-*"): string {
  return EVALUATION_TEMPLATE[lang].replace('"53+82-*"', `"${postfix}"`);
}

export function buildExpressionEvaluationTrace(lang: Language, postfix: string = "53+82-*"): PipelineStage[] {
  const L = EVAL_LINES[lang];
  const stack: number[] = [];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the postfix expression", `postfix = "${postfix}"`, L.enterMain, snapshot([])));

  for (const c of postfix) {
    const topPointers = stack.length ? [pointer("top", stack.length - 1)] : [];
    if (/[0-9]/.test(c)) {
      stack.push(Number(c));
      stages.push(stage(`Read '${c}' (operand)`, `Branch taken: digit. '${c}' is a digit, push it onto the stack as a number.`, L.digitPush, snapshot(stack, { active: [stack.length - 1], pointers: stack.length ? [pointer("top", stack.length - 1)] : [], counters: [{ label: "c", value: c }] })));
    } else {
      stages.push(stage(`Read operator '${c}'`, `Branch taken: operator (the else). Two operands must be popped before computing.`, L.operatorEntry, snapshot(stack, { pointers: topPointers, counters: [{ label: "c", value: c }] })));
      const b = stack.pop()!;
      stages.push(stage(`b = stack[top--] = ${b}`, `The most recently pushed value, ${b}, is popped into b.`, L.popB, snapshot(stack, { pointers: stack.length ? [pointer("top", stack.length - 1)] : [], counters: [{ label: "c", value: c }, { label: "b", value: b }] })));
      const a = stack.pop()!;
      stages.push(stage(`a = stack[top--] = ${a}`, `The next value down, ${a}, is popped into a. Order matters here: a OP b, not b OP a.`, L.popA, snapshot(stack, { pointers: stack.length ? [pointer("top", stack.length - 1)] : [], counters: [{ label: "c", value: c }, { label: "b", value: b }, { label: "a", value: a }] })));
      let result = 0;
      let computeLine = L.computePlus;
      if (c === "+") { result = a + b; computeLine = L.computePlus; }
      else if (c === "-") { result = a - b; computeLine = L.computeMinus; }
      else if (c === "*") { result = a * b; computeLine = L.computeMul; }
      else { result = Math.trunc(a / b); computeLine = L.computeDiv; }
      stages.push(stage(`result = ${a} ${c} ${b} = ${result}`, `Branch taken: '${c}'. The result of ${a} ${c} ${b} is ${result}.`, computeLine, snapshot(stack, { pointers: stack.length ? [pointer("top", stack.length - 1)] : [], counters: [{ label: "c", value: c }, { label: "a", value: a }, { label: "b", value: b }, { label: "result", value: result }] })));
      stack.push(result);
      stages.push(stage(`Push the result`, `${result} is pushed back onto the stack.`, L.pushResult, snapshot(stack, { active: [stack.length - 1], pointers: [pointer("top", stack.length - 1)], counters: [{ label: "result", value: result }] })));
    }
  }

  stages.push(stage("Print the result", `${PRINT_VERB[lang]} the final value left on the stack: ${stack[0]}.`, L.print, snapshot(stack, { done: [0] }), String(stack[0])));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(stack, { done: [0] }), String(stack[0])));
  }

  return stages;
}
