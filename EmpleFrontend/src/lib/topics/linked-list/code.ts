import type { SourceByLanguage } from "@/lib/engine/types";

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `struct Node {
    int value;
    Node* next;
};

void insertAt(Node*& head, int index, int value) {
    Node* newNode = new Node{value, nullptr};
    if (index == 0) {
        newNode->next = head;
        head = newNode;
        return;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev != nullptr; i++) {
        prev = prev->next;
    }
    if (prev == nullptr) {
        return; // invalid index
    }
    newNode->next = prev->next;
    prev->next = newNode;
}`,
    lineMap: { create: 7, traverse: 15, error: 18, "link-head": 9, link: 21, done: 21 },
  },
  python: {
    code: `class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

def insert_at(head, index, value):
    new_node = Node(value)
    if index == 0:
        new_node.next = head
        return new_node
    prev = head
    i = 0
    while i < index - 1 and prev is not None:
        prev = prev.next
        i += 1
    if prev is None:
        return head  # invalid index
    new_node.next = prev.next
    prev.next = new_node
    return head`,
    lineMap: { create: 7, traverse: 14, error: 17, "link-head": 9, link: 19, done: 19 },
  },
  java: {
    code: `class Node {
    int value;
    Node next;
    Node(int value) { this.value = value; }
}

Node insertAt(Node head, int index, int value) {
    Node newNode = new Node(value);
    if (index == 0) {
        newNode.next = head;
        return newNode;
    }
    Node prev = head;
    for (int i = 0; i < index - 1 && prev != null; i++) {
        prev = prev.next;
    }
    if (prev == null) {
        return head; // invalid index
    }
    newNode.next = prev.next;
    prev.next = newNode;
    return head;
}`,
    lineMap: { create: 8, traverse: 15, error: 18, "link-head": 10, link: 21, done: 21 },
  },
  c: {
    code: `typedef struct Node {
    int value;
    struct Node* next;
} Node;

Node* insertAt(Node* head, int index, int value) {
    Node* newNode = (Node*)malloc(sizeof(Node));
    newNode->value = value;
    if (index == 0) {
        newNode->next = head;
        return newNode;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev != NULL; i++) {
        prev = prev->next;
    }
    if (prev == NULL) {
        free(newNode);
        return head; // invalid index
    }
    newNode->next = prev->next;
    prev->next = newNode;
    return head;
}`,
    lineMap: { create: 7, traverse: 15, error: 19, "link-head": 10, link: 22, done: 22 },
  },
};

export const deleteCode: SourceByLanguage = {
  cpp: {
    code: `void deleteAt(Node*& head, int index) {
    if (head == nullptr || index < 0) {
        return; // empty list or invalid index
    }
    if (index == 0) {
        Node* toDelete = head;
        head = head->next;
        delete toDelete;
        return;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev->next != nullptr; i++) {
        prev = prev->next;
    }
    if (prev->next == nullptr) {
        return; // invalid index
    }
    Node* toDelete = prev->next;
    prev->next = toDelete->next;
    delete toDelete;
}`,
    lineMap: { start: 2, error: 3, traverse: 13, "unlink-head": 7, unlink: 19, done: 20 },
  },
  python: {
    code: `def delete_at(head, index):
    if head is None or index < 0:
        return head  # empty list or invalid index
    if index == 0:
        return head.next
    prev = head
    i = 0
    while i < index - 1 and prev.next is not None:
        prev = prev.next
        i += 1
    if prev.next is None:
        return head  # invalid index
    prev.next = prev.next.next
    return head`,
    lineMap: { start: 2, error: 3, traverse: 9, "unlink-head": 5, unlink: 13, done: 13 },
  },
  java: {
    code: `Node deleteAt(Node head, int index) {
    if (head == null || index < 0) {
        return head; // empty list or invalid index
    }
    if (index == 0) {
        return head.next;
    }
    Node prev = head;
    for (int i = 0; i < index - 1 && prev.next != null; i++) {
        prev = prev.next;
    }
    if (prev.next == null) {
        return head; // invalid index
    }
    prev.next = prev.next.next;
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 10, "unlink-head": 6, unlink: 15, done: 15 },
  },
  c: {
    code: `Node* deleteAt(Node* head, int index) {
    if (head == NULL || index < 0) {
        return head; // empty list or invalid index
    }
    if (index == 0) {
        Node* toDelete = head;
        head = head->next;
        free(toDelete);
        return head;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev->next != NULL; i++) {
        prev = prev->next;
    }
    if (prev->next == NULL) {
        return head; // invalid index
    }
    Node* toDelete = prev->next;
    prev->next = toDelete->next;
    free(toDelete);
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 13, "unlink-head": 7, unlink: 19, done: 20 },
  },
};

