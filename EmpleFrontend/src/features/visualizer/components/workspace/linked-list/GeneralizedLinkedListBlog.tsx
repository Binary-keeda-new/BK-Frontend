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
  GeneralizedListDiagram,
  type OperationSpec,
} from "./shared";
import { generalizedLinkedListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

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
    title: "Recursive Traversal / Printing",
    purpose: "Print the structure the same way it's defined, recursively: atoms print directly, sub-lists recurse into this same function.",
    steps: [
      "If the current node's tag marks it as an ATOM, print its value directly.",
      "If the tag marks it as a LIST, recursively print the sub-list it points to, inside parentheses.",
      "Move to the next node at the current level and repeat.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef enum { ATOM, LIST } Tag;

typedef struct Node {
    Tag tag;
    int value;            // used when tag == ATOM
    struct Node* downPtr;  // used when tag == LIST
    struct Node* next;
} Node;

Node* makeAtom(int value) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->tag = ATOM;
    n->value = value;
    n->downPtr = NULL;
    n->next = NULL;
    return n;
}

Node* makeList(Node* downPtr) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->tag = LIST;
    n->downPtr = downPtr;
    n->next = NULL;
    return n;
}

void printGLL(Node* node) {
    printf("(");
    int first = 1;
    while (node != NULL) {
        if (!first) printf(", ");
        if (node->tag == ATOM) printf("%d", node->value);
        else printGLL(node->downPtr);
        first = 0;
        node = node->next;
    }
    printf(")");
}

int main() {
    // L = (1, (2, 3), 4)
    Node* sub = makeAtom(2);
    sub->next = makeAtom(3);

    Node* L = makeAtom(1);
    L->next = makeList(sub);
    L->next->next = makeAtom(4);

    printGLL(L);   // Output: (1, (2, 3), 4)
    printf("\\n");

    return 0;
}`,
    cpp: `enum Tag { ATOM, LIST };

struct Node {
    Tag tag;
    int value;
    Node* downPtr;
    Node* next;
};

Node* makeAtom(int value) {
    Node* n = new Node();
    n->tag = ATOM;
    n->value = value;
    n->next = nullptr;
    return n;
}

Node* makeList(Node* downPtr) {
    Node* n = new Node();
    n->tag = LIST;
    n->downPtr = downPtr;
    n->next = nullptr;
    return n;
}

void printGLL(Node* node) {
    cout << "(";
    while (node != nullptr) {
        if (node->tag == ATOM) {
            cout << node->value;
        } else {
            printGLL(node->downPtr);   // recurse into the sub-list
        }
        if (node->next != nullptr) cout << ", ";
        node = node->next;
    }
    cout << ")";
}

int main() {
    Node* sub = makeAtom(2);
    sub->next = makeAtom(3);

    Node* L = makeAtom(1);
    L->next = makeList(sub);
    L->next->next = makeAtom(4);

    printGLL(L);   // Output: (1, (2, 3), 4)
    cout << endl;

    return 0;
}`,
    python: `class Node:
    def __init__(self, tag, value=None, down=None, next=None):
        self.tag = tag      # "ATOM" or "LIST"
        self.value = value  # used when tag == "ATOM"
        self.down = down    # used when tag == "LIST"
        self.next = next

def print_gll(node):
    print("(", end="")
    first = True
    while node is not None:
        if not first:
            print(", ", end="")
        if node.tag == "ATOM":
            print(node.value, end="")
        else:
            print_gll(node.down)   # recurse into the sub-list
        first = False
        node = node.next
    print(")", end="")

if __name__ == "__main__":
    sub = Node("ATOM", value=2)
    sub.next = Node("ATOM", value=3)

    L = Node("ATOM", value=1)
    L.next = Node("LIST", down=sub)
    L.next.next = Node("ATOM", value=4)

    print_gll(L)   # Output: (1, (2, 3), 4)
    print()`,
    dryRun: `L = (a, (b, c), d)

printGLL(L):
  "(" , node=a (ATOM) -> print "a", ", "
  node=sub-list (LIST) -> recurse:
      printGLL(b,c):  "(" "b" ", " "c" ")"
  ", " , node=d (ATOM) -> print "d"
  ")"

