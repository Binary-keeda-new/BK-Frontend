import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, snapshot, stage, introStages, pointer } from "@/features/visualizer/lib/trace-helpers";

/* ----------------------------- Basic Operations: Push ----------------------------- */

const PUSH_LINES: Record<Language, { enterMain: number; declare: number; push: number; sizeUpdate: number; print: number }> = {
  c: { enterMain: 2, declare: 3, push: 5, sizeUpdate: 6, print: 7 },
  cpp: { enterMain: 3, declare: 4, push: 6, sizeUpdate: 7, print: 8 },
  java: { enterMain: 2, declare: 7, push: 8, sizeUpdate: 9, print: 10 },
  python: { enterMain: 5, declare: 2, push: 3, sizeUpdate: 3, print: 4 },
};

export const pushCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int stack[4] = {4, 2, 7};
    int size = 3;
    stack[size] = 9;
    size++;
    for (int i = 0; i < size; i++) printf("%d ", stack[i]);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int stack[4] = {4, 2, 7};
    int size = 3;
    stack[size] = 9;
    size++;
    for (int i = 0; i < size; i++) cout << stack[i] << " ";
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] stack = new int[4];
        stack[0] = 4;
        stack[1] = 2;
        stack[2] = 7;
        int size = 3;
        stack[size] = 9;
        size++;
        for (int i = 0; i < size; i++) System.out.print(stack[i] + " ");
    }
}`,
  python: `def main():
    stack = [4, 2, 7]
    stack.append(9)
    print(*stack)
main()`,
};

export function buildPushTrace(lang: Language): PipelineStage[] {
  const L = PUSH_LINES[lang];
  const stack = [4, 2, 7, 0];
  let size = 3;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the stack", `stack holds ${size} elements; the top is at index ${size - 1}.`, L.declare, snapshot(stack.slice(0, size), { pointers: [pointer("top", size - 1)], counter: { label: "top", value: stack[size - 1] } })));
  stack[size] = 9;
  stages.push(stage(`stack[${size}] = 9`, `The new value is written right above the current top, at index ${size}.`, L.push, snapshot(stack.slice(0, size + 1), { active: [size], pointers: [pointer("top", size - 1)], counter: { label: "top", value: stack[size - 1] } })));
  size++;
  stages.push(stage("size++", `size grows to ${size}, push only ever touches the top, so it's O(1).`, L.sizeUpdate, snapshot(stack.slice(0, size), { done: stack.slice(0, size).map((_, i) => i), pointers: [pointer("top", size - 1)], counter: { label: "top", value: stack[size - 1] } })));
  stages.push(stage("Print the stack", `${PRINT_VERB[lang]} every slot: [${stack.slice(0, size).join(", ")}].`, L.print, snapshot(stack.slice(0, size), { done: stack.slice(0, size).map((_, i) => i), pointers: [pointer("top", size - 1)], counter: { label: "top", value: stack[size - 1] } }), stack.slice(0, size).join(" ")));

  return stages;
}

/* ----------------------------- Basic Operations: Pop ----------------------------- */

const POP_LINES: Record<Language, { enterMain: number; declare: number; sizeUpdate: number; pop: number; print: number }> = {
  c: { enterMain: 2, declare: 3, sizeUpdate: 5, pop: 6, print: 7 },
  cpp: { enterMain: 3, declare: 4, sizeUpdate: 6, pop: 7, print: 8 },
  java: { enterMain: 2, declare: 3, sizeUpdate: 5, pop: 6, print: 7 },
  python: { enterMain: 5, declare: 2, sizeUpdate: 3, pop: 3, print: 4 },
};

export const popCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int stack[4] = {4, 2, 7, 9};
    int size = 4;
    size--;
    int top = stack[size];
    printf("%d\\n", top);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int stack[4] = {4, 2, 7, 9};
    int size = 4;
    size--;
    int top = stack[size];
    cout << top << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] stack = {4, 2, 7, 9};
        int size = 4;
        size--;
        int top = stack[size];
        System.out.println(top);
    }
}`,
  python: `def main():
    stack = [4, 2, 7, 9]
    top = stack.pop()
    print(top)
main()`,
};

export function buildPopTrace(lang: Language): PipelineStage[] {
  const L = POP_LINES[lang];
  const stack = [4, 2, 7, 9];
  let size = 4;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the stack", `stack = [${stack.join(", ")}]`, L.declare, snapshot(stack, { active: [size - 1], pointers: [pointer("top", size - 1)] })));
  size--;
  stages.push(stage("size--", `The top pointer moves down to index ${size - 1} first.`, L.sizeUpdate, snapshot(stack.slice(0, size + 1), { active: [size], pointers: [pointer("top", size - 1)] })));
  const top = stack[size];
  stages.push(stage(`top = stack[${size}]`, `The value at the new top index, ${top}, is read out, no shifting needed, unlike a queue's dequeue. The variable top is now assigned the value ${top}.`, L.pop, snapshot(stack.slice(0, size), { done: stack.slice(0, size).map((_, i) => i), pointers: size > 0 ? [pointer("top", size - 1)] : [], counter: { label: "top (variable)", value: top } })));
  stages.push(stage("Print the popped value", `${PRINT_VERB[lang]} the value that left the stack: ${top}.`, L.print, snapshot(stack.slice(0, size), { done: stack.slice(0, size).map((_, i) => i), pointers: size > 0 ? [pointer("top", size - 1)] : [], counter: { label: "top (variable)", value: top } }), String(top)));

  return stages;
}

/* ----------------------------- Basic Operations: Peek ----------------------------- */

