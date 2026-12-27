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
  SkipListDiagram,
  type OperationSpec,
} from "./shared";
import { skipListQuiz } from "@/features/visualizer/content/data-structures/linked-list/blog-quizzes";

const toc = [
  { id: "fundamentals", label: "Fundamentals" },
  { id: "structure", label: "Structure" },
  { id: "operations", label: "Operations" },
  { id: "complexity", label: "Complexity" },
  { id: "applications", label: "Applications" },
  { id: "comparison", label: "vs Balanced Trees" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "quiz", label: "Quiz" },
];

const operations: OperationSpec[] = [
  {
    title: "Search",
    purpose: "Find a value by starting at the topmost, sparsest level and dropping down a level whenever the next node would overshoot the target.",
    steps: [
      "Start at the header's top level.",
      "On the current level, move forward while next node's value < target.",
      "When the next node's value >= target (or there is none), drop down one level and repeat.",
      "At level 0, the next node is either the target or the target isn't present.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

#define MAX_LEVEL 3

typedef struct Node {
    int value;
    struct Node* forward[MAX_LEVEL + 1];
} Node;

Node* createNode(int value, int level) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->value = value;
    for (int i = 0; i <= MAX_LEVEL; i++) n->forward[i] = NULL;
    return n;
}

Node* search(Node* header, int topLevel, int target) {
    Node* curr = header;
    for (int l = topLevel; l >= 0; l--) {
        while (curr->forward[l] != NULL && curr->forward[l]->value < target)
            curr = curr->forward[l];
    }
    curr = curr->forward[0];
    if (curr != NULL && curr->value == target) return curr;
    return NULL;
}

int main() {
    // Small demo: level 0 only, 3 -> 6 -> 7 -> 9 -> 12 -> 17 -> 19
    Node* header = createNode(-1, MAX_LEVEL);
    int values[] = {3, 6, 7, 9, 12, 17, 19};
    Node* prev = header;
    for (int i = 0; i < 7; i++) {
        Node* n = createNode(values[i], 0);
        prev->forward[0] = n;
        prev = n;
    }

    Node* found = search(header, 0, 17);
    printf("Found: %d\\n", found ? found->value : -1);   // Output: Found: 17

    return 0;
}`,
    cpp: `struct Node {
    int value;
    vector<Node*> forward;
    Node(int v, int level) : value(v), forward(level + 1, nullptr) {}
};

Node* search(Node* header, int topLevel, int target) {
    Node* curr = header;
    for (int l = topLevel; l >= 0; l--) {
        while (curr->forward[l] != nullptr && curr->forward[l]->value < target)
            curr = curr->forward[l];
    }
    curr = curr->forward[0];
    if (curr != nullptr && curr->value == target) return curr;
    return nullptr;
}

int main() {
    Node* header = new Node(-1, 0);
    int values[] = {3, 6, 7, 9, 12, 17, 19};
    Node* prev = header;
    for (int v : values) {
        Node* n = new Node(v, 0);
        prev->forward[0] = n;
        prev = n;
    }

    Node* found = search(header, 0, 17);
    cout << "Found: " << (found ? found->value : -1) << endl;   // Output: Found: 17

    return 0;
}`,
    python: `class Node:
    def __init__(self, value, level):
        self.value = value
        self.forward = [None] * (level + 1)

def search(header, top_level, target):
    curr = header
    for level in range(top_level, -1, -1):
        while curr.forward[level] is not None and curr.forward[level].value < target:
            curr = curr.forward[level]
    curr = curr.forward[0]
    if curr is not None and curr.value == target:
        return curr
    return None

if __name__ == "__main__":
    header = Node(-1, 0)
    prev = header
    for v in [3, 6, 7, 9, 12, 17, 19]:
        n = Node(v, 0)
        prev.forward[0] = n
        prev = n

    found = search(header, 0, 17)
    print("Found:", found.value if found else -1)   # Output: Found: 17`,
    dryRun: `Search for 17 (levels shown top to bottom):

L3: HEAD -> 7 ------------------> 19 -> NIL     19 > 17, drop down
L2: HEAD -> 7 ---------> 12 ----> 19 -> NIL     12 < 17, move; 19 > 17, drop
L1: HEAD -> 7 -> 9 -> 12 --------> 19 -> NIL    12 < 17, move; 19 > 17, drop
L0: HEAD -> 3->6->7->9->12->17->19->NIL          move to 17, found`,
    edgeCases: ["Target smaller than every element: the search never leaves the header and correctly reports 'not found' at level 0."],
    defaultOpen: true,
  },
  {
    title: "Insertion",
    purpose: "Locate the insertion point on every level (recording it), then splice the new node in at a RANDOMLY chosen number of levels.",
    steps: [
      "Run the same search logic as above, but remember the rightmost node on each level that stays before the target, `update[level]`.",
      "Flip a coin repeatedly to decide the new node's level: with probability 1/2 go one level higher, otherwise stop.",
      "Allocate the node with that many forward pointers.",
      "At each level up to the chosen height, splice it in right after update[level].",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

#define MAX_LEVEL 3

typedef struct Node {
    int value;
    struct Node* forward[MAX_LEVEL + 1];
} Node;

Node* createNode(int value) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->value = value;
    for (int i = 0; i <= MAX_LEVEL; i++) n->forward[i] = NULL;
    return n;
}

int randomLevel() {
    int level = 0;
    while ((rand() / (double)RAND_MAX) < 0.5 && level < MAX_LEVEL)
        level++;
    return level;
}

void insert(Node* header, int* topLevel, int value) {
    Node* update[MAX_LEVEL + 1];
    Node* curr = header;
    for (int l = *topLevel; l >= 0; l--) {
        while (curr->forward[l] != NULL && curr->forward[l]->value < value)
            curr = curr->forward[l];
        update[l] = curr;
    }
    int newLevel = randomLevel();
    if (newLevel > *topLevel) {
        for (int l = *topLevel + 1; l <= newLevel; l++) update[l] = header;
        *topLevel = newLevel;
    }
    Node* newNode = createNode(value);
    for (int l = 0; l <= newLevel; l++) {
        newNode->forward[l] = update[l]->forward[l];
        update[l]->forward[l] = newNode;
    }
}

int main() {
    srand(42);
    Node* header = createNode(-1);
    int topLevel = 0;

    int values[] = {3, 6, 9, 12, 19};
    for (int i = 0; i < 5; i++) insert(header, &topLevel, values[i]);
    insert(header, &topLevel, 7);   // insert the value we'll look up

    // Level 0 always links every node, regardless of its random height
    Node* curr = header->forward[0];
    while (curr != NULL) {
        printf("%d ", curr->value);
        curr = curr->forward[0];
    }
    printf("\\n");   // Output: 3 6 7 9 12 19

    return 0;
}`,
    cpp: `#define MAX_LEVEL 3

struct Node {
    int value;
    Node* forward[MAX_LEVEL + 1];
    Node(int v) : value(v) {
        for (int i = 0; i <= MAX_LEVEL; i++) forward[i] = nullptr;
    }
};

int randomLevel() {
    int level = 0;
    while ((rand() / (double)RAND_MAX) < 0.5 && level < MAX_LEVEL)
        level++;
    return level;
}

void insert(Node* header, int& topLevel, int value) {
    Node* update[MAX_LEVEL + 1];
    Node* curr = header;
    for (int l = topLevel; l >= 0; l--) {
        while (curr->forward[l] != nullptr && curr->forward[l]->value < value)
            curr = curr->forward[l];
        update[l] = curr;
    }
    int newLevel = randomLevel();
    if (newLevel > topLevel) {
        for (int l = topLevel + 1; l <= newLevel; l++) update[l] = header;
        topLevel = newLevel;
    }
    Node* newNode = new Node(value);
    for (int l = 0; l <= newLevel; l++) {
        newNode->forward[l] = update[l]->forward[l];
        update[l]->forward[l] = newNode;
    }
}

int main() {
    srand(42);
    Node* header = new Node(-1);
    int topLevel = 0;

    for (int v : {3, 6, 9, 12, 19}) insert(header, topLevel, v);
    insert(header, topLevel, 7);

    for (Node* curr = header->forward[0]; curr != nullptr; curr = curr->forward[0])
        cout << curr->value << " ";
    cout << endl;   // Output: 3 6 7 9 12 19

    return 0;
}`,
    python: `import random

def random_level(max_level, p=0.5):
    level = 0
    while random.random() < p and level < max_level:
        level += 1
    return level

def insert(header, top_level, value, max_level):
    update = [None] * (max_level + 1)
    curr = header
    for level in range(top_level, -1, -1):
        while curr.forward[level] is not None and curr.forward[level].value < value:
            curr = curr.forward[level]
        update[level] = curr

    new_level = random_level(max_level)
    if new_level > top_level:
        for level in range(top_level + 1, new_level + 1):
            update[level] = header
        top_level = new_level

    new_node = Node(value, new_level)
    for level in range(new_level + 1):
        new_node.forward[level] = update[level].forward[level]
        update[level].forward[level] = new_node
    return top_level

if __name__ == "__main__":
    random.seed(42)
    MAX_LEVEL = 3
    header = Node(-1, MAX_LEVEL)
    top_level = 0
    for v in [3, 6, 9, 12, 19]:
        top_level = insert(header, top_level, v, MAX_LEVEL)
    top_level = insert(header, top_level, 7, MAX_LEVEL)

    values = []
    curr = header.forward[0]
    while curr is not None:
        values.append(curr.value)
        curr = curr.forward[0]
    print(values)   # Output: [3, 6, 7, 9, 12, 19]`,
    edgeCases: ["A new node can randomly be assigned level 0 (most common, ~50% of the time) all the way up to MAX_LEVEL (exponentially rare), there's no guarantee, only expectation."],
  },
  {
    title: "Deletion",
    purpose: "Same update-array search as insertion, then unlink the node from every level it actually appears on.",
    steps: [
      "Search while recording update[level] at every level, exactly as in insertion.",
      "If the level-0 successor matches the target, splice it out at every level where it's linked.",
      "If the deleted node was the only one at the topmost level(s), reduce the list's tracked top level.",
    ],
    c: `#include <stdio.h>
#include <stdlib.h>

#define MAX_LEVEL 3

typedef struct Node {
    int value;
    struct Node* forward[MAX_LEVEL + 1];
} Node;

Node* createNode(int value) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->value = value;
    for (int i = 0; i <= MAX_LEVEL; i++) n->forward[i] = NULL;
    return n;
}

void removeValue(Node* header, int* topLevel, int value) {
    Node* update[MAX_LEVEL + 1];
    Node* curr = header;
    for (int l = *topLevel; l >= 0; l--) {
        while (curr->forward[l] != NULL && curr->forward[l]->value < value)
            curr = curr->forward[l];
        update[l] = curr;
    }
    curr = curr->forward[0];
    if (curr == NULL || curr->value != value) return;   // not found

    for (int l = 0; l <= *topLevel; l++) {
        if (update[l]->forward[l] != curr) break;
        update[l]->forward[l] = curr->forward[l];
    }
    free(curr);
    while (*topLevel > 0 && header->forward[*topLevel] == NULL) (*topLevel)--;
}

int main() {
    Node* header = createNode(-1);
    int topLevel = 0;
    int values[] = {3, 6, 7, 9, 12};
    Node* prev = header;
    for (int i = 0; i < 5; i++) {
        Node* n = createNode(values[i]);
        prev->forward[0] = n;
        prev = n;
    }

    removeValue(header, &topLevel, 7);

    Node* curr = header->forward[0];
    while (curr != NULL) {
        printf("%d ", curr->value);
        curr = curr->forward[0];
    }
    printf("\\n");   // Output: 3 6 9 12

    return 0;
}`,
    cpp: `#define MAX_LEVEL 3

struct Node {
    int value;
    Node* forward[MAX_LEVEL + 1];
    Node(int v) : value(v) {
        for (int i = 0; i <= MAX_LEVEL; i++) forward[i] = nullptr;
    }
};

void removeValue(Node* header, int& topLevel, int value) {
    Node* update[MAX_LEVEL + 1];
    Node* curr = header;
    for (int l = topLevel; l >= 0; l--) {
        while (curr->forward[l] != nullptr && curr->forward[l]->value < value)
            curr = curr->forward[l];
        update[l] = curr;
    }
    curr = curr->forward[0];
    if (curr == nullptr || curr->value != value) return;   // not found

    for (int l = 0; l <= topLevel; l++) {
        if (update[l]->forward[l] != curr) break;
        update[l]->forward[l] = curr->forward[l];
    }
    delete curr;
    while (topLevel > 0 && header->forward[topLevel] == nullptr) topLevel--;
}

int main() {
    Node* header = new Node(-1);
    int topLevel = 0;
    Node* prev = header;
    for (int v : {3, 6, 7, 9, 12}) {
        Node* n = new Node(v);
        prev->forward[0] = n;
        prev = n;
    }

    removeValue(header, topLevel, 7);

    for (Node* curr = header->forward[0]; curr != nullptr; curr = curr->forward[0])
        cout << curr->value << " ";
    cout << endl;   // Output: 3 6 9 12

    return 0;
}`,
    python: `def remove_value(header, top_level, value, max_level):
    update = [None] * (max_level + 1)
    curr = header
    for level in range(top_level, -1, -1):
        while curr.forward[level] is not None and curr.forward[level].value < value:
            curr = curr.forward[level]
        update[level] = curr

    curr = curr.forward[0]
    if curr is None or curr.value != value:
        return top_level   # not found

    for level in range(top_level + 1):
        if update[level].forward[level] is not curr:
            break
        update[level].forward[level] = curr.forward[level]

    while top_level > 0 and header.forward[top_level] is None:
        top_level -= 1
    return top_level

class Node:
    def __init__(self, value, level):
        self.value = value
        self.forward = [None] * (level + 1)

if __name__ == "__main__":
    MAX_LEVEL = 3
    header = Node(-1, MAX_LEVEL)
    top_level = 0
    prev = header
    for v in [3, 6, 7, 9, 12]:
        n = Node(v, 0)
        prev.forward[0] = n
        prev = n

    top_level = remove_value(header, top_level, 7, MAX_LEVEL)

    values = []
    curr = header.forward[0]
    while curr is not None:
        values.append(curr.value)
        curr = curr.forward[0]
    print(values)   # Output: [3, 6, 9, 12]`,
    edgeCases: ["Deleting a value not present: the level-0 check simply fails and the function returns without modifying the structure."],
  },
];