Output: (a, (b, c), d)`,
    edgeCases: ["An empty sub-list: the while loop body never runs, correctly prints '()'.", "Arbitrary nesting depth works automatically, recursion handles it without extra code."],
    defaultOpen: true,
  },
  {
    title: "Computing Depth (Nesting Level)",
    purpose: "The depth of a generalized list is 1 + the maximum depth of its sub-lists, 1 if it contains no sub-lists at all (only atoms).",
    steps: [
      "If the list is empty, its depth is 0 (or 1, by convention, for an empty top-level list).",
      "For each node: if it's an atom, it contributes depth 1 to this level.",
      "If it's a sub-list, recursively compute ITS depth, then add 1 for this level of nesting.",
      "The list's depth is the maximum across all its nodes.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

typedef enum { ATOM, LIST } Tag;

typedef struct Node {
    Tag tag;
    int value;
    struct Node* downPtr;
    struct Node* next;
} Node;

Node* makeAtom(int value) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->tag = ATOM;
    n->value = value;
    n->downPtr = NULL;
    n->next = NULL;
    return n;
}

Node* makeList(Node* downPtr) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->tag = LIST;
    n->downPtr = downPtr;
    n->next = NULL;
    return n;
}

int depth(Node* node) {
    if (node == NULL) return 1;      // empty list has depth 1
    int maxChildDepth = 0;
    for (Node* curr = node; curr != NULL; curr = curr->next) {
        int d = (curr->tag == ATOM) ? 1 : (1 + depth(curr->downPtr));
        if (d > maxChildDepth) maxChildDepth = d;
    }
    return maxChildDepth;
}

int main() {
    // L = (a, (b, c), (d, (e, f)))
    Node* ef = makeAtom('e');
    ef->next = makeAtom('f');
    Node* def_ = makeAtom('d');
    def_->next = makeList(ef);

    Node* bc = makeAtom('b');
    bc->next = makeAtom('c');

    Node* L = makeAtom('a');
    L->next = makeList(bc);
    L->next->next = makeList(def_);

    printf("Depth: %d\\n", depth(L));   // Output: Depth: 3

    return 0;
}`,
    cpp: `enum Tag { ATOM, LIST };

struct Node {
    Tag tag;
    int value;
    Node* downPtr;
    Node* next;
};

Node* makeAtom(int value) {
    Node* n = new Node();
    n->tag = ATOM;
    n->value = value;
    n->next = nullptr;
    return n;
}

Node* makeList(Node* downPtr) {
    Node* n = new Node();
    n->tag = LIST;
    n->downPtr = downPtr;
    n->next = nullptr;
    return n;
}

int depth(Node* node) {
    if (node == nullptr) return 1;      // empty list has depth 1
    int maxChildDepth = 0;
    for (Node* curr = node; curr != nullptr; curr = curr->next) {
        int d = (curr->tag == ATOM) ? 1 : (1 + depth(curr->downPtr));
        maxChildDepth = max(maxChildDepth, d);
    }
    return maxChildDepth;
}

int main() {
    Node* ef = makeAtom('e');
    ef->next = makeAtom('f');
    Node* defNode = makeAtom('d');
    defNode->next = makeList(ef);

    Node* bc = makeAtom('b');
    bc->next = makeAtom('c');

    Node* L = makeAtom('a');
    L->next = makeList(bc);
    L->next->next = makeList(defNode);

    cout << "Depth: " << depth(L) << endl;   // Output: Depth: 3

    return 0;
}`,
    python: `class Node:
    def __init__(self, tag, value=None, down=None, next=None):
        self.tag = tag
        self.value = value
        self.down = down
        self.next = next

def depth(node):
    if node is None:
        return 1
    max_child_depth = 0
    curr = node
    while curr is not None:
        d = 1 if curr.tag == "ATOM" else 1 + depth(curr.down)
        max_child_depth = max(max_child_depth, d)
        curr = curr.next
    return max_child_depth

if __name__ == "__main__":
    ef = Node("ATOM", value="e")
    ef.next = Node("ATOM", value="f")
    def_node = Node("ATOM", value="d")
    def_node.next = Node("LIST", down=ef)

    bc = Node("ATOM", value="b")
    bc.next = Node("ATOM", value="c")

    L = Node("ATOM", value="a")
    L.next = Node("LIST", down=bc)
    L.next.next = Node("LIST", down=def_node)

    print("Depth:", depth(L))   # Output: Depth: 3`,
    dryRun: `L = (a, (b, c), (d, (e, f)))

depth(a)             = 1
depth((b,c))         = 1 + 1 = 2
depth((e,f))         = 1 + 1 = 2
depth((d,(e,f)))     = 1 + max(1, 2) = 3
depth(L) = max(1, 2, 3) = 3`,
    edgeCases: ["A list containing only atoms has depth exactly 1."],
  },
];