export const searchCode: SourceByLanguage = {
  cpp: {
    code: `int search(Node* head, int target) {
    Node* current = head;
    int position = 0;
    while (current != nullptr) {
        if (current->value == target) {
            return position;
        }
        current = current->next;
        position++;
    }
    return -1;
}`,
    lineMap: { start: 1, compare: 5, found: 6, "not-found": 11 },
  },
  python: {
    code: `def search(head, target):
    current = head
    position = 0
    while current is not None:
        if current.value == target:
            return position
        current = current.next
        position += 1
    return -1`,
    lineMap: { start: 1, compare: 5, found: 6, "not-found": 9 },
  },
  java: {
    code: `int search(Node head, int target) {
    Node current = head;
    int position = 0;
    while (current != null) {
        if (current.value == target) {
            return position;
        }
        current = current.next;
        position++;
    }
    return -1;
}`,
    lineMap: { start: 1, compare: 5, found: 6, "not-found": 11 },
  },
  c: {
    code: `int search(Node* head, int target) {
    Node* current = head;
    int position = 0;
    while (current != NULL) {
        if (current->value == target) {
            return position;
        }
        current = current->next;
        position++;
    }
    return -1;
}`,
    lineMap: { start: 1, compare: 5, found: 6, "not-found": 11 },
  },
};

export const traverseCode: SourceByLanguage = {
  cpp: {
    code: `void traverse(Node* head) {
    Node* current = head;
    while (current != nullptr) {
        cout << current->value << " ";
        current = current->next;
    }
}`,
    lineMap: { start: 1, visit: 4, done: 7 },
  },
  python: {
    code: `def traverse(head):
    current = head
    while current is not None:
        print(current.value, end=" ")
        current = current.next`,
    lineMap: { start: 1, visit: 4, done: 5 },
  },
  java: {
    code: `void traverse(Node head) {
    Node current = head;
    while (current != null) {
        System.out.print(current.value + " ");
        current = current.next;
    }
}`,
    lineMap: { start: 1, visit: 4, done: 7 },
  },
  c: {
    code: `void traverse(Node* head) {
    Node* current = head;
    while (current != NULL) {
        printf("%d ", current->value);
        current = current->next;
    }
}`,
    lineMap: { start: 1, visit: 4, done: 7 },
  },
};