export function SkipListBlog() {
  return (
    <BlogShell>
      <BlogHeader
        color="emerald"
        eyebrow="Skip List"
        title="A sorted linked list with express lanes stacked on top"
        intro="Skip lists were introduced by William Pugh (1989) as a simpler, randomized alternative to balanced binary search trees. Instead of rotations and rebalancing, a skip list keeps a sorted linked list honest at O(log n) search/insert/delete, on average, by layering progressively sparser 'express lane' lists above it."
      />
      <TOC items={toc} />

      <Section id="fundamentals">
        <SectionHeading icon={Box} color="emerald">
          Fundamentals
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          A plain sorted singly linked list has O(n) search, there's no way to skip ahead without checking every
          node in between. A <strong className="text-text">skip list</strong> fixes this by maintaining several
          linked lists stacked in levels: level 0 contains every element (the full sorted list), and each level
          above it contains a random subset of the level below, roughly half as many nodes, on average.
        </p>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The analogy is an <strong className="text-text">express train line</strong> above a local one: the
          express skips most stations, getting you close to your destination fast, then you step down to the
          local line for the last short stretch.
        </p>
        <InfoGrid
          items={[
            { title: "Node structure", body: "A node holds a value and an array of forward pointers, forward[0..level], one per level it participates in." },
            { title: "Randomized level assignment", body: "A new node's height is chosen by repeated coin flips (probability p, usually 1/2), with no explicit rebalancing ever required." },
            { title: "Probabilistic, not guaranteed", body: "Expected O(log n) performance comes from probability, not a strict invariant like a red-black tree's color rules." },
            { title: "Space", body: "Expected O(n) total pointers across all levels, since each level is geometrically smaller than the one below it." },
          ]}
        />
      </Section>

      <Section id="structure" bg color="emerald">
        <SectionHeading icon={Workflow} color="emerald">
          Structure: the Same Nodes, Multiple Levels
        </SectionHeading>
        <p className="mb-4 text-sm leading-relaxed text-text-muted text-justify">
          The classic textbook example: 7 sorted values, with node 7, 12, and 19 promoted to higher levels. Notice
          the same values reappear level after level, a higher level is a subsequence, never a different set of
          values.
        </p>
        <div className="flex justify-center rounded-lg border border-dashed border-border-soft bg-bg p-4">
          <SkipListDiagram color="emerald" />
        </div>
        <NoteBox color="emerald" title="Why expected O(log n), but worst case O(n)">
          <p>
            If the coin flips happened to promote NO node to a higher level, the skip list degenerates into a
            single-level sorted linked list, O(n) search, that's the (exponentially unlikely) worst case. With
            random levels, the expected height is O(log n), and each level is expected to roughly halve the search
            distance, giving expected O(log n) total, the same shape of guarantee as a well-balanced tree, achieved
            through randomization instead of strict structural invariants.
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
            { op: "Search", complexity: "O(log n) expected, O(n) worst case", note: "Worst case only if randomization happens to produce no higher levels." },
            { op: "Insertion", complexity: "O(log n) expected, O(n) worst case", note: "Dominated by the search for the insertion point." },
            { op: "Deletion", complexity: "O(log n) expected, O(n) worst case", note: "Same search cost, plus O(1) unlinking per level." },
            { op: "Space", complexity: "O(n) expected", note: "Geometric level distribution keeps total pointers linear in n." },
          ]}
        />
      </Section>

      <Section id="applications">
        <SectionHeading icon={Puzzle} color="emerald">
          Applications
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Redis sorted sets", body: "Redis's ZSET is implemented using a skip list for ordered, O(log n) range queries." },
            { title: "LevelDB / RocksDB memtables", body: "In-memory sorted structures in several storage engines use skip lists for their simplicity and good concurrent-access properties." },
            { title: "Concurrent data structures", body: "Skip lists are comparatively easy to make lock-free/concurrent, unlike rotation-based balanced trees." },
          ]}
        />
      </Section>

      <Section id="comparison" bg color="emerald">
        <SectionHeading icon={Scale} color="emerald">
          Skip List vs Balanced BSTs (AVL / Red-Black)
        </SectionHeading>
        <ComparisonTable
          columns={["Aspect", "Skip List", "AVL / Red-Black Tree"]}
          rows={[
            ["Average complexity", "O(log n)", "O(log n)"],
            ["Worst case", "O(n), probabilistically very unlikely", "O(log n), structurally guaranteed"],
            ["Rebalancing logic", "None, randomization handles balance", "Rotations and recoloring on every insert/delete"],
            ["Implementation difficulty", "Simpler to get right", "Notoriously fiddly edge cases"],
            ["Concurrency friendliness", "Easier to parallelize", "Harder, rotations touch multiple nodes"],
          ]}
        />
      </Section>

      <Section id="mistakes">
        <SectionHeading icon={AlertTriangle} color="emerald">
          Common Mistakes
        </SectionHeading>
        <InfoGrid
          items={[
            { title: "Forgetting to update ALL levels", body: "An insert/delete that only touches level 0 silently breaks the express lanes above it." },
            { title: "Not capping MAX_LEVEL", body: "An unbounded random level generator can (rarely) allocate excessive pointer arrays, always cap it (e.g. log2(n) based)." },
            { title: "Assuming worst case never happens", body: "Being probabilistic means a pathological run of coin flips, however unlikely, is still technically possible." },
          ]}
        />
      </Section>

      <div id="quiz">
        <QuizSection quiz={skipListQuiz} />
      </div>
    </BlogShell>
  );
}
