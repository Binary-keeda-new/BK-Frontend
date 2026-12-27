import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, pointer, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

/* ----------------------------- Basic Operations: Enqueue ----------------------------- */

interface EnqueueLines {
  enterMain: number;
  usingNamespace?: number;
  declareQueue: number;
  declareSize?: number;
  write: number;
  sizeUpdate?: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end?: number;
}

const ENQUEUE_LINES: Record<Language, EnqueueLines> = {
  c: { enterMain: 2, declareQueue: 3, declareSize: 4, write: 5, sizeUpdate: 6, print: 7, returnLine: 8, end: 9 },
  cpp: { enterMain: 3, usingNamespace: 2, declareQueue: 4, declareSize: 5, write: 6, sizeUpdate: 7, print: 8, returnLine: 9, end: 10 },
  java: { enterMain: 2, declareQueue: 3, declareSize: 4, write: 5, sizeUpdate: 6, print: 7, methodEnd: 8, end: 9 },
  python: { enterMain: 5, declareQueue: 2, write: 3, print: 4 },
};

export const enqueueCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int queue[6] = {4, 2, 7, 1, 0, 0};
    int size = 4;
    queue[size] = 9;
    size++;
    for (int i = 0; i < size; i++) printf("%d ", queue[i]);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int queue[6] = {4, 2, 7, 1, 0, 0};
    int size = 4;
    queue[size] = 9;
    size++;
    for (int i = 0; i < size; i++) cout << queue[i] << " ";
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] queue = {4, 2, 7, 1, 0, 0};
        int size = 4;
        queue[size] = 9;
        size++;
        for (int i = 0; i < size; i++) System.out.print(queue[i] + " ");
    }
}`,
  python: `def main():
    queue = [4, 2, 7, 1]
    queue.append(9)
    print(*queue)
main()`,
};

export function buildEnqueueTrace(lang: Language): PipelineStage[] {
  const L = ENQUEUE_LINES[lang];
  const queue = [4, 2, 7, 1, 0, 0];
  let size = 4;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  if (L.usingNamespace) {
    stages.push(stage("using namespace std;", "Lets the rest of the code write cout instead of std::cout.", L.usingNamespace, snapshot([])));
  }

  stages.push(stage("Declare the queue", `queue holds ${size} elements; front is index 0, rear is index ${size - 1}.`, L.declareQueue, snapshot(queue.slice(0, size))));
  if (L.declareSize) {
    stages.push(stage("Declare size", `size = ${size} tracks how many slots are currently in use.`, L.declareSize, snapshot(queue.slice(0, size))));
  }

  queue[size] = 9;
  stages.push(stage(`queue[${size}] = 9`, `The new value is written right after the current rear, at index ${size}.`, L.write, snapshot(queue.slice(0, size + 1), { active: [size] })));
  size++;
  stages.push(stage("size++", `size grows to ${size}, enqueue only ever touches the back, so it's O(1).`, L.sizeUpdate ?? L.write, snapshot(queue.slice(0, size), { done: queue.slice(0, size).map((_, i) => i) })));
  stages.push(stage("Print the queue", `${PRINT_VERB[lang]} every slot: [${queue.slice(0, size).join(", ")}].`, L.print, snapshot(queue.slice(0, size), { done: queue.slice(0, size).map((_, i) => i) }), queue.slice(0, size).join(" ")));

  const finalState = snapshot(queue.slice(0, size), { done: queue.slice(0, size).map((_, i) => i) });
  const finalOutput = queue.slice(0, size).join(" ");
  if (L.returnLine) {
    stages.push(stage("Return 0", "Signals that the program finished successfully.", L.returnLine, finalState, finalOutput));
  }
  if (L.methodEnd) {
    stages.push(stage("End of main()", "The method body is complete.", L.methodEnd, finalState, finalOutput));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, finalState, finalOutput));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Dequeue ----------------------------- */

interface DequeueLines {
  enterMain: number;
  usingNamespace?: number;
  declareQueue: number;
  declareSize?: number;
  captureFront: number;
  cond: number;
  shift: number;
  iterEnd?: number;
  shrink: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end?: number;
}

const DEQUEUE_LINES: Record<Language, DequeueLines> = {
  c: { enterMain: 2, declareQueue: 3, declareSize: 4, captureFront: 5, cond: 6, shift: 7, iterEnd: 8, shrink: 9, print: 10, returnLine: 11, end: 12 },
  cpp: { enterMain: 3, usingNamespace: 2, declareQueue: 4, declareSize: 5, captureFront: 6, cond: 7, shift: 8, iterEnd: 9, shrink: 10, print: 11, returnLine: 12, end: 13 },
  java: { enterMain: 2, declareQueue: 3, declareSize: 4, captureFront: 5, cond: 6, shift: 7, iterEnd: 8, shrink: 9, print: 10, methodEnd: 11, end: 12 },
  python: { enterMain: 5, declareQueue: 2, captureFront: 3, cond: 3, shift: 3, shrink: 3, print: 4 },
};