export function GeneralizedLinkedListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="fuchsia"
        eyebrow="Generalized Linked List"
        title="Nodes that can themselves be an entire sub-list"
        intro="A generalized linked list (GLL) relaxes the one rule every other linked list obeys, that a node's data is a single atomic value. Here, a node's data field can instead be a pointer to a whole other linked list, letting the structure represent arbitrarily nested data directly."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="fuchsia">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A <strong className="text-text">generalized linked list</strong> is defined recursively: it is a
          sequence of elements, where each element is either an <strong className="text-text">atom</strong> (a
          simple, indivisible value) or itself a{" "}
          <strong className="text-text">generalized linked list</strong> (a sub-list). It was introduced to
          represent data that is naturally nested or hierarchical, polynomials in multiple variables, symbolic
          expressions, or arbitrarily bracketed lists like{" "}
          <span className="font-mono text-text">L = (a, (b, c), d, (e, (f, g)))</span>, none of which fit cleanly
          into a flat, single-level linked list.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The analogy is a <strong className="text-text">folder containing files and other folders</strong>: most
          entries are plain files (atoms), but some entries are themselves folders (sub-lists) that can, in turn,
          contain more files and folders.
        </p>
        <InfoGrid
          items={[
            { title: "Tag field", body: "Every node carries a tag (often a single bit): ATOM, meaning the data field is a plain value, or LIST, meaning it's a pointer to a sub-list." },
            { title: "Down pointer", body: "When tag == LIST, the node's data field is a 'down' pointer to the head of that sub-list, instead of a value." },
            { title: "Next pointer", body: "Every node, atom or list, still has a `next` pointer to the next element at its OWN level, exactly like an ordinary linked list." },
            { title: "Recursive definition", body: "A sub-list is, structurally, a complete generalized linked list in its own right, which is exactly why algorithms on it are naturally recursive." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="fuchsia">
        <SectionHeading icon={Workflow} color="fuchsia">
          Structure: (a, (b, c), d)
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The top-level list has three elements: the atom <span className="font-mono text-text">a</span>, a
          sub-list <span className="font-mono text-text">(b, c)</span>, and the atom{" "}
          <span className="font-mono text-text">d</span>. The middle node's down-pointer leads to an entirely
          separate, complete generalized list.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <GeneralizedListDiagram color="fuchsia" />
        </div>
        <NoteBox color="fuchsia" title="Memory representation">
          <p>
            Each node typically stores: <span className="font-mono text-text">tag</span> (1 bit),{" "}
            <span className="font-mono text-text">data/down-pointer</span> (a union, either a value or a pointer,
            depending on the tag), and <span className="font-mono text-text">next</span> (pointer to the next
            element at this level). This is usually implemented in C++ with a tagged union or a variant/`std::variant`.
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
            { op: "Traversal / printing", complexity: "O(n)", note: "n = total count of atoms and list-nodes across every level of nesting." },
            { op: "Computing depth", complexity: "O(n)", note: "Every node is visited exactly once across the recursion." },
            { op: "Search for an atom", complexity: "O(n)", note: "Worst case must descend into every sub-list." },
            { op: "Space (recursion stack)", complexity: "O(d)", note: "d = maximum nesting depth, from the recursive call stack." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="fuchsia">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Multivariate polynomials", body: "A polynomial in several variables is naturally a list of terms, where a term's exponent part can itself be a list over another variable." },
            { title: "Symbolic expression trees", body: "Expressions like (x + (y * z)) nest exactly the way a generalized list does, each parenthesized group is a sub-list." },
            { title: "LISP-style S-expressions", body: "LISP's core list structure IS essentially a generalized linked list, atoms and nested lists freely mixed." },
            { title: "Sparse/nested data formats", body: "Representing deeply nested JSON-like data with a uniform node structure is a direct generalized-list use case." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="fuchsia">
        <SectionHeading icon={Scale} color="fuchsia">
          Generalized List vs Ordinary Linked List
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Ordinary Linked List", "Generalized Linked List"]}
          rows={[
            ["Node's data field", "Always a plain atomic value", "Either an atom, or a pointer to a sub-list"],
            ["Structure shape", "Strictly linear", "Can nest arbitrarily deep"],
            ["Natural algorithm style", "Iterative", "Recursive"],
            ["Typical use", "Flat sequences of data", "Hierarchical / nested data"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="fuchsia">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Forgetting to check the tag", body: "Reading a LIST-tagged node's data field as if it were an atom reads a pointer as a value, garbage output or a crash." },
            { title: "Infinite recursion on shared structure", body: "If a sub-list pointer accidentally creates a cycle back to an ancestor, naive recursive traversal never terminates." },
            { title: "Shallow copying sub-lists", body: "Copying a generalized list by only copying top-level nodes leaves sub-lists shared (aliased) instead of duplicated, a classic deep-vs-shallow-copy bug." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={generalizedLinkedListQuiz} />
      </div>
    </BlogShell>
  );
}
