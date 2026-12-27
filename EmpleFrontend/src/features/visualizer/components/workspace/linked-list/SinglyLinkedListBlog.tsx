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
import { singlyLinkedListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "vs Array" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Traversal",
    purpose:
      "Visit every node exactly once, from the head to the last node, to read or process its data. This is the base operation almost every other operation is built from.",
    steps: [
      "Set a pointer curr = head.",
      "While curr is not NULL: process curr->data, then move curr = curr->next.",
      "Stop when curr becomes NULL, the end of the list has been reached.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

void traverse(Node* head) {
    Node* curr = head;
    while (curr != NULL) {
        printf("%d ", curr->data);
        curr = curr->next;
    }
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);

    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

void traverse(Node* head) {
    Node* curr = head;
    while (curr != nullptr) {
        cout << curr->data << " ";
        curr = curr->next;
    }
    cout << endl;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);

    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def traverse(head):
    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)

    traverse(head)   # Output: 10 20 30`,
    dryRun: `List: 10 -> 20 -> 30 -> NULL

curr=10  print 10   curr = curr.next
curr=20  print 20   curr = curr.next
curr=30  print 30   curr = curr.next
curr=NULL  loop ends

Output: 10 20 30`,
    edgeCases: ["Empty list (head == NULL): the loop body never runs, nothing is printed.", "Single node: loop runs exactly once."],
    defaultOpen: true,
  },
  {
    title: "Insertion at the Beginning",
    purpose: "Add a new node so it becomes the new first node of the list, in O(1) time regardless of list length.",
    steps: [
      "Allocate a new node and store the value in it.",
      "Set the new node's next to the current head.",
      "Update head to point to the new node.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

Node* insertAtHead(Node* head, int val) {
    Node* newNode = createNode(val);
    newNode->next = head;
    return newNode;   // new node is the new head
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(20);
    head->next = createNode(30);

    head = insertAtHead(head, 10);
    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* insertAtHead(Node* head, int val) {
    Node* newNode = new Node(val);
    newNode->next = head;
    return newNode;   // new node is the new head
}

void traverse(Node* head) {
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;
}

int main() {
    Node* head = new Node(20);
    head->next = new Node(30);

    head = insertAtHead(head, 10);
    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def insert_at_head(head, val):
    new_node = Node(val)
    new_node.next = head
    return new_node

if __name__ == "__main__":
    head = Node(20)
    head.next = Node(30)

    head = insert_at_head(head, 10)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 20 30`,
    dryRun: `List: 20 -> 30 -> NULL, insertAtHead(10)

1. newNode = [10 | ?]
2. newNode.next = head (20)   ->  10 -> 20 -> 30 -> NULL
3. head = newNode

Result: 10 -> 20 -> 30 -> NULL`,
    edgeCases: ["Inserting into an empty list: head was NULL, newNode->next becomes NULL, newNode becomes the only node."],
  },
  {
    title: "Insertion at the End",
    purpose:
      "Add a new node after the current last node. Without a maintained tail pointer this requires walking the whole list first.",
    steps: [
      "If the list is empty, the new node simply becomes the head.",
      "Otherwise, walk from head until curr->next == NULL (curr is the last node).",
      "Set curr->next to the new node.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

Node* insertAtTail(Node* head, int val) {
    Node* newNode = createNode(val);
    if (head == NULL) return newNode;
    Node* curr = head;
    while (curr->next != NULL) curr = curr->next;
    curr->next = newNode;
    return head;
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);

    head = insertAtTail(head, 30);
    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* insertAtTail(Node* head, int val) {
    Node* newNode = new Node(val);
    if (head == nullptr) return newNode;
    Node* curr = head;
    while (curr->next != nullptr) curr = curr->next;
    curr->next = newNode;
    return head;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);

    head = insertAtTail(head, 30);
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def insert_at_tail(head, val):
    new_node = Node(val)
    if head is None:
        return new_node
    curr = head
    while curr.next is not None:
        curr = curr.next
    curr.next = new_node
    return head

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)

    head = insert_at_tail(head, 30)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 20 30`,
    edgeCases: [
      "Empty list: handled as a separate base case, the new node becomes the head directly.",
      "A tail pointer, if maintained alongside head, turns this into O(1) by skipping the search entirely.",
    ],
  },
  {
    title: "Deletion by Value",
    purpose: "Remove the first node whose data matches a given value, re-linking around the gap it leaves.",
    steps: [
      "If the list is empty, there is nothing to delete.",
      "If the head node holds the value, move head to head->next and free the old head.",
      "Otherwise, walk with curr until curr->next holds the value (or the list ends).",
      "If found, unlink it: curr->next = curr->next->next, then free the removed node.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

Node* deleteByValue(Node* head, int val) {
    if (head == NULL) return NULL;
    if (head->data == val) {
        Node* toDelete = head;
        head = head->next;
        free(toDelete);
        return head;
    }
    Node* curr = head;
    while (curr->next != NULL && curr->next->data != val)
        curr = curr->next;
    if (curr->next != NULL) {
        Node* toDelete = curr->next;
        curr->next = curr->next->next;
        free(toDelete);
    }
    return head;
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);

    head = deleteByValue(head, 20);
    traverse(head);   // Output: 10 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* deleteByValue(Node* head, int val) {
    if (head == nullptr) return nullptr;
    if (head->data == val) {
        Node* toDelete = head;
        head = head->next;
        delete toDelete;
        return head;
    }
    Node* curr = head;
    while (curr->next != nullptr && curr->next->data != val)
        curr = curr->next;
    if (curr->next != nullptr) {
        Node* toDelete = curr->next;
        curr->next = curr->next->next;
        delete toDelete;
    }
    return head;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);

    head = deleteByValue(head, 20);
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def delete_by_value(head, val):
    if head is None:
        return None
    if head.data == val:
        return head.next        # Python's GC reclaims the old head
    curr = head
    while curr.next is not None and curr.next.data != val:
        curr = curr.next
    if curr.next is not None:
        curr.next = curr.next.next
    return head

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)

    head = delete_by_value(head, 20)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 30`,
    edgeCases: [
      "Value not present: the loop reaches the last node, curr->next becomes NULL, nothing is deleted.",
      "Deleting the only node: head case triggers, list becomes empty (head = NULL).",
      "In C/C++, always `delete`/`free` the removed node, otherwise it's a memory leak.",
    ],
  },
  {
    title: "Reversing the List (Iterative)",
    purpose: "Flip every `next` pointer so the list runs in the opposite direction, in a single O(n) pass with O(1) extra space.",
    steps: [
      "Keep three pointers: prev (starts NULL), curr (starts at head), and a temporary next.",
      "Save next = curr->next before it's overwritten.",
      "Rewire curr->next = prev (point backward instead of forward).",
      "Advance prev = curr and curr = next, repeat until curr is NULL.",
      "prev is now the new head.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

Node* reverseList(Node* head) {
    Node* prev = NULL;
    Node* curr = head;
    while (curr != NULL) {
        Node* nextNode = curr->next;  // save before overwriting
        curr->next = prev;            // reverse the link
        prev = curr;
        curr = nextNode;
    }
    return prev;   // new head
}

void traverse(Node* head) {
    for (Node* c = head; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);

    head = reverseList(head);
    traverse(head);   // Output: 30 20 10

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* reverseList(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* nextNode = curr->next;  // save before overwriting
        curr->next = prev;            // reverse the link
        prev = curr;
        curr = nextNode;
    }
    return prev;   // new head
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);

    head = reverseList(head);
    for (Node* c = head; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 30 20 10

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def reverse_list(head):
    prev = None
    curr = head
    while curr is not None:
        next_node = curr.next
        curr.next = prev
        prev = curr
        curr = next_node
    return prev

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)

    head = reverse_list(head)

    curr = head
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 30 20 10`,
    dryRun: `List: 10 -> 20 -> 30 -> NULL

prev=NULL curr=10            next=20
  10.next = NULL   ->  NULL<-10
prev=10   curr=20            next=30
  20.next = 10     ->  NULL<-10<-20
prev=20   curr=30            next=NULL
  30.next = 20     ->  NULL<-10<-20<-30
prev=30   curr=NULL  loop ends

New head = 30  (list is now 30 -> 20 -> 10 -> NULL)`,
    edgeCases: [
      "Empty list: curr is already NULL, the loop never runs, prev (still NULL) is correctly returned.",
      "Single node: one iteration, its next becomes NULL, it is returned unchanged as the head.",
      "Classic bug: rewiring curr->next before saving it loses the rest of the list, always save `next` first.",
    ],
  },
  {
    title: "Slow & Fast Pointers: Middle Node and Cycle Detection",
    purpose:
      "Two pointers moving at different speeds solve two very different problems with the same trick: a `slow` pointer moving one step and a `fast` pointer moving two steps per iteration.",
    steps: [
      "Middle node: when `fast` reaches the end, `slow` has covered exactly half the distance, so it sits on the middle node.",
      "Cycle detection (Floyd's algorithm): if the list has a cycle, the faster pointer eventually laps the slower one and they meet at the same node, inside the loop.",
      "If `fast` (or fast->next) hits NULL first, there is no cycle.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createNode(int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = NULL;
    return n;
}

Node* findMiddle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;   // middle node (2nd of the two middles if length is even)
}

bool hasCycle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != NULL && fast->next != NULL) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;   // they met: a cycle exists
    }
    return false;
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);
    head->next->next->next = createNode(40);

    Node* mid = findMiddle(head);
    printf("Middle: %d\\n", mid->data);                        // Output: Middle: 30
    printf("Has cycle: %s\\n", hasCycle(head) ? "true" : "false"); // Output: Has cycle: false

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* findMiddle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;   // middle node (2nd of the two middles if length is even)
}

