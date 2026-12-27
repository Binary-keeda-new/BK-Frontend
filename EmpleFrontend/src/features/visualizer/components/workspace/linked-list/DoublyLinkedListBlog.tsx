"use client";

import { Box, Workflow, Clock, Puzzle, Scale, AlertTriangle } from "lucide-react";
import {
  BlogShell,
  BlogHeader,
  Section,
  SectionHeading,
  NoteBox,
  ComplexityTable,
  ComparisonTable,
  InfoGrid,
  OperationBlock,
  QuizSection,
  TOC,
  ChainDiagram,
  type OperationSpec,
} from "./shared";
import { doublyLinkedListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "vs Singly" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Forward and Backward Traversal",
    purpose: "Walk the list in either direction using `next` or `prev`, something a singly linked list cannot do.",
    steps: [
      "Forward: start curr = head, follow curr = curr->next until NULL.",
      "Backward: start curr = tail, follow curr = curr->prev until NULL.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
    struct Node* prev;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    n->prev = NULL;
    return n;
}

void traverseForward(Node* head) {
    for (Node* curr = head; curr != NULL; curr = curr->next)
        printf("%d ", curr->data);
    printf("\\n");
}

void traverseBackward(Node* tail) {
    for (Node* curr = tail; curr != NULL; curr = curr->prev)
        printf("%d ", curr->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->prev = head;
    head->next->next = createNode(30);
    head->next->next->prev = head->next;
    Node* tail = head->next->next;

    traverseForward(head);    // Output: 10 20 30
    traverseBackward(tail);   // Output: 30 20 10

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node* prev;
    Node(int v) : data(v), next(nullptr), prev(nullptr) {}
};

void traverseForward(Node* head) {
    for (Node* curr = head; curr != nullptr; curr = curr->next)
        cout << curr->data << " ";
    cout << endl;
}

void traverseBackward(Node* tail) {
    for (Node* curr = tail; curr != nullptr; curr = curr->prev)
        cout << curr->data << " ";
    cout << endl;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->prev = head;
    head->next->next = new Node(30);
    head->next->next->prev = head->next;
    Node* tail = head->next->next;

    traverseForward(head);    // Output: 10 20 30
    traverseBackward(tail);   // Output: 30 20 10

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def traverse_forward(head):
    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()

def traverse_backward(tail):
    curr = tail
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.prev
    print()

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.prev = head
    head.next.next = Node(30)
    head.next.next.prev = head.next
    tail = head.next.next

    traverse_forward(head)    # Output: 10 20 30
    traverse_backward(tail)   # Output: 30 20 10`,
    edgeCases: ["Requires a maintained `tail` pointer for backward traversal to start anywhere useful without first walking forward to find it."],
    defaultOpen: true,
  },
  {
    title: "Insertion at the Beginning",
    purpose: "Add a node before the current head, updating pointers in both directions.",
    steps: [
      "Allocate the new node, set its next to the current head.",
      "If the list wasn't empty, set the old head's prev to the new node.",
      "Set the new node's prev to NULL (it's the new first node).",
      "Update head to the new node.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
    struct Node* prev;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    n->prev = NULL;
    return n;
}

Node* insertAtHead(Node* head, int val) {
    Node* newNode = createNode(val);
    newNode->next = head;
    newNode->prev = NULL;
    if (head != NULL) head->prev = newNode;
    return newNode;
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(20);
    head->next = createNode(30);
    head->next->prev = head;

    head = insertAtHead(head, 10);
    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node* prev;
    Node(int v) : data(v), next(nullptr), prev(nullptr) {}
};

Node* insertAtHead(Node* head, int val) {
    Node* newNode = new Node(val);
    newNode->next = head;
    newNode->prev = nullptr;
    if (head != nullptr) head->prev = newNode;
    return newNode;
}

int main() {
    Node* head = new Node(20);
    head->next = new Node(30);
    head->next->prev = head;

    head = insertAtHead(head, 10);
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def insert_at_head(head, val):
    new_node = Node(val)
    new_node.next = head
    new_node.prev = None
    if head is not None:
        head.prev = new_node
    return new_node

if __name__ == "__main__":
    head = Node(20)
    head.next = Node(30)
    head.next.prev = head

    head = insert_at_head(head, 10)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 20 30`,
    edgeCases: ["Empty list: the `if head != nullptr` guard skips writing to a NULL pointer's prev field."],
  },
  {
    title: "Deletion of a Given Node (O(1), no search needed)",
    purpose:
      "This is the signature advantage of a doubly linked list: given a direct pointer to the node to remove, its neighbors are reached instantly via `prev`/`next`, no traversal required.",
    steps: [
      "If the node has a predecessor, set predecessor->next = node->next.",
      "Else the node was the head, so update head = node->next.",
      "If the node has a successor, set successor->prev = node->prev.",
      "Else the node was the tail, so update tail = node->prev.",
      "Free the node.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
    struct Node* prev;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    n->prev = NULL;
    return n;
}

void deleteNode(Node** head, Node** tail, Node* node) {
    if (node->prev != NULL) node->prev->next = node->next;
    else *head = node->next;

    if (node->next != NULL) node->next->prev = node->prev;
    else *tail = node->prev;

    free(node);
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->prev = head;
    head->next->next = createNode(30);
    head->next->next->prev = head->next;
    Node* tail = head->next->next;

    deleteNode(&head, &tail, head->next);   // delete the node holding 20
    traverse(head);                          // Output: 10 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node* prev;
    Node(int v) : data(v), next(nullptr), prev(nullptr) {}
};

void deleteNode(Node*& head, Node*& tail, Node* node) {
    if (node->prev != nullptr) node->prev->next = node->next;
    else head = node->next;

    if (node->next != nullptr) node->next->prev = node->prev;
    else tail = node->prev;

    delete node;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->prev = head;
    head->next->next = new Node(30);
    head->next->next->prev = head->next;
    Node* tail = head->next->next;

    deleteNode(head, tail, head->next);   // delete the node holding 20
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def delete_node(head, tail, node):
    if node.prev is not None:
        node.prev.next = node.next
    else:
        head = node.next

    if node.next is not None:
        node.next.prev = node.prev
    else:
        tail = node.prev

    return head, tail

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.prev = head
    head.next.next = Node(30)
    head.next.next.prev = head.next
    tail = head.next.next

    head, tail = delete_node(head, tail, head.next)   # delete the node holding 20

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 30`,
    dryRun: `List: 10 <-> 20 <-> 30, delete node(20)

20.prev (10) .next = 20.next (30)   ->  10 <-> 30
20.next (30) .prev = 20.prev (10)   ->  10 <-> 30
free(20)

Result: 10 <-> 30`,
    edgeCases: [
      "Deleting the head: prev is NULL, so head itself must be reassigned instead.",
      "Deleting the tail: next is NULL, so tail itself must be reassigned instead.",
      "Deleting the only node: both branches fire, head and tail both become NULL.",
    ],
  },
  {
    title: "Reversing the List (Iterative)",
    purpose: "Swap the role of `next` and `prev` at every node, then swap head and tail.",
    steps: [
      "Walk the list with curr starting at head.",
      "At each node, swap its next and prev pointers.",
      "Move to what is now curr->prev (the old `next`, before the swap).",
      "When curr becomes NULL, swap head and tail.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
    struct Node* prev;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    n->prev = NULL;
    return n;
}

Node* reverseList(Node* head) {
    Node* curr = head;
    Node* temp = NULL;
    while (curr != NULL) {
        temp = curr->prev;
        curr->prev = curr->next;
        curr->next = temp;
        curr = curr->prev;   // old 'next', pre-swap
    }
    return (temp != NULL) ? temp->prev : head;
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->prev = head;
    head->next->next = createNode(30);
    head->next->next->prev = head->next;

    head = reverseList(head);
    traverse(head);   // Output: 30 20 10

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node* prev;
    Node(int v) : data(v), next(nullptr), prev(nullptr) {}
};

Node* reverseList(Node* head) {
    Node* curr = head;
    Node* temp = nullptr;
    while (curr != nullptr) {
        temp = curr->prev;
        curr->prev = curr->next;
        curr->next = temp;
        curr = curr->prev;   // old 'next', pre-swap
    }
    return (temp != nullptr) ? temp->prev : head;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->prev = head;
    head->next->next = new Node(30);
    head->next->next->prev = head->next;

    head = reverseList(head);
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 30 20 10

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def reverse_list(head):
    curr = head
    temp = None
    while curr is not None:
        temp = curr.prev
        curr.prev = curr.next
        curr.next = temp
        curr = curr.prev
    return temp.prev if temp is not None else head

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.prev = head
    head.next.next = Node(30)
    head.next.next.prev = head.next

    head = reverse_list(head)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 30 20 10`,
    edgeCases: ["Empty or single-node list: the loop runs 0 or 1 times and the original head is correctly returned."],
  },
];

export function DoublyLinkedListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="emerald"
        eyebrow="Doubly Linked List"
        title="Nodes that remember both directions"
        intro="Every node carries two pointers instead of one, next and prev, trading a small amount of extra memory for the ability to walk the list both ways and to delete a known node in O(1) without ever searching for its predecessor."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="emerald">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">doubly linked list</strong> extends the singly linked list by giving
          every node a second pointer, <span className="font-mono text-text">prev</span>, pointing to its
          predecessor. It was introduced because several operations that are awkward or expensive in a singly
          linked list, backward traversal, and O(1) deletion given only the node itself, become natural once a
          node can see both of its neighbors.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Think of it like a <strong className="text-text">train</strong>: each car is coupled to both the car in
          front and the car behind, so you can walk the length of the train in either direction from any car.
        </p>
        <InfoGrid
          items={[
            { title: "Node structure", body: "Three fields: `prev`, `data`, and `next`. The head's prev and the tail's next are both NULL." },
            { title: "Head and tail pointers", body: "Maintaining both means insertion/deletion at either end is O(1), no traversal needed to find 'the last node'." },
            { title: "Memory overhead", body: "One extra pointer per node compared to a singly linked list, a real but usually acceptable cost for the capability gained." },
            { title: "Symmetry", body: "Every insert/delete touches up to two neighbors on each side, so up to 4 pointer writes instead of singly linked list's 1-2." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="emerald">
        <SectionHeading icon={Workflow} color="emerald">
          Structure and Pointer Relationships
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Each internal node's `prev` and `next` must stay consistent with its neighbors at all times: if A's next
          is B, then B's prev must be A. Every operation below is really about keeping that invariant true while
          the list changes shape.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <ChainDiagram variant="doubly" values={["10", "20", "30"]} color="emerald" />
        </div>
        <NoteBox color="emerald" title="Why deletion is the headline feature">
          <p>
            Given a direct pointer to a node (not the head), a singly linked list still needs an O(n) search to
            find its <em>predecessor</em> before it can unlink it. A doubly linked list already has that
            predecessor one pointer away, turning that deletion into O(1).
          </p>
        </NoteBox>
      </Section>

      <Section id="operations">
        <SectionHeading icon={Workflow} color="emerald">
          Operations and Algorithms
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {operations.map((op) => (
            <OperationBlock key={op.title} op={op} color="emerald" />
          ))}
        </div>
      </Section>

      <Section id="complexity" bg color="emerald">
        <SectionHeading icon={Clock} color="emerald">
          Time and Space Complexity
        </SectionHeading>
        <ComplexityTable
          color="emerald"
          rows={[
            { op: "Traversal (either direction)", complexity: "O(n)", note: "Same cost as singly linked, direction doesn't change it." },
            { op: "Insert at head / tail", complexity: "O(1)", note: "With both head and tail pointers maintained." },
            { op: "Insert at position k", complexity: "O(min(k, n-k))", note: "Can walk from whichever end is closer." },
            { op: "Delete given a node pointer", complexity: "O(1)", note: "The key advantage over singly linked lists." },
            { op: "Delete by value", complexity: "O(n)", note: "Still needs a search to find the matching node first." },
            { op: "Reverse (iterative)", complexity: "O(n) time, O(1) space", note: "Just swaps next/prev at every node." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="emerald">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Browser history", body: "Back/forward navigation is a direct walk along prev/next from the current page node." },
            { title: "Undo/redo systems", body: "Each action is a node, undo moves prev, redo moves next, exactly matching the structure." },
            { title: "LRU cache", body: "A doubly linked list plus a hash map gives O(1) 'move this entry to the front' for least-recently-used eviction." },
            { title: "Music playlists / image viewers", body: "Next/previous track or photo navigation maps directly onto next/prev pointers." },
            { title: "Deques (double-ended queues)", body: "O(1) push/pop at both ends requires exactly head/tail + prev/next." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="emerald">
        <SectionHeading icon={Scale} color="emerald">
          Singly vs Doubly Linked List
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Singly Linked List", "Doubly Linked List"]}
          rows={[
            ["Pointers per node", "1 (next)", "2 (prev, next)"],
            ["Traversal direction", "Forward only", "Forward and backward"],
            ["Delete given the node itself", "O(n), must find predecessor", "O(1), predecessor is one pointer away"],
            ["Memory per node", "Lower", "Higher (extra pointer)"],
            ["Implementation complexity", "Simpler, fewer pointers to keep consistent", "More bookkeeping, every op touches both sides"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="emerald">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Updating only one side", body: "Setting next but forgetting the matching prev update (or vice versa) silently corrupts the list." },
            { title: "Wrong order of operations", body: "Overwriting a node's next before reading its old value loses the pointer needed for the prev-side update." },
            { title: "Forgetting head/tail edge updates", body: "Deleting the current head or tail requires reassigning that external pointer, not just the neighbor's link." },
            { title: "Memory leaks", body: "Same as singly linked lists: every removed node must still be freed in C/C++." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={doublyLinkedListQuiz} />
      </div>
    </BlogShell>
  );
}
