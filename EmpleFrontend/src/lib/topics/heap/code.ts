import type { SourceByLanguage } from "@/lib/engine/types";

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `void insertHeap(vector<int>& heap, int value, bool isMin) {
    heap.push_back(value);
    int index = heap.size() - 1;
    while (index > 0) {
        int parent = (index - 1) / 2;
        bool violatesOrder = isMin ? heap[index] < heap[parent] : heap[index] > heap[parent];
        if (!violatesOrder) break;
        swap(heap[index], heap[parent]);
        index = parent;
    }
}`,
    lineMap: { start: 2, "insert-leaf": 3, compare: 6, swap: 8, settle: 11 },
  },
  python: {
    code: `def insert_heap(heap, value, is_min):
    heap.append(value)
    index = len(heap) - 1
    while index > 0:
        parent = (index - 1) // 2
        violates = heap[index] < heap[parent] if is_min else heap[index] > heap[parent]
        if not violates:
            break
        heap[index], heap[parent] = heap[parent], heap[index]
        index = parent`,
    lineMap: { start: 2, "insert-leaf": 3, compare: 6, swap: 9, settle: 10 },
  },
  java: {
    code: `void insertHeap(List<Integer> heap, int value, boolean isMin) {
    heap.add(value);
    int index = heap.size() - 1;
    while (index > 0) {
        int parent = (index - 1) / 2;
        boolean violates = isMin ? heap.get(index) < heap.get(parent) : heap.get(index) > heap.get(parent);
        if (!violates) break;
        Collections.swap(heap, index, parent);
        index = parent;
    }
}`,
    lineMap: { start: 2, "insert-leaf": 3, compare: 6, swap: 8, settle: 11 },
  },
  c: {
    code: `void insertHeap(int* heap, int* size, int value, int isMin) {
    heap[*size] = value;
    int index = (*size)++;
    while (index > 0) {
        int parent = (index - 1) / 2;
        int violates = isMin ? heap[index] < heap[parent] : heap[index] > heap[parent];
        if (!violates) break;
        int temp = heap[index];
        heap[index] = heap[parent];
        heap[parent] = temp;
        index = parent;
    }
}`,
    lineMap: { start: 2, "insert-leaf": 3, compare: 6, swap: 9, settle: 13 },
  },
};

export const extractCode: SourceByLanguage = {
  cpp: {
    code: `int extractRoot(vector<int>& heap, bool isMin) {
    if (heap.empty()) {
        return -1; // heap is empty
    }
    int root = heap[0];
    heap[0] = heap.back();
    heap.pop_back();
    int index = 0;
    int n = heap.size();
    while (true) {
        int left = 2 * index + 1, right = 2 * index + 2;
        int better = index;
        if (left < n && (isMin ? heap[left] < heap[better] : heap[left] > heap[better])) better = left;
        if (right < n && (isMin ? heap[right] < heap[better] : heap[right] > heap[better])) better = right;
        if (better == index) break;
        swap(heap[index], heap[better]);
        index = better;
    }
    return root;
}`,
    lineMap: { start: 5, error: 3, "move-last": 6, compare: 13, swap: 16, settle: 19 },
  },
  python: {
    code: `def extract_root(heap, is_min):
    if not heap:
        return None  # heap is empty
    root = heap[0]
    heap[0] = heap[-1]
    heap.pop()
    index = 0
    n = len(heap)
    while True:
        left, right = 2 * index + 1, 2 * index + 2
        better = index
        if left < n and (heap[left] < heap[better] if is_min else heap[left] > heap[better]):
            better = left
        if right < n and (heap[right] < heap[better] if is_min else heap[right] > heap[better]):
            better = right
        if better == index:
            break
        heap[index], heap[better] = heap[better], heap[index]
        index = better
    return root`,
    lineMap: { start: 4, error: 3, "move-last": 5, compare: 12, swap: 18, settle: 20 },
  },
  java: {
    code: `int extractRoot(List<Integer> heap, boolean isMin) {
    if (heap.isEmpty()) {
        return -1; // heap is empty
    }
    int root = heap.get(0);
    heap.set(0, heap.get(heap.size() - 1));
    heap.remove(heap.size() - 1);
    int index = 0;
    int n = heap.size();
    while (true) {
        int left = 2 * index + 1, right = 2 * index + 2;
        int better = index;
        if (left < n && (isMin ? heap.get(left) < heap.get(better) : heap.get(left) > heap.get(better))) better = left;
        if (right < n && (isMin ? heap.get(right) < heap.get(better) : heap.get(right) > heap.get(better))) better = right;
        if (better == index) break;
        Collections.swap(heap, index, better);
        index = better;
    }
    return root;
}`,
    lineMap: { start: 5, error: 3, "move-last": 6, compare: 13, swap: 16, settle: 19 },
  },
  c: {
    code: `int extractRoot(int* heap, int* size, int isMin) {
    if (*size == 0) {
        return -1; // heap is empty
    }
    int root = heap[0];
    heap[0] = heap[*size - 1];
    (*size)--;
    int index = 0;
    int n = *size;
    while (1) {
        int left = 2 * index + 1, right = 2 * index + 2;
        int better = index;
        if (left < n && (isMin ? heap[left] < heap[better] : heap[left] > heap[better])) better = left;
        if (right < n && (isMin ? heap[right] < heap[better] : heap[right] > heap[better])) better = right;
        if (better == index) break;
        int temp = heap[index];
        heap[index] = heap[better];
        heap[better] = temp;
        index = better;
    }
    return root;
}`,
    lineMap: { start: 5, error: 3, "move-last": 6, compare: 13, swap: 16, settle: 21 },
  },
};

