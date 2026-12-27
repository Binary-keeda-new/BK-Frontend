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
import { sentinelNodeQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "vs Header List" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Initialization (circular, one sentinel)",
    purpose: "An empty list is simply the sentinel pointing to itself, both directions if doubly linked.",
    steps: ["Allocate the sentinel node.", "Set its next (and prev, if doubly) to itself.", "This single state represents 'the list is empty', with no NULL anywhere."],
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

Node* createList() {
    Node* sentinel = createNode(0);
    sentinel->next = sentinel;
    sentinel->prev = sentinel;   // doubly linked version
    return sentinel;
}

int main() {
    Node* sentinel = createList();
    printf("Empty: %s\\n", sentinel->next == sentinel ? "true" : "false"); // Output: Empty: true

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

Node* createList() {
    Node* sentinel = new Node(0);
    sentinel->next = sentinel;
    sentinel->prev = sentinel;   // doubly linked version
    return sentinel;
}

int main() {
    Node* sentinel = createList();
    cout << "Empty: " << (sentinel->next == sentinel ? "true" : "false") << endl; // Output: Empty: true

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def create_list():
    sentinel = Node(0)
    sentinel.next = sentinel
    sentinel.prev = sentinel
    return sentinel

if __name__ == "__main__":
    sentinel = create_list()
    print("Empty:", sentinel.next is sentinel)   # Output: Empty: True`,
    defaultOpen: true,
  },
  {
    title: "Insertion Before a Given Node",
    purpose:
      "The headline benefit: because every real node (and the sentinel) always has a valid prev, 'insert before X' is ONE uniform function, X can be a real node or the sentinel itself (append to the end).",
    steps: [
      "Let p = node->prev (works even if node is the sentinel, meaning 'append at the end').",
      "Wire the new node between p and node.",
      "Update exactly four pointers: p->next, newNode->prev, newNode->next, node->prev.",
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

Node* createList() {
    Node* sentinel = createNode(0);
    sentinel->next = sentinel;
    sentinel->prev = sentinel;
    return sentinel;
}

void insertBefore(Node* node, int val) {
    Node* p = node->prev;
    Node* newNode = createNode(val);
    newNode->prev = p;
    newNode->next = node;
    p->next = newNode;
    node->prev = newNode;
}

void traverse(Node* sentinel) {
    for (Node* c = sentinel->next; c != sentinel; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* sentinel = createList();
    insertBefore(sentinel, 10);        // append (insert before sentinel)
    insertBefore(sentinel, 20);
    insertBefore(sentinel->next, 5);   // insert before the current first node

    traverse(sentinel);   // Output: 5 10 20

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

Node* createList() {
    Node* sentinel = new Node(0);
    sentinel->next = sentinel;
    sentinel->prev = sentinel;
    return sentinel;
}

void insertBefore(Node* node, int val) {
    Node* p = node->prev;
    Node* newNode = new Node(val);
    newNode->prev = p;
    newNode->next = node;
    p->next = newNode;
    node->prev = newNode;
}

int main() {
    Node* sentinel = createList();
    insertBefore(sentinel, 10);        // append (insert before sentinel)
    insertBefore(sentinel, 20);
    insertBefore(sentinel->next, 5);   // insert before the current first node

    for (Node* c = sentinel->next; c != sentinel; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 5 10 20

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

def create_list():
    sentinel = Node(0)
    sentinel.next = sentinel
    sentinel.prev = sentinel
    return sentinel

def insert_before(node, val):
    p = node.prev
    new_node = Node(val)
    new_node.prev = p
    new_node.next = node
    p.next = new_node
    node.prev = new_node

if __name__ == "__main__":
    sentinel = create_list()
    insert_before(sentinel, 10)
    insert_before(sentinel, 20)
    insert_before(sentinel.next, 5)

    curr = sentinel.next
    while curr is not sentinel:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 5 10 20`,
    edgeCases: [
      "Calling insertBefore(sentinel, val) appends to the end of the list, no separate 'insert at tail' function needed.",
      "No NULL check is ever required, p is always a valid node (possibly the sentinel itself).",
    ],
  },
  {
    title: "Deletion of a Given Node",
    purpose: "Unlink a node using only its own prev/next, the same four-pointer pattern as insertion, in reverse.",
    steps: ["Read p = node->prev and n = node->next.", "Set p->next = n and n->prev = p.", "Free node. The sentinel is never a valid target for this operation."],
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

Node* createList() {
    Node* sentinel = createNode(0);
    sentinel->next = sentinel;
    sentinel->prev = sentinel;
    return sentinel;
}

void insertBefore(Node* node, int val) {
    Node* p = node->prev;
    Node* newNode = createNode(val);
    newNode->prev = p;
    newNode->next = node;
    p->next = newNode;
    node->prev = newNode;
}

void deleteNode(Node* node) {
    Node* p = node->prev;
    Node* n = node->next;
    p->next = n;
    n->prev = p;
    free(node);
}

void traverse(Node* sentinel) {
    for (Node* c = sentinel->next; c != sentinel; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* sentinel = createList();
    insertBefore(sentinel, 10);
    insertBefore(sentinel, 20);
    insertBefore(sentinel, 30);

    deleteNode(sentinel->next->next);   // delete the node holding 20
    traverse(sentinel);                  // Output: 10 30

    return 0;
}`,
    cpp: `void deleteNode(Node* node) {
    Node* p = node->prev;
    Node* n = node->next;
    p->next = n;
    n->prev = p;
    delete node;
}`,
    python: `def delete_node(node):
    p = node.prev
    n = node.next
    p.next = n
    n.prev = p`,
    edgeCases: ["Deleting the only real node leaves the sentinel pointing to itself again, exactly the empty-list state, no branch required."],
  },
];

export function SentinelNodeBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="accent"
        eyebrow="Sentinel Node"
        title="A dummy node that erases every boundary check"
        intro="A sentinel is a special, permanent node that doesn't hold real data, placed so that every real node always has a valid neighbor on every side. Its entire job is to remove NULL checks and empty-list special cases from insert/delete code."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="accent">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">sentinel node</strong> (or "dummy node") is a node that exists purely as
          a boundary marker, never as real data. The idea generalizes the header-node trick: instead of only
          fixing the front of the list, a single sentinel in a{" "}
          <strong className="text-text">circular</strong> arrangement can mark BOTH the front and the back at
          once, since "one past the last real node" and "one before the first real node" become the very same
          node.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The analogy is a <strong className="text-text">fence post</strong> at both ends of a row of plants:
          nothing grows on the post itself, but every real plant, including the first and last, has a well-defined
          neighbor to tie a string to.
        </p>
        <InfoGrid
          items={[
            { title: "Sentinel at one end", body: "Simplifies only that boundary, e.g. a dummy 'before head' node (this is essentially a header node by another name)." },
            { title: "Sentinel at both ends", body: "Two distinct dummy nodes, one before the first real node, one after the last, removing both boundary special cases." },
            { title: "Single circular sentinel", body: "One dummy node, arranged circularly, plays both roles at once: sentinel->next is the first real node, sentinel->prev is the last." },
            { title: "Never part of the data", body: "Length counts, iteration results, and printed output all explicitly skip the sentinel." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="accent">
        <SectionHeading icon={Workflow} color="accent">
          Structure
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A circular doubly linked list with one sentinel, dashed below, closes the loop in both directions. There
          is no NULL and no special "first" or "last" node in the code, only the sentinel's known identity.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <ChainDiagram variant="doubly" values={["10", "20", "30"]} dummyLabel="SENTINEL" circular color="accent" />
        </div>
        <NoteBox color="accent" title="Header node vs sentinel node">
          <p>
            The two ideas overlap and the terminology is used inconsistently across textbooks. A{" "}
            <strong className="text-text">header node</strong> usually refers specifically to a dummy node fixed
            at the front of a (often still NULL-terminated) list. A{" "}
            <strong className="text-text">sentinel</strong> is the more general term, and most commonly refers to
            the circular, single-dummy-node style shown above that simplifies BOTH ends simultaneously. Every
            header node is a kind of sentinel, not every sentinel is used the way a header node is.
          </p>
        </NoteBox>
      </Section>

      <Section id="operations">
        <SectionHeading icon={Workflow} color="accent">
          Operations and Algorithms
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {operations.map((op) => (
            <OperationBlock key={op.title} op={op} color="accent" />
          ))}
        </div>
      </Section>

      <Section id="complexity" bg color="accent">
        <SectionHeading icon={Clock} color="accent">
          Time and Space Complexity
        </SectionHeading>
        <ComplexityTable
          color="accent"
          rows={[
            { op: "Insert before a known node", complexity: "O(1)", note: "Four pointer writes, no traversal, no NULL checks." },
            { op: "Delete a known node", complexity: "O(1)", note: "Same four-pointer pattern in reverse." },
            { op: "Search by value", complexity: "O(n)", note: "Still linear, a sentinel doesn't speed up search." },
            { op: "Space overhead", complexity: "O(1) extra", note: "Exactly one permanent dummy node." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="accent">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Library linked-list implementations", body: "Many production-grade intrusive linked list implementations (e.g. in OS kernels) use a sentinel to keep insert/delete branch-free." },
            { title: "LRU cache doubly linked lists", body: "A sentinel at both ends lets 'move to front' and 'evict from back' share the same insert/delete primitives." },
            { title: "Algorithm textbooks", body: "CLRS and similar texts introduce sentinels specifically to make pseudocode shorter and free of edge-case branches." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="accent">
        <SectionHeading icon={Scale} color="accent">
          Sentinel Node vs Ordinary Head Pointer
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Ordinary Head Pointer", "Sentinel Node"]}
          rows={[
            ["Empty list representation", "head == NULL", "sentinel->next == sentinel"],
            ["Insert/delete boundary cases", "Separate branches for front/back/empty", "One uniform code path for every position"],
            ["NULL checks needed", "Yes, throughout", "None, every neighbor is always a real node"],
            ["Extra memory", "None", "One permanent node"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="accent">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Treating the sentinel as real data", body: "Forgetting to skip it during traversal/printing/counting." },
            { title: "Breaking the circular invariant", body: "An insert or delete that updates only 2 of the required 4 pointers leaves the ring inconsistent." },
            { title: "Freeing the sentinel", body: "It must outlive the list itself, deleting it corrupts every remaining operation." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={sentinelNodeQuiz} />
      </div>
    </BlogShell>
  );
}
