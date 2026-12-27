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
import { circularLinkedListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "Linear vs Circular" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Traversal (termination without NULL)",
    purpose: "Since no `next` pointer is ever NULL, the loop must stop by recognizing it has returned to its starting node.",
    steps: [
      "Handle the empty list separately (head == NULL).",
      "Visit head, then move curr = curr->next.",
      "Continue while curr != head (not while curr != NULL).",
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
    if (head == NULL) return;
    Node* curr = head;
    do {
        printf("%d ", curr->data);
        curr = curr->next;
    } while (curr != head);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);
    head->next->next->next = head;   // close the loop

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
    if (head == nullptr) return;
    Node* curr = head;
    do {
        cout << curr->data << " ";
        curr = curr->next;
    } while (curr != head);
    cout << endl;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);
    head->next->next->next = head;   // close the loop

    traverse(head);   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def traverse(head):
    if head is None:
        return
    curr = head
    while True:
        print(curr.data, end=" ")
        curr = curr.next
        if curr is head:
            break
    print()

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)
    head.next.next.next = head   # close the loop

    traverse(head)   # Output: 10 20 30`,
    edgeCases: ["Forgetting this and checking for NULL instead is the #1 bug, it causes an infinite loop since next is never NULL."],
    defaultOpen: true,
  },
  {
    title: "Insertion at the Beginning",
    purpose: "Add a node as the new head while keeping the circular link intact, including updating the OLD last node's pointer.",
    steps: [
      "If empty, the new node points to itself and becomes head.",
      "Otherwise, find the current last node (the one whose next is head).",
      "Point the new node's next to the current head.",
      "Point the last node's next to the new node.",
      "Update head to the new node.",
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
    if (head == NULL) {
        newNode->next = newNode;
        return newNode;
    }
    Node* last = head;
    while (last->next != head) last = last->next;
    newNode->next = head;
    last->next = newNode;
    return newNode;
}

void traverse(Node* head) {
    if (head == NULL) return;
    Node* curr = head;
    do {
        printf("%d ", curr->data);
        curr = curr->next;
    } while (curr != head);
    printf("\\n");
}

int main() {
    Node* head = createNode(20);
    head->next = createNode(30);
    head->next->next = head;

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
    if (head == nullptr) {
        newNode->next = newNode;
        return newNode;
    }
    Node* last = head;
    while (last->next != head) last = last->next;
    newNode->next = head;
    last->next = newNode;
    return newNode;
}

int main() {
    Node* head = new Node(20);
    head->next = new Node(30);
    head->next->next = head;

    head = insertAtHead(head, 10);

    Node* curr = head;
    do {
        cout << curr->data << " ";
        curr = curr->next;
    } while (curr != head);
    cout << endl;   // Output: 10 20 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def insert_at_head(head, val):
    new_node = Node(val)
    if head is None:
        new_node.next = new_node
        return new_node
    last = head
    while last.next is not head:
        last = last.next
    new_node.next = head
    last.next = new_node
    return new_node

if __name__ == "__main__":
    head = Node(20)
    head.next = Node(30)
    head.next.next = head

    head = insert_at_head(head, 10)

    curr = head
    while True:
        print(curr.data, end=" ")
        curr = curr.next
        if curr is head:
            break
    print()   # Output: 10 20 30`,
    edgeCases: ["Easy to forget: the LAST node's pointer must also change, since it used to point to the old head."],
  },
  {
    title: "Deletion of a Given Node",
    purpose: "Remove a node while re-linking its predecessor directly to its successor, preserving the loop.",
    steps: [
      "Single-node list being deleted: list becomes empty, head = NULL.",
      "Otherwise, find the predecessor of the target node by traversal.",
      "Set predecessor->next = target->next.",
      "If the target was head, move head to target->next before deleting it.",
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

Node* deleteNode(Node* head, Node* target) {
    if (head == target && head->next == head) { // only node
        free(head);
        return NULL;
    }
    Node* pred = head;
    while (pred->next != target) pred = pred->next;
    pred->next = target->next;
    if (target == head) head = target->next;
    free(target);
    return head;
}

void traverse(Node* head) {
    if (head == NULL) return;
    Node* curr = head;
    do {
        printf("%d ", curr->data);
        curr = curr->next;
    } while (curr != head);
    printf("\\n");
}

int main() {
    Node* head = createNode(10);
    head->next = createNode(20);
    head->next->next = createNode(30);
    head->next->next->next = head;

    head = deleteNode(head, head->next);   // delete the node holding 20
    traverse(head);                         // Output: 10 30

    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int v) : data(v), next(nullptr) {}
};

Node* deleteNode(Node* head, Node* target) {
    if (head == target && head->next == head) { // only node
        delete head;
        return nullptr;
    }
    Node* pred = head;
    while (pred->next != target) pred = pred->next;
    pred->next = target->next;
    if (target == head) head = target->next;
    delete target;
    return head;
}

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);
    head->next->next->next = head;

    head = deleteNode(head, head->next);   // delete the node holding 20

    Node* curr = head;
    do {
        cout << curr->data << " ";
        curr = curr->next;
    } while (curr != head);
    cout << endl;   // Output: 10 30

    return 0;
}`,
    python: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def delete_node(head, target):
    if head is target and head.next is head:
        return None
    pred = head
    while pred.next is not target:
        pred = pred.next
    pred.next = target.next
    if target is head:
        head = target.next
    return head

if __name__ == "__main__":
    head = Node(10)
    head.next = Node(20)
    head.next.next = Node(30)
    head.next.next.next = head

    head = delete_node(head, head.next)   # delete the node holding 20

    curr = head
    while True:
        print(curr.data, end=" ")
        curr = curr.next
        if curr is head:
            break
    print()   # Output: 10 30`,
    edgeCases: ["The single-node case must be checked explicitly, otherwise the predecessor search loops forever looking for a node that never appears."],
  },
];