export const doublyInsertCode: SourceByLanguage = {
  cpp: {
    code: `struct Node {
    int value;
    Node* prev;
    Node* next;
};

void insertAt(Node*& head, int index, int value) {
    Node* newNode = new Node{value, nullptr, nullptr};
    if (index == 0) {
        newNode->next = head;
        if (head != nullptr) head->prev = newNode;
        head = newNode;
        return;
    }
    Node* prevNode = head;
    for (int i = 0; i < index - 1 && prevNode != nullptr; i++) {
        prevNode = prevNode->next;
    }
    if (prevNode == nullptr) {
        return; // invalid index
    }
    newNode->next = prevNode->next;
    newNode->prev = prevNode;
    if (prevNode->next != nullptr) prevNode->next->prev = newNode;
    prevNode->next = newNode;
}`,
    lineMap: { create: 8, traverse: 17, error: 20, "link-head": 11, link: 25, done: 25 },
  },
  python: {
    code: `class Node:
    def __init__(self, value):
        self.value = value
        self.prev = None
        self.next = None

def insert_at(head, index, value):
    new_node = Node(value)
    if index == 0:
        new_node.next = head
        if head is not None:
            head.prev = new_node
        return new_node
    prev_node = head
    i = 0
    while i < index - 1 and prev_node is not None:
        prev_node = prev_node.next
        i += 1
    if prev_node is None:
        return head  # invalid index
    new_node.next = prev_node.next
    new_node.prev = prev_node
    if prev_node.next is not None:
        prev_node.next.prev = new_node
    prev_node.next = new_node
    return head`,
    lineMap: { create: 8, traverse: 17, error: 20, "link-head": 12, link: 25, done: 25 },
  },
  java: {
    code: `class Node {
    int value;
    Node prev;
    Node next;
    Node(int value) { this.value = value; }
}

Node insertAt(Node head, int index, int value) {
    Node newNode = new Node(value);
    if (index == 0) {
        newNode.next = head;
        if (head != null) head.prev = newNode;
        return newNode;
    }
    Node prevNode = head;
    for (int i = 0; i < index - 1 && prevNode != null; i++) {
        prevNode = prevNode.next;
    }
    if (prevNode == null) {
        return head; // invalid index
    }
    newNode.next = prevNode.next;
    newNode.prev = prevNode;
    if (prevNode.next != null) prevNode.next.prev = newNode;
    prevNode.next = newNode;
    return head;
}`,
    lineMap: { create: 9, traverse: 17, error: 20, "link-head": 12, link: 25, done: 25 },
  },
  c: {
    code: `typedef struct Node {
    int value;
    struct Node* prev;
    struct Node* next;
} Node;

Node* insertAt(Node* head, int index, int value) {
    Node* newNode = (Node*)malloc(sizeof(Node));
    newNode->value = value;
    newNode->prev = NULL;
    newNode->next = NULL;
    if (index == 0) {
        newNode->next = head;
        if (head != NULL) head->prev = newNode;
        return newNode;
    }
    Node* prevNode = head;
    for (int i = 0; i < index - 1 && prevNode != NULL; i++) {
        prevNode = prevNode->next;
    }
    if (prevNode == NULL) {
        free(newNode);
        return head; // invalid index
    }
    newNode->next = prevNode->next;
    newNode->prev = prevNode;
    if (prevNode->next != NULL) prevNode->next->prev = newNode;
    prevNode->next = newNode;
    return head;
}`,
    lineMap: { create: 8, traverse: 19, error: 23, "link-head": 14, link: 28, done: 28 },
  },
};

export const doublyDeleteCode: SourceByLanguage = {
  cpp: {
    code: `void deleteAt(Node*& head, int index) {
    if (head == nullptr || index < 0) {
        return; // empty list or invalid index
    }
    Node* current = head;
    for (int i = 0; i < index && current != nullptr; i++) {
        current = current->next;
    }
    if (current == nullptr) {
        return; // invalid index
    }
    if (current->prev != nullptr) {
        current->prev->next = current->next;
    } else {
        head = current->next;
    }
    if (current->next != nullptr) {
        current->next->prev = current->prev;
    }
    delete current;
}`,
    lineMap: { start: 2, error: 3, traverse: 7, "unlink-head": 15, unlink: 13, done: 20 },
  },
  python: {
    code: `def delete_at(head, index):
    if head is None or index < 0:
        return head  # empty list or invalid index
    current = head
    i = 0
    while i < index and current is not None:
        current = current.next
        i += 1
    if current is None:
        return head  # invalid index
    if current.prev is not None:
        current.prev.next = current.next
    else:
        head = current.next
    if current.next is not None:
        current.next.prev = current.prev
    return head`,
    lineMap: { start: 2, error: 3, traverse: 7, "unlink-head": 14, unlink: 12, done: 17 },
  },
  java: {
    code: `Node deleteAt(Node head, int index) {
    if (head == null || index < 0) {
        return head; // empty list or invalid index
    }
    Node current = head;
    for (int i = 0; i < index && current != null; i++) {
        current = current.next;
    }
    if (current == null) {
        return head; // invalid index
    }
    if (current.prev != null) {
        current.prev.next = current.next;
    } else {
        head = current.next;
    }
    if (current.next != null) {
        current.next.prev = current.prev;
    }
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 7, "unlink-head": 15, unlink: 13, done: 20 },
  },
  c: {
    code: `Node* deleteAt(Node* head, int index) {
    if (head == NULL || index < 0) {
        return head; // empty list or invalid index
    }
    Node* current = head;
    for (int i = 0; i < index && current != NULL; i++) {
        current = current->next;
    }
    if (current == NULL) {
        return head; // invalid index
    }
    if (current->prev != NULL) {
        current->prev->next = current->next;
    } else {
        head = current->next;
    }
    if (current->next != NULL) {
        current->next->prev = current->prev;
    }
    free(current);
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 7, "unlink-head": 15, unlink: 13, done: 21 },
  },
};

