import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const stackConceptsQuiz: QuizQuestion[] = [
  {
    question: "What does LIFO stand for, and how does it describe a stack?",
    options: [
      "Last In, First Out: the most recently pushed element is the first one popped",
      "Last In, Forever Out: elements never get removed",
      "Linear In, Fast Out",
      "First In, Last Out, the opposite of what a stack actually does",
    ],
    answerIndex: 0,
    explanation: "A stack only ever adds or removes from one end (the top), so whatever went in most recently comes out first.",
  },
  {
    question: "Which operations does every stack support at minimum?",
    options: [
      "push (add to top), pop (remove from top), peek/top (read the top), isEmpty",
      "insert at any index, delete at any index",
      "enqueue and dequeue",
      "search and sort",
    ],
    answerIndex: 0,
    explanation: "These four operations are the complete interface, a stack deliberately does not support indexed access or insertion in the middle.",
  },
  {
    question: "In an array-based stack implementation, what does the 'top' variable represent?",
    options: [
      "The index of the most recently pushed element (the current top of the stack)",
      "The total capacity of the array",
      "The index of the first element ever pushed",
      "The number of pop operations performed so far",
    ],
    answerIndex: 0,
    explanation: "top is incremented on push and decremented on pop, always pointing at (or just past, depending on convention) the current top element.",
  },
  {
    question: "What is the main limitation of an array-based stack with a fixed-size array?",
    options: [
      "It can overflow, pushing once the array is full requires resizing or fails outright",
      "It cannot support push or pop",
      "It is always slower than a linked-list stack",
      "It cannot store more than 10 elements",
    ],
    answerIndex: 0,
    explanation: "A fixed-capacity array has a hard ceiling; a dynamic array amortizes this by resizing, while a linked-list stack avoids it by allocating nodes on demand.",
  },
  {
    question: "In a linked-list-based stack, which end of the list is used as the top, and why?",
    options: [
      "The head, because inserting/removing at the head is O(1), with no shifting and no need for a tail pointer",
      "The tail, because it's easier to find",
      "The middle, to keep the list balanced",
      "It doesn't matter, both ends are equally efficient",
    ],
    answerIndex: 0,
    explanation: "Push becomes 'insert at head' and pop becomes 'remove the head', both O(1) without needing to traverse the list.",
  },
  {
    question: "Why is a stack the natural data structure for implementing Depth-First Search (DFS)?",
    options: [
      "DFS always explores the most recently discovered node next, which is exactly LIFO order, pushing neighbors and popping the newest one to visit",
      "DFS requires random access to any previously visited node",
      "A stack automatically sorts nodes by distance from the start",
      "DFS has nothing to do with stacks, only BFS does",
    ],
    answerIndex: 0,
    explanation: "Whether done via recursion (the implicit call stack) or an explicit stack, DFS always backtracks to the most recently visited unexplored node, LIFO behavior.",
  },
  {
    question: "Which of these is NOT a typical real-world application of a stack?",
    options: [
      "Scheduling which customer is served next in a bank queue",
      "Undo/redo history in a text editor",
      "Managing function calls and local variables (the call stack)",
      "Checking for balanced parentheses in an expression",
    ],
    answerIndex: 0,
    explanation: "Serving customers in arrival order is FIFO, a queue's job, not a stack's. The other three are classic LIFO use cases.",
  },
  {
    question: "What happens to a function's local variables when it calls another function?",
    options: [
      "A new stack frame is pushed onto the call stack holding the new function's locals; it's popped when that function returns",
      "They are deleted immediately",
      "They are moved into the new function's scope permanently",
      "Nothing, all functions share one global set of variables",
    ],
    answerIndex: 0,
    explanation: "This is exactly why deep, unbounded recursion causes a 'stack overflow', each call pushes a frame, and too many unpopped frames exhaust the call stack's memory.",
  },
];
