import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { stackAllOperationsContent } from "./all-operations";
import { stackUsingQueueContent } from "./stack-using-queue";
import { infixToPostfixContent } from "./infix-to-postfix";
import { infixToPrefixContent } from "./infix-to-prefix";
import { expressionEvaluationContent } from "./expression-evaluation";

export const stackContent: Partial<Record<string, TopicContent>> = {
  "all-operations": stackAllOperationsContent,
  "stack-using-queue": stackUsingQueueContent,
  "infix-to-postfix": infixToPostfixContent,
  "infix-to-prefix": infixToPrefixContent,
  "expression-evaluation": expressionEvaluationContent,
};