export const dequeueCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int queue[5] = {4, 2, 7, 1, 0};
    int size = 4;
    int front = queue[0];
    for (int i = 0; i < size - 1; i++) {
        queue[i] = queue[i + 1];
    }
    size--;
    printf("%d\\n", front);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int queue[5] = {4, 2, 7, 1, 0};
    int size = 4;
    int front = queue[0];
    for (int i = 0; i < size - 1; i++) {
        queue[i] = queue[i + 1];
    }
    size--;
    cout << front << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] queue = {4, 2, 7, 1, 0};
        int size = 4;
        int front = queue[0];
        for (int i = 0; i < size - 1; i++) {
            queue[i] = queue[i + 1];
        }
        size--;
        System.out.println(front);
    }
}`,
  python: `def main():
    queue = [4, 2, 7, 1]
    front = queue.pop(0)
    print(front)
main()`,
};

export function buildDequeueTrace(lang: Language): PipelineStage[] {
  const L = DEQUEUE_LINES[lang];
  const queue = [4, 2, 7, 1, 0];
  let size = 4;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  if (L.usingNamespace) {
    stages.push(stage("using namespace std;", "Lets the rest of the code write cout instead of std::cout.", L.usingNamespace, snapshot([])));
  }

  stages.push(stage("Declare the queue", `queue = [${queue.slice(0, size).join(", ")}]`, L.declareQueue, snapshot(queue.slice(0, size))));
  if (L.declareSize) {
    stages.push(stage("Declare size", `size = ${size} tracks how many slots are currently in use.`, L.declareSize, snapshot(queue.slice(0, size))));
  }
  const front = queue[0];
  stages.push(stage("Capture the front value", `front = queue[0] = ${front}, saved before it's overwritten.`, L.captureFront, snapshot(queue.slice(0, size), { active: [0] })));

  for (let i = 0; i < size - 1; i++) {
    stages.push(stage(`Check i < ${size - 1}`, `i = ${i}: still before the last used slot, so the next value shifts left.`, L.cond, snapshot(queue.slice(0, size), { active: [i, i + 1] })));
    queue[i] = queue[i + 1];
    stages.push(stage(`queue[${i}] = queue[${i + 1}]`, `Every element shifts one slot toward the front, keeping the queue contiguous.`, L.shift, snapshot(queue.slice(0, size), { active: [i] })));
    if (L.iterEnd) {
      stages.push(stage("End of this iteration", `The loop condition is rechecked for the next index.`, L.iterEnd, snapshot(queue.slice(0, size), { active: [i] })));
    }
  }

  size--;
  stages.push(stage("size--", `The logical size shrinks to ${size}.`, L.shrink, snapshot(queue.slice(0, size))));
  stages.push(stage("Print the dequeued value", `${PRINT_VERB[lang]} the value that left the queue: ${front}.`, L.print, snapshot(queue.slice(0, size), { done: queue.slice(0, size).map((_, i) => i) }), String(front)));

  const finalState = snapshot(queue.slice(0, size), { done: queue.slice(0, size).map((_, i) => i) });
  if (L.returnLine) {
    stages.push(stage("Return 0", "Signals that the program finished successfully.", L.returnLine, finalState, String(front)));
  }
  if (L.methodEnd) {
    stages.push(stage("End of main()", "The method body is complete.", L.methodEnd, finalState, String(front)));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, finalState, String(front)));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Peek ----------------------------- */

interface PeekLines {
  enterMain: number;
  usingNamespace?: number;
  declareQueue: number;
  peek: number;
  print: number;
  returnLine?: number;
  methodEnd?: number;
  end?: number;
}

const PEEK_LINES: Record<Language, PeekLines> = {
  c: { enterMain: 2, declareQueue: 3, peek: 4, print: 5, returnLine: 6, end: 7 },
  cpp: { enterMain: 3, usingNamespace: 2, declareQueue: 4, peek: 5, print: 6, returnLine: 7, end: 8 },
  java: { enterMain: 2, declareQueue: 3, peek: 4, print: 5, methodEnd: 6, end: 7 },
  python: { enterMain: 5, declareQueue: 2, peek: 3, print: 4 },
};

export const peekCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int queue[4] = {2, 7, 1, 9};
    int front = queue[0];
    printf("%d\\n", front);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;
int main() {
    int queue[4] = {2, 7, 1, 9};
    int front = queue[0];
    cout << front << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] queue = {2, 7, 1, 9};
        int front = queue[0];
        System.out.println(front);
    }
}`,
  python: `def main():
    queue = [2, 7, 1, 9]
    front = queue[0]
    print(front)
main()`,
};

export function buildPeekTrace(lang: Language): PipelineStage[] {
  const L = PEEK_LINES[lang];
  const queue = [2, 7, 1, 9];
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  if (L.usingNamespace) {
    stages.push(stage("using namespace std;", "Lets the rest of the code write cout instead of std::cout.", L.usingNamespace, snapshot([])));
  }

  stages.push(stage("Declare the queue", `queue = [${queue.join(", ")}]`, L.declareQueue, snapshot(queue)));
  stages.push(stage("Read the front", `front = queue[0] = ${queue[0]}, nothing is removed.`, L.peek, snapshot(queue, { active: [0] })));
  stages.push(stage("Print the front value", `${PRINT_VERB[lang]} the front element: ${queue[0]}.`, L.print, snapshot(queue, { active: [0] }), String(queue[0])));

  const finalState = snapshot(queue, { active: [0] });
  if (L.returnLine) {
    stages.push(stage("Return 0", "Signals that the program finished successfully.", L.returnLine, finalState, String(queue[0])));
  }
  if (L.methodEnd) {
    stages.push(stage("End of main()", "The method body is complete.", L.methodEnd, finalState, String(queue[0])));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, finalState, String(queue[0])));
  }

  return stages;
}