const STACK_PEEK_LINES: Record<Language, { enterMain: number; declare: number; peek: number; print: number }> = {
  c: { enterMain: 2, declare: 3, peek: 5, print: 6 },
  cpp: { enterMain: 3, declare: 4, peek: 6, print: 7 },
  java: { enterMain: 2, declare: 3, peek: 5, print: 6 },
  python: { enterMain: 5, declare: 2, peek: 3, print: 4 },
};

export const stackPeekCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int stack[4] = {4, 2, 7, 9};
    int size = 4;
    int top = stack[size - 1];
    printf("%d\\n", top);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int stack[4] = {4, 2, 7, 9};
    int size = 4;
    int top = stack[size - 1];
    cout << top << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] stack = {4, 2, 7, 9};
        int size = 4;
        int top = stack[size - 1];
        System.out.println(top);
    }
}`,
  python: `def main():
    stack = [4, 2, 7, 9]
    top = stack[-1]
    print(top)
main()`,
};

export function buildStackPeekTrace(lang: Language): PipelineStage[] {
  const L = STACK_PEEK_LINES[lang];
  const stack = [4, 2, 7, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the stack", `stack = [${stack.join(", ")}]`, L.declare, snapshot(stack, { pointers: [pointer("top", stack.length - 1)] })));
  stages.push(stage("Read the top", `top = stack[${stack.length - 1}] = ${stack[stack.length - 1]}, nothing is removed. The variable top is now assigned the value ${stack[stack.length - 1]}.`, L.peek, snapshot(stack, { active: [stack.length - 1], pointers: [pointer("top", stack.length - 1)], counter: { label: "top (variable)", value: stack[stack.length - 1] } })));
  stages.push(stage("Print the top value", `${PRINT_VERB[lang]} the top element: ${stack[stack.length - 1]}.`, L.print, snapshot(stack, { active: [stack.length - 1], pointers: [pointer("top", stack.length - 1)], counter: { label: "top (variable)", value: stack[stack.length - 1] } }), String(stack[stack.length - 1])));

  return stages;
}

/* ----------------------------- Stack Using Queue ----------------------------- */

const STACK_FROM_QUEUE_LINES: Record<Language, { enterMain: number; declare: number; push1: number; push2: number; rotate: number; pop: number; print: number }> = {
  c: { enterMain: 2, declare: 3, push1: 4, push2: 5, rotate: 6, pop: 8, print: 9 },
  cpp: { enterMain: 4, declare: 5, push1: 6, push2: 7, rotate: 8, pop: 11, print: 13 },
  java: { enterMain: 4, declare: 5, push1: 6, push2: 7, rotate: 8, pop: 10, print: 11 },
  python: { enterMain: 10, declare: 3, push1: 4, push2: 5, rotate: 6, pop: 8, print: 9 },
};

export const stackFromQueueCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int q[10], front = 0, rear = 0;
    q[rear++] = 1;
    q[rear++] = 2;
    int x = q[front++];
    q[rear++] = x;
    int top = q[front++];
    printf("%d\\n", top);
    return 0;
}`,
  cpp: `#include <iostream>
#include <queue>
using namespace std;
int main() {
    queue<int> q;
    q.push(1);
    q.push(2);
    int x = q.front();
    q.pop();
    q.push(x);
    int top = q.front();
    q.pop();
    cout << top << endl;
    return 0;
}`,
  java: `import java.util.LinkedList;
import java.util.Queue;
public class Main {
    public static void main(String[] args) {
        Queue<Integer> q = new LinkedList<>();
        q.offer(1);
        q.offer(2);
        int x = q.poll();
        q.offer(x);
        int top = q.poll();
        System.out.println(top);
    }
}`,
  python: `from collections import deque
def main():
    q = deque()
    q.append(1)
    q.append(2)
    x = q.popleft()
    q.append(x)
    top = q.popleft()
    print(top)
main()`,
};

export function buildStackFromQueueTrace(lang: Language): PipelineStage[] {
  const L = STACK_FROM_QUEUE_LINES[lang];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  let q: number[] = [];

  stages.push(stage("Declare an empty queue", "A single queue will stand in for the stack, the trick is making push() do extra work.", L.declare, snapshot(q)));

  q.push(1);
  stages.push(stage("push(1): enqueue 1", `The queue was empty, so no rotation is needed: queue is now [${q.join(", ")}].`, L.push1, snapshot(q, { done: q.map((_, i) => i) })));

  q.push(2);
  stages.push(stage("push(2): enqueue 2", `2 joins the back: queue is now [${q.join(", ")}].`, L.push2, snapshot(q, { active: [q.length - 1] })));

  const rotated = q.shift()!;
  q.push(rotated);
  stages.push(
    stage(
      "Rotate once: dequeue the front, enqueue it back",
      `There was 1 element before this push, so the queue rotates once: ${rotated} moves from the front to the back, giving [${q.join(", ")}]. The most recently pushed value (2) is now at the front, exactly where pop() will look.`,
      L.rotate,
      snapshot(q, { done: q.map((_, i) => i) })
    )
  );

  const top = q.shift()!;
  stages.push(
    stage(
      "pop(): dequeue the front",
      `The front of the queue, ${top}, is removed and returned, and ${top} is indeed the last value pushed, so LIFO order holds.`,
      L.pop,
      snapshot(q, { done: q.map((_, i) => i) })
    )
  );
  stages.push(stage("Print the popped value", `${PRINT_VERB[lang]} the result: ${top}.`, L.print, snapshot(q, { done: q.map((_, i) => i) }), String(top)));

  return stages;
}
