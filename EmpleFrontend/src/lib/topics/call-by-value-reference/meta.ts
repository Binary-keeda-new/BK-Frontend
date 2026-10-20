import type { LearnInfo } from "@/lib/engine/types";

export const callByLearnInfo: LearnInfo = {
  whatIsIt:
    "When you pass a variable into a function, the language either gives the function its own independent copy ('by value') or gives it access to the exact same storage as the caller ('by reference').",
  whyUseful:
    "It explains a very common class of bugs: expecting a function to change something and it silently doesn't (or the opposite) — the fix is knowing which semantics your language and parameter type actually use.",
  howItWorks: [
    "By value: the function's parameter is a brand-new copy. Changes inside the function are local and vanish when it returns.",
    "By reference: the function's parameter refers to the caller's original storage. Changes inside the function are visible to the caller after it returns.",
    "C++ offers true references (&) as a first-class choice. C only has pointers — references are simulated by explicitly passing an address.",
    "Java and Python always copy 'the reference to the object', never the object itself — for a mutable object this lets you mutate its contents, but for an immutable primitive/int, neither language gives a function any way to change the caller's variable.",
  ],
  limitations: [
    "In this visualizer's int example, Java and Python cannot demonstrate true reference semantics on the value itself — see the Code panel's Java/Python snippets, which show the honest workaround (wrapping the value in a mutable container) rather than pretending the primitive itself was passed by reference.",
  ],
};