export const circularInsertCode: SourceByLanguage = {
  cpp: {
    code: `void insertAt(Node*& head, int index, int value) {
    if (index < 0) {
        return; // invalid index
    }
    Node* newNode = new Node{value, nullptr};
    if (head == nullptr) {
        newNode->next = newNode;
        head = newNode;
        return;
    }
    if (index == 0) {
        Node* tail = head;
        while (tail->next != head) tail = tail->next;
        newNode->next = head;
        tail->next = newNode;
        head = newNode;
        return;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev->next != head; i++) {
        prev = prev->next;
    }
    newNode->next = prev->next;
    prev->next = newNode;
}`,
    lineMap: { create: 5, error: 3, traverse: 21, "link-head": 16, link: 24, done: 24 },
  },
  python: {
    code: `def insert_at(head, index, value):
    if index < 0:
        return head  # invalid index
    new_node = Node(value)
    if head is None:
        new_node.next = new_node
        return new_node
    if index == 0:
        tail = head
        while tail.next is not head:
            tail = tail.next
        new_node.next = head
        tail.next = new_node
        return new_node
    prev = head
    i = 0
    while i < index - 1 and prev.next is not head:
        prev = prev.next
        i += 1
    new_node.next = prev.next
    prev.next = new_node
    return head`,
    lineMap: { create: 4, error: 3, traverse: 18, "link-head": 13, link: 21, done: 21 },
  },
  java: {
    code: `Node insertAt(Node head, int index, int value) {
    if (index < 0) {
        return head; // invalid index
    }
    Node newNode = new Node(value);
    if (head == null) {
        newNode.next = newNode;
        return newNode;
    }
    if (index == 0) {
        Node tail = head;
        while (tail.next != head) {
            tail = tail.next;
        }
        newNode.next = head;
        tail.next = newNode;
        return newNode;
    }
    Node prev = head;
    for (int i = 0; i < index - 1 && prev.next != head; i++) {
        prev = prev.next;
    }
    newNode.next = prev.next;
    prev.next = newNode;
    return head;
}`,
    lineMap: { create: 5, error: 3, traverse: 21, "link-head": 16, link: 24, done: 24 },
  },
  c: {
    code: `Node* insertAt(Node* head, int index, int value) {
    if (index < 0) {
        return head; // invalid index
    }
    Node* newNode = (Node*)malloc(sizeof(Node));
    newNode->value = value;
    if (head == NULL) {
        newNode->next = newNode;
        return newNode;
    }
    if (index == 0) {
        Node* tail = head;
        while (tail->next != head) {
            tail = tail->next;
        }
        newNode->next = head;
        tail->next = newNode;
        return newNode;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1 && prev->next != head; i++) {
        prev = prev->next;
    }
    newNode->next = prev->next;
    prev->next = newNode;
    return head;
}`,
    lineMap: { create: 5, error: 3, traverse: 22, "link-head": 17, link: 25, done: 25 },
  },
};

