import type { SourceByLanguage } from "@/lib/engine/types";

export const enqueueCode: SourceByLanguage = {
  cpp: {
    code: `struct Queue {
    int data[MAX_SIZE];
    int front, rear, size;
};

void enqueue(Queue& q, int value) {
    if (q.size == MAX_SIZE) {
        return; // queue is full
    }
    q.rear = (q.rear + 1) % MAX_SIZE;
    q.data[q.rear] = value;
    q.size++;
}`,
    lineMap: { start: 6, error: 8, done: 12 },
  },
  python: {
    code: `def enqueue(self, value):
    if len(self.data) >= self.max_size:
        return  # queue is full
    self.data.append(value)`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `void enqueue(int value) {
    if (size == data.length) {
        return; // queue is full
    }
    rear = (rear + 1) % data.length;
    data[rear] = value;
    size++;
}`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
  c: {
    code: `void enqueue(Queue* q, int value) {
    if (q->size == MAX_SIZE) {
        return; // queue is full
    }
    q->rear = (q->rear + 1) % MAX_SIZE;
    q->data[q->rear] = value;
    q->size++;
}`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
};

export const dequeueCode: SourceByLanguage = {
  cpp: {
    code: `int dequeue(Queue& q) {
    if (q.size == 0) {
        return -1; // queue is empty
    }
    int value = q.data[q.front];
    q.front = (q.front + 1) % MAX_SIZE;
    q.size--;
    return value;
}`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
  python: {
    code: `def dequeue(self):
    if not self.data:
        return None  # queue is empty
    return self.data.pop(0)`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `int dequeue() {
    if (size == 0) {
        return -1; // queue is empty
    }
    int value = data[front];
    front = (front + 1) % data.length;
    size--;
    return value;
}`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
  c: {
    code: `int dequeue(Queue* q) {
    if (q->size == 0) {
        return -1; // queue is empty
    }
    int value = q->data[q->front];
    q->front = (q->front + 1) % MAX_SIZE;
    q->size--;
    return value;
}`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
};

export const frontCode: SourceByLanguage = {
  cpp: {
    code: `int front(Queue& q) {
    if (q.size == 0) {
        return -1; // empty
    }
    return q.data[q.front];
}`,
    lineMap: { error: 3, done: 5 },
  },
  python: {
    code: `def front(self):
    if not self.data:
        return None  # empty
    return self.data[0]`,
    lineMap: { error: 3, done: 4 },
  },
  java: {
    code: `int front() {
    if (size == 0) {
        return -1; // empty
    }
    return data[front];
}`,
    lineMap: { error: 3, done: 5 },
  },
  c: {
    code: `int front(Queue* q) {
    if (q->size == 0) {
        return -1; // empty
    }
    return q->data[q->front];
}`,
    lineMap: { error: 3, done: 5 },
  },
};

export const rearCode: SourceByLanguage = {
  cpp: {
    code: `int rear(Queue& q) {
    if (q.size == 0) {
        return -1; // empty
    }
    return q.data[q.rear];
}`,
    lineMap: { error: 3, done: 5 },
  },
  python: {
    code: `def rear(self):
    if not self.data:
        return None  # empty
    return self.data[-1]`,
    lineMap: { error: 3, done: 4 },
  },
  java: {
    code: `int rear() {
    if (size == 0) {
        return -1; // empty
    }
    return data[rear];
}`,
    lineMap: { error: 3, done: 5 },
  },
  c: {
    code: `int rear(Queue* q) {
    if (q->size == 0) {
        return -1; // empty
    }
    return q->data[q->rear];
}`,
    lineMap: { error: 3, done: 5 },
  },
};
