import type { SourceByLanguage } from "@/lib/engine/types";

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `struct DynamicArray {
    int* data;
    int size;
    int capacity;
};

void insertAt(DynamicArray& arr, int index, int value) {
    if (index < 0 || index > arr.size) {
        return; // invalid index
    }
    if (arr.size + 1 > arr.capacity) {
        int newCapacity = arr.capacity * 2;
        int* newData = new int[newCapacity];
        for (int i = 0; i < arr.size; i++) newData[i] = arr.data[i];
        delete[] arr.data;
        arr.data = newData;
        arr.capacity = newCapacity;
    }
    for (int i = arr.size; i > index; i--) {
        arr.data[i] = arr.data[i - 1];
    }
    arr.data[index] = value;
    arr.size++;
}`,
    lineMap: { start: 7, error: 9, grow: 11, shift: 20, place: 22, done: 23 },
  },
  python: {
    code: `class DynamicArray:
    def __init__(self, values, capacity):
        self.data = list(values) + [0] * (capacity - len(values))
        self.size = len(values)
        self.capacity = capacity

    def insert_at(self, index, value):
        if index < 0 or index > self.size:
            return  # invalid index
        if self.size + 1 > self.capacity:
            self.capacity *= 2
            self.data += [0] * (self.capacity - len(self.data))
        for i in range(self.size, index, -1):
            self.data[i] = self.data[i - 1]
        self.data[index] = value
        self.size += 1`,
    lineMap: { start: 7, error: 9, grow: 10, shift: 14, place: 15, done: 16 },
  },
  java: {
    code: `class DynamicArray {
    int[] data;
    int size;
    int capacity;

    void insertAt(int index, int value) {
        if (index < 0 || index > size) {
            return; // invalid index
        }
        if (size + 1 > capacity) {
            capacity *= 2;
            data = java.util.Arrays.copyOf(data, capacity);
        }
        for (int i = size; i > index; i--) {
            data[i] = data[i - 1];
        }
        data[index] = value;
        size++;
    }
}`,
    lineMap: { start: 6, error: 8, grow: 10, shift: 15, place: 17, done: 18 },
  },
  c: {
    code: `typedef struct {
    int* data;
    int size;
    int capacity;
} DynamicArray;

void insertAt(DynamicArray* arr, int index, int value) {
    if (index < 0 || index > arr->size) {
        return; // invalid index
    }
    if (arr->size + 1 > arr->capacity) {
        arr->capacity *= 2;
        int* newData = (int*)malloc(sizeof(int) * arr->capacity);
        for (int i = 0; i < arr->size; i++) newData[i] = arr->data[i];
        free(arr->data);
        arr->data = newData;
    }
    for (int i = arr->size; i > index; i--) {
        arr->data[i] = arr->data[i - 1];
    }
    arr->data[index] = value;
    arr->size++;
}`,
    lineMap: { start: 7, error: 9, grow: 11, shift: 19, place: 21, done: 22 },
  },
};

export const deleteCode: SourceByLanguage = {
  cpp: {
    code: `void deleteAt(DynamicArray& arr, int index) {
    if (arr.size == 0 || index < 0 || index >= arr.size) {
        return; // invalid index or empty
    }
    for (int i = index; i < arr.size - 1; i++) {
        arr.data[i] = arr.data[i + 1];
    }
    arr.size--;
}`,
    lineMap: { start: 1, error: 3, shift: 6, done: 8 },
  },
  python: {
    code: `def delete_at(self, index):
    if self.size == 0 or index < 0 or index >= self.size:
        return  # invalid index or empty
    for i in range(index, self.size - 1):
        self.data[i] = self.data[i + 1]
    self.size -= 1`,
    lineMap: { start: 1, error: 3, shift: 5, done: 6 },
  },
  java: {
    code: `void deleteAt(int index) {
    if (size == 0 || index < 0 || index >= size) {
        return; // invalid index or empty
    }
    for (int i = index; i < size - 1; i++) {
        data[i] = data[i + 1];
    }
    size--;
}`,
    lineMap: { start: 1, error: 3, shift: 6, done: 8 },
  },
  c: {
    code: `void deleteAt(DynamicArray* arr, int index) {
    if (arr->size == 0 || index < 0 || index >= arr->size) {
        return; // invalid index or empty
    }
    for (int i = index; i < arr->size - 1; i++) {
        arr->data[i] = arr->data[i + 1];
    }
    arr->size--;
}`,
    lineMap: { start: 1, error: 3, shift: 6, done: 8 },
  },
};

export const updateCode: SourceByLanguage = {
  cpp: {
    code: `void updateAt(DynamicArray& arr, int index, int value) {
    if (index < 0 || index >= arr.size) {
        return; // invalid index
    }
    arr.data[index] = value;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  python: {
    code: `def update_at(self, index, value):
    if index < 0 or index >= self.size:
        return  # invalid index
    self.data[index] = value`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `void updateAt(int index, int value) {
    if (index < 0 || index >= size) {
        return; // invalid index
    }
    data[index] = value;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  c: {
    code: `void updateAt(DynamicArray* arr, int index, int value) {
    if (index < 0 || index >= arr->size) {
        return; // invalid index
    }
    arr->data[index] = value;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
};
