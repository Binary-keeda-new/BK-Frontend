import type { SourceByLanguage } from "@/lib/engine/types";

export const pushViaQueueCode: SourceByLanguage = {
  cpp: {
    code: `void push(queue<int>& q, int value) {
    q.push(value);
    int rotations = q.size() - 1;
    for (int i = 0; i < rotations; i++) {
        q.push(q.front());
        q.pop();
    }
}`,
    lineMap: { start: 1, enqueue: 2, rotate: 5, done: 8 },
  },
  python: {
    code: `def push(q, value):
    q.append(value)
    rotations = len(q) - 1
    for _ in range(rotations):
        q.append(q.popleft())`,
    lineMap: { start: 1, enqueue: 2, rotate: 5, done: 5 },
  },
  java: {
    code: `void push(Queue<Integer> q, int value) {
    q.add(value);
    int rotations = q.size() - 1;
    for (int i = 0; i < rotations; i++) {
        q.add(q.poll());
    }
}`,
    lineMap: { start: 1, enqueue: 2, rotate: 5, done: 7 },
  },
  c: {
    code: `typedef struct {
    int data[MAX_SIZE];
    int size;
} Queue;

void push(Queue* q, int value) {
    q->data[q->size++] = value;
    int rotations = q->size - 1;
    for (int i = 0; i < rotations; i++) {
        int front = q->data[0];
        for (int j = 0; j < q->size - 1; j++) {
            q->data[j] = q->data[j + 1];
        }
        q->data[q->size - 1] = front;
    }
}`,
    lineMap: { start: 6, enqueue: 7, rotate: 14, done: 16 },
  },
};

export const popViaQueueCode: SourceByLanguage = {
  cpp: {
    code: `int pop(queue<int>& q) {
    int front = q.front();
    q.pop();
    return front;
}`,
    lineMap: { start: 2, done: 4 },
  },
  python: {
    code: `def pop(q):
    return q.popleft()`,
    lineMap: { start: 2, done: 2 },
  },
  java: {
    code: `int pop(Queue<Integer> q) {
    return q.poll();
}`,
    lineMap: { start: 2, done: 2 },
  },
  c: {
    code: `int pop(Queue* q) {
    int front = q->data[0];
    for (int j = 0; j < q->size - 1; j++) {
        q->data[j] = q->data[j + 1];
    }
    q->size--;
    return front;
}`,
    lineMap: { start: 2, done: 7 },
  },
};

export const enqueueViaStacksCode: SourceByLanguage = {
  cpp: {
    code: `void enqueue(stack<int>& inS, int value) {
    inS.push(value);
}`,
    lineMap: { start: 1, done: 2 },
  },
  python: {
    code: `def enqueue(in_stack, value):
    in_stack.append(value)`,
    lineMap: { start: 1, done: 2 },
  },
  java: {
    code: `void enqueue(Deque<Integer> inStack, int value) {
    inStack.push(value);
}`,
    lineMap: { start: 1, done: 2 },
  },
  c: {
    code: `typedef struct {
    int data[MAX_SIZE];
    int top;
} Stack;

void enqueue(Stack* inS, int value) {
    inS->data[++inS->top] = value;
}`,
    lineMap: { start: 6, done: 7 },
  },
};

export const dequeueViaStacksCode: SourceByLanguage = {
  cpp: {
    code: `int dequeue(stack<int>& inS, stack<int>& outS) {
    if (outS.empty()) {
        while (!inS.empty()) {
            outS.push(inS.top());
            inS.pop();
        }
    }
    int front = outS.top();
    outS.pop();
    return front;
}`,
    lineMap: { start: 2, "transfer-start": 2, transfer: 5, done: 9 },
  },
  python: {
    code: `def dequeue(in_stack, out_stack):
    if not out_stack:
        while in_stack:
            out_stack.append(in_stack.pop())
    return out_stack.pop()`,
    lineMap: { start: 2, "transfer-start": 2, transfer: 4, done: 5 },
  },
  java: {
    code: `int dequeue(Deque<Integer> inStack, Deque<Integer> outStack) {
    if (outStack.isEmpty()) {
        while (!inStack.isEmpty()) {
            outStack.push(inStack.pop());
        }
    }
    return outStack.pop();
}`,
    lineMap: { start: 2, "transfer-start": 2, transfer: 4, done: 7 },
  },
  c: {
    code: `int dequeue(Stack* inS, Stack* outS) {
    if (outS->top == -1) {
        while (inS->top != -1) {
            outS->data[++outS->top] = inS->data[inS->top--];
        }
    }
    return outS->data[outS->top--];
}`,
    lineMap: { start: 2, "transfer-start": 2, transfer: 4, done: 7 },
  },
};