bool hasCycle(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;   // they met: a cycle exists
    }
    return false;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);
    head->next->next->next = new Node(40);

    Node* mid = findMiddle(head);
    cout << "Middle: " << mid->data << endl;                            // Output: Middle: 30
    cout << "Has cycle: " << (hasCycle(head) ? "true" : "false") << endl; // Output: Has cycle: false

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def find_middle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow

def has_cycle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)
    head.next.next.next = Node(40)

    mid = find_middle(head)
    print("Middle:", mid.data)              # Output: Middle: 30
    print("Has cycle:", has_cycle(head))    # Output: Has cycle: False`,
    edgeCases: [
      "Empty or single-node list: the while condition fails immediately, slow correctly stays at head.",
      "No cycle: fast reaches NULL, the loop exits via the NULL check before slow/fast can ever be equal.",
      "This is the O(1)-space alternative to the O(n)-space 'store every visited node in a hash set' approach.",
    ],
  },
];

export function SinglyLinkedListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="sky"
        eyebrow="Singly Linked List"
        title="A one-way chain of nodes, the simplest dynamic list structure"
        intro="A linked list that can only be walked in one direction, from the head toward the end. Each node knows where the next one lives, and nothing else, which is exactly what makes it both simple and limited. This module covers its structure, every core operation with working C++ and Python code, complexity analysis, and a quiz."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="sky">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">singly linked list</strong> is a linear collection of nodes where each
          node stores a data value and a pointer (reference) to the next node in the sequence. Unlike an array,
          its elements are not stored in contiguous memory, each node is allocated independently, wherever the
          memory allocator finds space, and the chain is held together purely by pointers. It was introduced to
          solve a problem arrays can't: growing or shrinking a collection efficiently, without pre-declaring a
          fixed size and without the cost of shifting every element on insert/delete.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A useful analogy is a <strong className="text-text">treasure hunt</strong>: each clue (node) tells you
          only where to find the next clue, you can't jump ahead or look back, you must follow the chain one step
          at a time from the start.
        </p>
        <InfoGrid
          items={[
            { title: "Node structure", body: "Two fields: `data` (the payload) and `next` (a pointer/reference to the following node, or NULL for the last node)." },
            { title: "Head pointer", body: "An external pointer, `head`, that always refers to the first node. Losing it means losing access to the entire list." },
            { title: "Dynamic memory", body: "Nodes are allocated on the heap one at a time as needed (`new`/`malloc` in C++, implicit in Python), and freed individually on deletion, unlike an array's single fixed-size block." },
            { title: "Static vs dynamic allocation", body: "An array commits to a size at creation (static, or a fixed-capacity dynamic array); a linked list allocates exactly one node per element, on demand, for its entire lifetime." },
            { title: "No random access", body: "There is no `O(1)` indexing: `A[i]` on an array is one arithmetic computation, reaching the i-th linked list node means walking `i` pointers from the head." },
            { title: "No pre-declared size", body: "A linked list grows and shrinks node-by-node with no capacity ceiling to plan for in advance, an array (without dynamic resizing) cannot do this." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="sky">
        <SectionHeading icon={Workflow} color="sky">
          Structure and Memory Layout
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Logically the list looks like a straight chain. Physically, each node can sit anywhere in memory, it's
          the `next` pointers, not physical adjacency, that define the order. The last node's `next` is set to{" "}
          <span className="font-mono text-text">NULL</span>, that's the only signal that the list has ended.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <ChainDiagram variant="singly" values={["10", "20", "30"]} color="sky" />
        </div>
        <NoteBox color="sky" title="What changes during insert/delete">
          <p>
            Every insertion or deletion is really just <strong className="text-text">one or two pointer
            reassignments</strong>. No data ever has to shift, which is the entire efficiency advantage over an
            array. The cost instead moves to <em>finding</em> the right spot, which for a singly linked list means
            walking from the head.
          </p>
        </NoteBox>
      </Section>

      <Section id="operations">
        <SectionHeading icon={Workflow} color="sky">
          Operations and Algorithms
        </SectionHeading>
        <p className="mb-5 text-sm leading-relaxed text-text-muted text-justify">
          Each block below is expandable: purpose, numbered algorithm, C++ and Python implementations, a dry run,
          and the edge cases worth remembering.
        </p>
        <div className="flex flex-col gap-3">
          {operations.map((op) => (
            <OperationBlock key={op.title} op={op} color="sky" />
          ))}
        </div>
      </Section>

      <Section id="complexity" bg color="sky">
        <SectionHeading icon={Clock} color="sky">
          Time and Space Complexity
        </SectionHeading>
        <ComplexityTable
          color="sky"
          rows={[
            { op: "Traversal", complexity: "O(n)", note: "Every node must be visited once." },
            { op: "Search by value", complexity: "O(n)", note: "Worst case the value is last, or absent." },
            { op: "Insert at head", complexity: "O(1)", note: "Just two pointer writes, no traversal." },
            { op: "Insert at tail", complexity: "O(n)*", note: "*O(1) only if a tail pointer is separately maintained." },
            { op: "Insert at position k", complexity: "O(k)", note: "Must walk k nodes to find the insertion point." },
            { op: "Delete at head", complexity: "O(1)", note: "Move head to head->next." },
            { op: "Delete by value / position", complexity: "O(n)", note: "Requires finding the node (or its predecessor) first." },
            { op: "Reverse (iterative)", complexity: "O(n) time, O(1) space", note: "One pass, three pointers, no recursion stack." },
            { op: "Find middle / detect cycle", complexity: "O(n) time, O(1) space", note: "Slow/fast pointers beat the O(n) extra-space hash-set approach." },
          ]}
        />
        <p className="mt-3 text-xs leading-relaxed text-text-dim">
          All of these are average-case == worst-case for a singly linked list, there's no "lucky" shortcut the
          way a sorted array enables binary search, the pointer chain must be followed node by node.
        </p>
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="sky">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Dynamic memory allocators", body: "Free blocks of memory are commonly tracked as a singly linked 'free list'." },
            { title: "Stacks and queues", body: "Both are frequently implemented internally using a singly linked list for O(1) push/pop at one end." },
            { title: "Adjacency lists for graphs", body: "Each vertex keeps a singly linked list of its neighbors, far more memory-efficient than an adjacency matrix for sparse graphs." },
            { title: "Polynomial representation", body: "Each term (coefficient, exponent) is a node, linked in order of decreasing exponent." },
            { title: "Hash table chaining", body: "Each bucket holds a singly linked list of the entries that collided into it." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="sky">
        <SectionHeading icon={Scale} color="sky">
          Linked List vs Array
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Array", "Singly Linked List"]}
          rows={[
            ["Memory layout", "Contiguous block", "Scattered nodes, linked by pointers"],
            ["Random access A[i]", "O(1)", "O(i), must walk from the head"],
            ["Insert/delete at front", "O(n), shifts every element", "O(1)"],
            ["Insert/delete at end", "O(1) amortized (dynamic array)", "O(n) without a tail pointer"],
            ["Memory overhead per element", "None beyond the data", "One extra pointer per node"],
            ["Cache locality", "Excellent, sequential access is fast", "Poor, nodes can be scattered across memory"],
            ["Size", "Fixed, or resized in chunks", "Grows/shrinks one node at a time"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="sky">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Losing the rest of the list", body: "In reversal, rewiring curr->next before saving the old next pointer orphans everything after it." },
            { title: "Forgetting to update head", body: "Deleting or inserting at the front but not reassigning the external head pointer leaves it stale." },
            { title: "Memory leaks (C/C++)", body: "Deleting a node from the chain without calling delete/free on it leaks that memory permanently." },
            { title: "Off-by-one in position inserts", body: "Confusing 'the k-th node' with 'the node before the k-th position' is the most common indexing bug." },
            { title: "NULL pointer dereference", body: "Reading curr->next->data without checking curr->next != NULL first crashes on the last node." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={singlyLinkedListQuiz} />
      </div>
    </BlogShell>
  );
}