export const circularDeleteCode: SourceByLanguage = {
  cpp: {
    code: `void deleteAt(Node*& head, int index) {
    if (head == nullptr || index < 0) {
        return; // empty list or invalid index
    }
    if (head->next == head) {
        delete head;
        head = nullptr;
        return;
    }
    if (index == 0) {
        Node* tail = head;
        while (tail->next != head) tail = tail->next;
        Node* toDelete = head;
        tail->next = head->next;
        head = head->next;
        delete toDelete;
        return;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1; i++) {
        prev = prev->next;
    }
    Node* toDelete = prev->next;
    prev->next = toDelete->next;
    delete toDelete;
}`,
    lineMap: { start: 2, error: 3, traverse: 21, "unlink-head": 15, unlink: 24, done: 25 },
  },
  python: {
    code: `def delete_at(head, index):
    if head is None or index < 0:
        return head  # empty list or invalid index
    if head.next is head:
        return None
    if index == 0:
        tail = head
        while tail.next is not head:
            tail = tail.next
        tail.next = head.next
        head = head.next
        return head
    prev = head
    i = 0
    while i < index - 1:
        prev = prev.next
        i += 1
    prev.next = prev.next.next
    return head`,
    lineMap: { start: 2, error: 3, traverse: 16, "unlink-head": 11, unlink: 18, done: 19 },
  },
  java: {
    code: `Node deleteAt(Node head, int index) {
    if (head == null || index < 0) {
        return head; // empty list or invalid index
    }
    if (head.next == head) {
        return null;
    }
    if (index == 0) {
        Node tail = head;
        while (tail.next != head) {
            tail = tail.next;
        }
        tail.next = head.next;
        head = head.next;
        return head;
    }
    Node prev = head;
    for (int i = 0; i < index - 1; i++) {
        prev = prev.next;
    }
    prev.next = prev.next.next;
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 19, "unlink-head": 14, unlink: 21, done: 22 },
  },
  c: {
    code: `Node* deleteAt(Node* head, int index) {
    if (head == NULL || index < 0) {
        return head; // empty list or invalid index
    }
    if (head->next == head) {
        free(head);
        return NULL;
    }
    if (index == 0) {
        Node* tail = head;
        while (tail->next != head) {
            tail = tail->next;
        }
        Node* toDelete = head;
        tail->next = head->next;
        head = head->next;
        free(toDelete);
        return head;
    }
    Node* prev = head;
    for (int i = 0; i < index - 1; i++) {
        prev = prev->next;
    }
    Node* toDelete = prev->next;
    prev->next = toDelete->next;
    free(toDelete);
    return head;
}`,
    lineMap: { start: 2, error: 3, traverse: 21, "unlink-head": 16, unlink: 25, done: 27 },
  },
};

export const circularSearchCode: SourceByLanguage = {
  cpp: {
    code: `int search(Node* head, int target) {
    if (head == nullptr) {
        return -1;
    }
    Node* current = head;
    int position = 0;
    do {
        if (current->value == target) {
            return position;
        }
        current = current->next;
        position++;
    } while (current != head);
    return -1;
}`,
    lineMap: { start: 1, compare: 8, found: 9, "not-found": 14 },
  },
  python: {
    code: `def search(head, target):
    if head is None:
        return -1
    current = head
    position = 0
    while True:
        if current.value == target:
            return position
        current = current.next
        position += 1
        if current is head:
            break
    return -1`,
    lineMap: { start: 1, compare: 7, found: 8, "not-found": 13 },
  },
  java: {
    code: `int search(Node head, int target) {
    if (head == null) {
        return -1;
    }
    Node current = head;
    int position = 0;
    do {
        if (current.value == target) {
            return position;
        }
        current = current.next;
        position++;
    } while (current != head);
    return -1;
}`,
    lineMap: { start: 1, compare: 8, found: 9, "not-found": 14 },
  },
  c: {
    code: `int search(Node* head, int target) {
    if (head == NULL) {
        return -1;
    }
    Node* current = head;
    int position = 0;
    do {
        if (current->value == target) {
            return position;
        }
        current = current->next;
        position++;
    } while (current != head);
    return -1;
}`,
    lineMap: { start: 1, compare: 8, found: 9, "not-found": 14 },
  },
};

export const circularTraverseCode: SourceByLanguage = {
  cpp: {
    code: `void traverse(Node* head) {
    if (head == nullptr) {
        return;
    }
    Node* current = head;
    do {
        cout << current->value << " ";
        current = current->next;
    } while (current != head);
}`,
    lineMap: { start: 1, visit: 7, done: 9 },
  },
  python: {
    code: `def traverse(head):
    if head is None:
        return
    current = head
    while True:
        print(current.value, end=" ")
        current = current.next
        if current is head:
            break`,
    lineMap: { start: 1, visit: 6, done: 8 },
  },
  java: {
    code: `void traverse(Node head) {
    if (head == null) {
        return;
    }
    Node current = head;
    do {
        System.out.print(current.value + " ");
        current = current.next;
    } while (current != head);
}`,
    lineMap: { start: 1, visit: 7, done: 9 },
  },
  c: {
    code: `void traverse(Node* head) {
    if (head == NULL) {
        return;
    }
    Node* current = head;
    do {
        printf("%d ", current->value);
        current = current->next;
    } while (current != head);
}`,
    lineMap: { start: 1, visit: 7, done: 9 },
  },
};