export const peekCode: SourceByLanguage = {
  cpp: {
    code: `int peekRoot(vector<int>& heap) {
    if (heap.empty()) {
        return -1; // heap is empty
    }
    return heap[0];
}`,
    lineMap: { error: 3, done: 5 },
  },
  python: {
    code: `def peek_root(heap):
    if not heap:
        return None  # heap is empty
    return heap[0]`,
    lineMap: { error: 3, done: 4 },
  },
  java: {
    code: `int peekRoot(List<Integer> heap) {
    if (heap.isEmpty()) {
        return -1; // heap is empty
    }
    return heap.get(0);
}`,
    lineMap: { error: 3, done: 5 },
  },
  c: {
    code: `int peekRoot(int* heap, int size) {
    if (size == 0) {
        return -1; // heap is empty
    }
    return heap[0];
}`,
    lineMap: { error: 3, done: 5 },
  },
};

export const buildCode: SourceByLanguage = {
  cpp: {
    code: `void buildHeap(vector<int>& heap, bool isMin) {
    int n = heap.size();
    for (int i = n / 2 - 1; i >= 0; i--) {
        int index = i;
        while (true) {
            int left = 2 * index + 1, right = 2 * index + 2;
            int better = index;
            if (left < n && (isMin ? heap[left] < heap[better] : heap[left] > heap[better])) better = left;
            if (right < n && (isMin ? heap[right] < heap[better] : heap[right] > heap[better])) better = right;
            if (better == index) break;
            swap(heap[index], heap[better]);
            index = better;
        }
    }
}`,
    lineMap: { start: 3, compare: 8, swap: 11, done: 15 },
  },
  python: {
    code: `def build_heap(heap, is_min):
    n = len(heap)
    for i in range(n // 2 - 1, -1, -1):
        index = i
        while True:
            left, right = 2 * index + 1, 2 * index + 2
            better = index
            if left < n and (heap[left] < heap[better] if is_min else heap[left] > heap[better]):
                better = left
            if right < n and (heap[right] < heap[better] if is_min else heap[right] > heap[better]):
                better = right
            if better == index:
                break
            heap[index], heap[better] = heap[better], heap[index]
            index = better
    return heap`,
    lineMap: { start: 3, compare: 8, swap: 14, done: 16 },
  },
  java: {
    code: `void buildHeap(List<Integer> heap, boolean isMin) {
    int n = heap.size();
    for (int i = n / 2 - 1; i >= 0; i--) {
        int index = i;
        while (true) {
            int left = 2 * index + 1, right = 2 * index + 2;
            int better = index;
            if (left < n && (isMin ? heap.get(left) < heap.get(better) : heap.get(left) > heap.get(better))) better = left;
            if (right < n && (isMin ? heap.get(right) < heap.get(better) : heap.get(right) > heap.get(better))) better = right;
            if (better == index) break;
            Collections.swap(heap, index, better);
            index = better;
        }
    }
}`,
    lineMap: { start: 3, compare: 8, swap: 11, done: 15 },
  },
  c: {
    code: `void buildHeap(int* heap, int n, int isMin) {
    for (int i = n / 2 - 1; i >= 0; i--) {
        int index = i;
        while (1) {
            int left = 2 * index + 1, right = 2 * index + 2;
            int better = index;
            if (left < n && (isMin ? heap[left] < heap[better] : heap[left] > heap[better])) better = left;
            if (right < n && (isMin ? heap[right] < heap[better] : heap[right] > heap[better])) better = right;
            if (better == index) break;
            int temp = heap[index];
            heap[index] = heap[better];
            heap[better] = temp;
            index = better;
        }
    }
}`,
    lineMap: { start: 2, compare: 7, swap: 10, done: 16 },
  },
};
