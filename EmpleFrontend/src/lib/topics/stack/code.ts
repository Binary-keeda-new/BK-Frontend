import type { SourceByLanguage } from "@/lib/engine/types";

export const pushCode: SourceByLanguage = {
  cpp: {
    code: `struct Stack {
    int data[MAX_SIZE];
    int top; // -1 means empty
};

void push(Stack& s, int value) {
    if (s.top == MAX_SIZE - 1) {
        return; // stack overflow
    }
    s.data[++s.top] = value;
}`,
    lineMap: { check: 7, error: 8, increment: 10, done: 10 },
  },
  python: {
    code: `def push(self, value):
    if len(self.data) >= self.max_size:
        return  # stack overflow
    self.data.append(value)`,
    lineMap: { check: 2, error: 3, increment: 4, done: 4 },
  },
  java: {
    code: `void push(int value) {
    if (top == data.length - 1) {
        return; // stack overflow
    }
    data[++top] = value;
}`,
    lineMap: { check: 2, error: 3, increment: 5, done: 5 },
  },
  c: {
    code: `void push(Stack* s, int value) {
    if (s->top == MAX_SIZE - 1) {
        return; // stack overflow
    }
    s->data[++(s->top)] = value;
}`,
    lineMap: { check: 2, error: 3, increment: 5, done: 5 },
  },
};

export const popCode: SourceByLanguage = {
  cpp: {
    code: `int pop(Stack& s) {
    if (s.top == -1) {
        return -1; // stack underflow
    }
    return s.data[s.top--];
}`,
    lineMap: { check: 2, error: 3, read: 5, done: 5 },
  },
  python: {
    code: `def pop(self):
    if not self.data:
        return None  # stack underflow
    return self.data.pop()`,
    lineMap: { check: 2, error: 3, read: 4, done: 4 },
  },
  java: {
    code: `int pop() {
    if (top == -1) {
        return -1; // stack underflow
    }
    return data[top--];
}`,
    lineMap: { check: 2, error: 3, read: 5, done: 5 },
  },
  c: {
    code: `int pop(Stack* s) {
    if (s->top == -1) {
        return -1; // stack underflow
    }
    return s->data[(s->top)--];
}`,
    lineMap: { check: 2, error: 3, read: 5, done: 5 },
  },
};

export const peekCode: SourceByLanguage = {
  cpp: {
    code: `int peek(Stack& s) {
    if (s.top == -1) {
        return -1; // empty
    }
    return s.data[s.top];
}`,
    lineMap: { check: 2, error: 3, done: 5 },
  },
  python: {
    code: `def peek(self):
    if not self.data:
        return None  # empty
    return self.data[-1]`,
    lineMap: { check: 2, error: 3, done: 4 },
  },
  java: {
    code: `int peek() {
    if (top == -1) {
        return -1; // empty
    }
    return data[top];
}`,
    lineMap: { check: 2, error: 3, done: 5 },
  },
  c: {
    code: `int peek(Stack* s) {
    if (s->top == -1) {
        return -1; // empty
    }
    return s->data[s->top];
}`,
    lineMap: { check: 2, error: 3, done: 5 },
  },
};

export const isEmptyCode: SourceByLanguage = {
  cpp: {
    code: `bool isEmpty(Stack& s) {
    return s.top == -1;
}`,
    lineMap: { done: 2 },
  },
  python: {
    code: `def is_empty(self):
    return len(self.data) == 0`,
    lineMap: { done: 2 },
  },
  java: {
    code: `boolean isEmpty() {
    return top == -1;
}`,
    lineMap: { done: 2 },
  },
  c: {
    code: `int isEmpty(Stack* s) {
    return s->top == -1;
}`,
    lineMap: { done: 2 },
  },
};
