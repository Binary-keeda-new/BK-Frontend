import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { stripBlankLinesFromTopicContent } from "@/features/visualizer/lib/strip-blank-lines";
import { helloWorldContent } from "./hello-world";
import { loopsContent } from "./loops";
import { branchingContent } from "./branching";
import { switchCaseContent } from "./switch-case";
import { compileTimeErrorsContent } from "./compile-time-errors";
import { runtimeErrorsContent } from "./runtime-errors";
import { operatorsContent } from "./operators";
import { dataTypesContent } from "./data-types";
import { operatorPrecedenceContent } from "./operator-precedence";
import { fibonacciContent } from "./fibonacci";
import { primeNumbersContent } from "./prime-numbers";
import { evenOddContent } from "./even-odd";
import { callByValueContent } from "./call-by-value";
import { callByReferenceContent } from "./call-by-reference";
import { towerOfHanoiContent } from "./tower-of-hanoi";

const rawRegistry: Partial<Record<string, TopicContent>> = {
  "hello-world": helloWorldContent,
  loops: loopsContent,
  branching: branchingContent,
  "switch-case": switchCaseContent,
  "compile-time-errors": compileTimeErrorsContent,
  "runtime-errors": runtimeErrorsContent,
  operators: operatorsContent,
  "data-types": dataTypesContent,
  "operator-precedence": operatorPrecedenceContent,
  fibonacci: fibonacciContent,
  "prime-numbers": primeNumbersContent,
  "even-odd": evenOddContent,
  "call-by-value": callByValueContent,
  "call-by-reference": callByReferenceContent,
  "tower-of-hanoi": towerOfHanoiContent,
};

export const contentRegistry: Partial<Record<string, TopicContent>> = Object.fromEntries(
  Object.entries(rawRegistry).map(([slug, content]) => [slug, stripBlankLinesFromTopicContent(content!)])
);
