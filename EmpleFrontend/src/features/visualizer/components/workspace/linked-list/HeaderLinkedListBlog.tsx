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
import { headerLinkedListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "vs Ordinary List" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Initialization",
    purpose: "Create the permanent header node up front, before any real data exists.",
    steps: ["Allocate one node to act as the header.", "Set its next to NULL (grounded) or to itself (circular header list).", "This header node is never deleted for the lifetime of the list."],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* createHeaderList() {
    Node* header = (Node*)malloc(sizeof(Node));
    header->data = 0;        // value unused, purely structural
    header->next = NULL;     // grounded header list
    return header;
}

void traverse(Node* header) {
    for (Node* c = header->next; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* header = createHeaderList();
    traverse(header);   // Output: (nothing, list is empty)

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* createHeaderList() {
    Node* header = new Node(0);   // value unused, purely structural
    header->next = nullptr;       // grounded header list
    return header;
}

void traverse(Node* header) {
    for (Node* c = header->next; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;
}

int main() {
    Node* header = createHeaderList();
    traverse(header);   // Output: (nothing, list is empty)

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def create_header_list():
    header = Node(0)   # value unused, purely structural
    header.next = None
    return header

def traverse(header):
    curr = header.next
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()

if __name__ == "__main__":
    header = create_header_list()
    traverse(header)   # Output: (nothing, list is empty)`,
    defaultOpen: true,
  },
  {
    title: "Insertion at the Beginning",
    purpose: "Because the header node always exists, this is IDENTICAL in code to inserting anywhere else in the list, no special case.",
    steps: [
      "Allocate the new node.",
      "Set its next to header->next (the current first real node, possibly NULL).",
      "Set header->next to the new node.",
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

void insertAtFront(Node* header, int val) {
    Node* newNode = createNode(val);
    newNode->next = header->next;
    header->next = newNode;
}

void traverse(Node* header) {
    for (Node* c = header->next; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* header = createNode(0);   // header, value unused
    insertAtFront(header, 20);
    insertAtFront(header, 10);
    traverse(header);   // Output: 10 20

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

void insertAtFront(Node* header, int val) {
    Node* newNode = new Node(val);
    newNode->next = header->next;
    header->next = newNode;
}

int main() {
    Node* header = new Node(0);   // header, value unused
    insertAtFront(header, 20);
    insertAtFront(header, 10);

    for (Node* c = header->next; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 20

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def insert_at_front(header, val):
    new_node = Node(val)
    new_node.next = header.next
    header.next = new_node

if __name__ == "__main__":
    header = Node(0)   # header, value unused
    insert_at_front(header, 20)
    insert_at_front(header, 10)

    curr = header.next
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 20`,
    edgeCases: ["Works identically whether the list currently has 0 or 1000 real nodes, that uniformity is the entire point of a header node."],
  },
  {
    title: "Deletion by Value",
    purpose: "Find the node and its predecessor, starting the search from the header, never from a 'maybe-NULL' head.",
    steps: [
      "Start pred = header, curr = header->next.",
      "Advance both while curr exists and curr->data != val.",
      "If curr found, unlink it: pred->next = curr->next.",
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

void deleteByValue(Node* header, int val) {
    Node* pred = header;
    Node* curr = header->next;
    while (curr != NULL && curr->data != val) {
        pred = curr;
        curr = curr->next;
    }
    if (curr != NULL) {
        pred->next = curr->next;
        free(curr);
    }
}

void traverse(Node* header) {
    for (Node* c = header->next; c != NULL; c = c->next) printf("%d ", c->data);
    printf("\\n");
}

int main() {
    Node* header = createNode(0);
    header->next = createNode(10);
    header->next->next = createNode(20);
    header->next->next->next = createNode(30);

    deleteByValue(header, 20);
    traverse(header);   // Output: 10 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

void deleteByValue(Node* header, int val) {
    Node* pred = header;
    Node* curr = header->next;
    while (curr != nullptr && curr->data != val) {
        pred = curr;
        curr = curr->next;
    }
    if (curr != nullptr) {
        pred->next = curr->next;
        delete curr;
    }
}

int main() {
    Node* header = new Node(0);
    header->next = new Node(10);
    header->next->next = new Node(20);
    header->next->next->next = new Node(30);

    deleteByValue(header, 20);
    for (Node* c = header->next; c != nullptr; c = c->next) cout << c->data << " ";
    cout << endl;   // Output: 10 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def delete_by_value(header, val):
    pred = header
    curr = header.next
    while curr is not None and curr.data != val:
        pred = curr
        curr = curr.next
    if curr is not None:
        pred.next = curr.next

if __name__ == "__main__":
    header = Node(0)
    header.next = Node(10)
    header.next.next = Node(20)
    header.next.next.next = Node(30)

    delete_by_value(header, 20)

    curr = header.next
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.next
    print()   # Output: 10 30`,
    edgeCases: ["Deleting the first real node is not a special case, pred is simply the header node itself."],
  },
];

export function HeaderLinkedListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="amber"
        eyebrow="Header Linked List"
        title="One permanent node that erases every front-of-list special case"
        intro="A linked list with one extra node permanently fixed at the front, before any real data. It never holds meaningful payload, it exists purely so that every real node always has a predecessor, even the very first one."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="amber">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          In an ordinary linked list, inserting or deleting at the front is a special case: there's no node before
          the head to update, so the code has to branch ("if the list is empty, do X, otherwise do Y"). A{" "}
          <strong className="text-text">header linked list</strong> solves this by permanently keeping one extra
          node, the <strong className="text-text">header node</strong>, at the front of the structure. Real data
          always starts at <span className="font-mono text-text">header-&gt;next</span>, so there is always a
          node before the first real one.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Think of it as a <strong className="text-text">bookshelf with a fixed bookend</strong>: the bookend
          itself never holds a book, but it means "insert before the first book" is handled by the exact same
          motion as "insert before any other book", there's always something there to push against.
        </p>
        <InfoGrid
          items={[
            { title: "Grounded header list", body: "The last real node's next is NULL, same termination as an ordinary linear list." },
            { title: "Header with metadata", body: "Some implementations store useful bookkeeping in the header, e.g. a running count of nodes, instead of leaving it unused." },
            { title: "head pointer never NULL", body: "The external pointer always refers to the header node, so 'is the list empty' is checked as header->next == NULL, not head == NULL." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="amber">
        <SectionHeading icon={Workflow} color="amber">
          Structure
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The dashed node below is the header, structural, not data. Everything after it is a normal singly linked
          chain.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <ChainDiagram variant="singly" values={["10", "20", "30"]} dummyLabel="HEADER" color="amber" />
        </div>
        <NoteBox color="amber" title="Empty vs non-empty, with a header node">
          <p>
            An empty header list is <span className="font-mono text-text">header -&gt; NULL</span>, structurally
            identical in shape to a non-empty one, just with zero real nodes after the header. No separate "is the
            list NULL" branch is ever needed.
          </p>
        </NoteBox>
      </Section>

      <Section id="operations">
        <SectionHeading icon={Workflow} color="amber">
          Operations and Algorithms
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {operations.map((op) => (
            <OperationBlock key={op.title} op={op} color="amber" />
          ))}
        </div>
      </Section>

      <Section id="complexity" bg color="amber">
        <SectionHeading icon={Clock} color="amber">
          Time and Space Complexity
        </SectionHeading>
        <ComplexityTable
          color="amber"
          rows={[
            { op: "Insert at front", complexity: "O(1)", note: "Identical code path regardless of current list size." },
            { op: "Delete by value", complexity: "O(n)", note: "Still requires a linear search, starting from the header." },
            { op: "Traversal", complexity: "O(n)", note: "Skip the header itself, start from header->next." },
            { op: "Space overhead", complexity: "O(1) extra", note: "Exactly one additional node, regardless of list length." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="amber">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Teaching & reference implementations", body: "Textbook linked-list code is often written with a header node specifically to keep the algorithms free of edge-case branches." },
            { title: "Library/collection internals", body: "Some standard library list implementations use an internal header/sentinel node for exactly this simplification." },
            { title: "Metadata-carrying lists", body: "When the header also stores a count or checksum, operations can update it in the same O(1) step as the structural change." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="amber">
        <SectionHeading icon={Scale} color="amber">
          Header List vs Ordinary Linked List
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Ordinary Linked List", "Header Linked List"]}
          rows={[
            ["Empty-list check", "head == NULL", "header->next == NULL"],
            ["Insert/delete at front", "Special case (updates head itself)", "Same code path as anywhere else"],
            ["Extra memory", "None", "One permanent extra node"],
            ["Code complexity", "More branches for boundary cases", "Fewer branches, more uniform logic"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="amber">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Treating the header as data", body: "Accidentally including the header node's value when printing or counting real elements." },
            { title: "Deleting the header itself", body: "The header must never be freed while the list is in use, it is permanent structural scaffolding." },
            { title: "Confusing it with a sentinel", body: "A header list is grounded (NULL-terminated) in its simplest form; a sentinel-based list typically closes the loop instead, see the Sentinel Node topic." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={headerLinkedListQuiz} />
      </div>
    </BlogShell>
  );
}