export function CircularLinkedListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="fuchsia"
        eyebrow="Circular Linked List"
        title="The chain that loops back on itself"
        intro="A linked list where the last node's next pointer points back to the head instead of NULL, turning a straight chain into a loop. This removes the very idea of a 'last' node, which is exactly what makes it useful for anything that cycles."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="fuchsia">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">circular linked list</strong> can be built on either a singly or a
          doubly linked list, the only structural change is that the last node's <span className="font-mono text-text">next</span> points
          back to the head (and, for a circular doubly linked list, the head's <span className="font-mono text-text">prev</span> points
          back to the tail). It was introduced for data that is naturally cyclic, a round of turns, a ring buffer,
          anything with no genuine "end".
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The analogy is a <strong className="text-text">round table</strong>: after the last person, you're back
          at the first, there's no seat marked "end of the table".
        </p>
        <InfoGrid
          items={[
            { title: "No NULL terminator", body: "Every node's next (and prev, if doubly) points to a real node, there is no NULL anywhere in a non-empty circular list." },
            { title: "Any node can be an entry point", body: "Since it's a loop, 'head' is just a convention, a chosen entry node, not a structurally special one." },
            { title: "Termination needs care", body: "Loops must compare against the starting node's address, not NULL, or they never terminate." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="fuchsia">
        <SectionHeading icon={Workflow} color="fuchsia">
          Structure
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          Below, the last node's pointer bends back to the head rather than terminating, that single different
          link is the entire definition of "circular".
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <ChainDiagram variant="singly" values={["10", "20", "30"]} circular color="fuchsia" />
        </div>
        <NoteBox color="fuchsia" title="The Josephus problem">
          <p>
            A classic application: n people stand in a circle, every k-th person is eliminated until one remains.
            A circular linked list models this directly, delete every k-th node while walking around the loop,
            exactly as the problem describes.
          </p>
        </NoteBox>
      </Section>

      <Section id="operations">
        <SectionHeading icon={Workflow} color="fuchsia">
          Operations and Algorithms
        </SectionHeading>
        <div className="flex flex-col gap-3">
          {operations.map((op) => (
            <OperationBlock key={op.title} op={op} color="fuchsia" />
          ))}
        </div>
      </Section>

      <Section id="complexity" bg color="fuchsia">
        <SectionHeading icon={Clock} color="fuchsia">
          Time and Space Complexity
        </SectionHeading>
        <ComplexityTable
          color="fuchsia"
          rows={[
            { op: "Traversal (one full loop)", complexity: "O(n)", note: "Stops on returning to the start node, not on NULL." },
            { op: "Insert at head", complexity: "O(n)*", note: "*O(1) if a tail pointer is kept (tail->next is the new node's predecessor link target)." },
            { op: "Insert at tail", complexity: "O(n)*", note: "*O(1) with a maintained tail pointer, same reasoning as a linear list." },
            { op: "Delete a given node", complexity: "O(n)*", note: "*O(1) for circular doubly linked (predecessor already known via prev)." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="fuchsia">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Round-robin CPU scheduling", body: "The scheduler cycles through a ring of processes, giving each a time slice before moving to the next, forever." },
            { title: "Circular buffers", body: "Audio/video streaming buffers reuse a fixed set of slots in a loop, a natural match for a circular structure." },
            { title: "Multiplayer turn order", body: "Cycling through players' turns indefinitely is exactly a circular traversal." },
            { title: "Josephus-style elimination problems", body: "Repeated 'every k-th' elimination in a ring is solved directly with a circular list." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="fuchsia">
        <SectionHeading icon={Scale} color="fuchsia">
          Linear vs Circular Linked List
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Linear Linked List", "Circular Linked List"]}
          rows={[
            ["Last node's next", "NULL", "Points back to head"],
            ["Traversal stop condition", "curr != NULL", "curr != head (after the first step)"],
            ["Natural 'end'", "Yes, the list has a clear last node", "No, every node has a successor"],
            ["Risk of infinite loop", "Low", "High, if the stop condition is written incorrectly"],
            ["Typical use", "General-purpose sequential data", "Cyclic/repeating processes"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="fuchsia">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Checking for NULL", body: "The most common bug: writing `while (curr != NULL)` causes an infinite loop since next is never NULL." },
            { title: "Forgetting the wrap-around link", body: "On insertion, forgetting to update the LAST node's next (which must now point to the new/old head) breaks the loop." },
            { title: "Mishandling the single-node case", body: "A one-node circular list points to itself, algorithms that assume at least two distinct nodes often break here." },
            { title: "Losing head with no other reference", body: "If head is overwritten with no other pointer into the loop, the entire list becomes unreachable, there's no NULL to 'find the end' and recover from." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={circularLinkedListQuiz} />
      </div>
    </BlogShell>
  );
}
