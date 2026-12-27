import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, LLNode } from "@/features/visualizer/lib/content-types";
import { LLTraceBuilder } from "@/features/visualizer/lib/ll-trace-builder";

export type LLKind = "singly" | "doubly" | "circular";

export const KIND_LABEL: Record<LLKind, string> = {
  singly: "Singly",
  doubly: "Doubly",
  circular: "Circular",
};

function pick(lang: Language, opts: { c: string; cpp: string; java: string; python: string }): string {
  return opts[lang];
}

function node(addr: number, value: number | string, next: number | "NULL", prev?: number | "NULL"): LLNode {
  return prev === undefined ? { addr, value, next } : { addr, value, next, prev };
}

/** Builds the opening include/struct/helper lines shared by every operation, for a given language+kind. */
function emitPrelude(b: LLTraceBuilder, lang: Language, kind: LLKind) {
  const doubly = kind === "doubly";

  if (lang === "c") {
    b.line("#include <stdio.h>", "Include stdio.h", "Brings in printf for console output.", {});
    b.line("#include <stdlib.h>", "Include stdlib.h", "Brings in malloc/free for dynamic memory allocation.", {});
    b.line("typedef struct Node {", "Declare the Node structure", "Every node will be an instance of this structure.", {});
    b.line("    int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("    struct Node* next;", "Node field: next", "A pointer to the next node in the chain (or NULL).", {});
    if (doubly) b.line("    struct Node* prev;", "Node field: prev", "A pointer back to the previous node (or NULL).", {});
    b.line("} Node;", "End of struct Node", "The structure definition is complete.", {});
    b.line("Node* createNode(int val) {", "Define createNode()", "A small helper that allocates and initializes one node.", {});
    b.line("    Node* n = (Node*)malloc(sizeof(Node));", "Allocate memory", "Reserves enough heap memory to hold one Node.", {});
    b.line("    n->data = val;", "Set data", "Stores the given value in the new node.", {});
    b.line("    n->next = NULL;", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
    if (doubly) b.line("    n->prev = NULL;", "Initialize prev", "Nor does it have a predecessor yet.", {});
    b.line("    return n;", "Return the new node", "Hands back a pointer to the freshly built node.", {});
    b.line("}", "End of createNode()", "The helper function is complete.", {});
    b.line("int main() {", "Enter main()", "Execution begins here.", {});
    return;
  }

  if (lang === "cpp") {
    b.line("#include <iostream>", "Include iostream", "Brings in cout for console output.", {});
    b.line("using namespace std;", "Using namespace std", "Lets us write cout instead of std::cout.", {});
    b.line("struct Node {", "Declare struct Node", "Every node will be an instance of this structure.", {});
    b.line("    int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("    Node* next;", "Node field: next", "A pointer to the next node in the chain (or nullptr).", {});
    if (doubly) b.line("    Node* prev;", "Node field: prev", "A pointer back to the previous node (or nullptr).", {});
    b.line(`    Node(int v) : data(v), next(nullptr)${doubly ? ", prev(nullptr)" : ""} {}`, "Constructor", "Initializes a new node's fields in one step.", {});
    b.line("};", "End of struct Node", "The structure definition is complete.", {});
    b.line("int main() {", "Enter main()", "Execution begins here.", {});
    return;
  }

  if (lang === "java") {
    b.line("public class Main {", "Declare class Main", "Every Java program needs a top-level class.", {});
    b.line("    static class Node {", "Declare static class Node", "Every node will be an instance of this nested class.", {});
    b.line("        int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("        Node next;", "Node field: next", "A reference to the next node in the chain (or null).", {});
    if (doubly) b.line("        Node prev;", "Node field: prev", "A reference back to the previous node (or null).", {});
    b.line("        Node(int v) { data = v; }", "Constructor", "Initializes a new node's data field.", {});
    b.line("    }", "End of class Node", "The nested class definition is complete.", {});
    b.line("    public static void main(String[] args) {", "Enter main()", "Execution begins here.", {});
    return;
  }

  // python
  b.line("class Node:", "Declare class Node", "Every node will be an instance of this class.", {});
  b.line("    def __init__(self, data):", "Define the constructor", "Runs automatically whenever a new Node is created.", {});
  b.line("        self.data = data", "Set data", "Stores the given value on the new node.", {});
  b.line("        self.next = None", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
  if (doubly) b.line("        self.prev = None", "Initialize prev", "Nor does it have a predecessor yet.", {});
  b.line("def main():", "Define main()", "Execution begins when main() is called.", {});
}

/** Builds the initial 3-node list [10, 20, 30], wiring next (and prev, and the circular wrap) as it goes. */
function emitBuildInitialList(b: LLTraceBuilder, lang: Language, kind: LLKind): { addrs: number[] } {
  const doubly = kind === "doubly";
  const circular = kind === "circular";
  const values = [10, 20, 30];
  const addrs = values.map(() => b.nextAddr());
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";

  const mk = (i: number) =>
    pick(lang, {
      c: `createNode(${values[i]})`,
      cpp: `new Node(${values[i]})`,
      java: `new Node(${values[i]})`,
      python: `Node(${values[i]})`,
    });

  // node 0 (head)
  b.nodes.push(node(addrs[0], values[0], circular ? addrs[0] : "NULL", doubly ? (circular ? addrs[0] : "NULL") : undefined));
  b.headAddr = addrs[0];
  b.line(
    pick(lang, {
      c: `${indent}Node* head = ${mk(0)};`,
      cpp: `${indent}Node* head = ${mk(0)};`,
      java: `${indent}Node head = ${mk(0)};`,
      python: `${indent}head = ${mk(0)}`,
    }),
    "Create the head node",
    `A single node holding ${values[0]} is allocated at address ${addrs[0]}; head now points to it.`,
    { active: [addrs[0]] }
  );

  for (let i = 1; i < values.length; i++) {
    b.nodes[i - 1].next = addrs[i];
    b.nodes.push(node(addrs[i], values[i], "NULL", doubly ? addrs[i - 1] : undefined));
    const prevChain = ".next".repeat(i - 1);
    const accessor = `head${".next".repeat(i - 1)}`;
    b.line(
      pick(lang, {
        c: `${indent}head${prevChain}->next = ${mk(i)};`.replace(/\.next/g, "->next"),
        cpp: `${indent}head${prevChain}->next = ${mk(i)};`.replace(/\.next/g, "->next"),
        java: `${indent}head${prevChain}.next = ${mk(i)};`,
        python: `${indent}${accessor}.next = ${mk(i)}`,
      }),
      `Link node ${values[i - 1]} -> ${values[i]}`,
      `Node ${values[i]} (address ${addrs[i]}) is appended after node ${values[i - 1]}.`,
      { active: [addrs[i - 1], addrs[i]] }
    );
    if (doubly) {
      b.line(
        pick(lang, {
          c: `${indent}head${prevChain}->next->prev = head${prevChain};`.replace(/\.next/g, "->next"),
          cpp: `${indent}head${prevChain}->next->prev = head${prevChain};`.replace(/\.next/g, "->next"),
          java: `${indent}head${prevChain}.next.prev = head${prevChain};`,
          python: `${indent}${accessor}.next.prev = ${accessor}`,
        }),
        `Link node ${values[i]} back to ${values[i - 1]}`,
        `Node ${values[i]}'s prev pointer is set back to node ${values[i - 1]}, completing the two-way link.`,
        { active: [addrs[i - 1], addrs[i]] }
      );
    }
  }

  if (circular) {
    const lastChain = ".next".repeat(values.length - 1);
    const lastAccessor = `head${lastChain}`;
    b.nodes[values.length - 1].next = addrs[0];
    b.line(
      pick(lang, {
        c: `${indent}head${lastChain}->next = head;`.replace(/\.next/g, "->next"),
        cpp: `${indent}head${lastChain}->next = head;`.replace(/\.next/g, "->next"),
        java: `${indent}head${lastChain}.next = head;`,
        python: `${indent}${lastAccessor}.next = head`,
      }),
      "Close the loop",
      `The last node (${values[values.length - 1]}) now points back to head, making the list circular.`,
      { active: [addrs[values.length - 1], addrs[0]] }
    );
  }

  return { addrs };
}

/** Builds the trailing traversal + print + closing-brace lines shared by every operation. */
function emitTraversalAndEnd(b: LLTraceBuilder, lang: Language, kind: LLKind, output: string) {
  const circular = kind === "circular";
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";

  b.clearPointer("curr");
  b.clearPointer("pred");
  b.clearPointer("new");
  if (b.headAddr !== null) b.setPointer("curr", b.headAddr);

  b.line(
    pick(lang, { c: `${indent}Node* curr = head;`, cpp: `${indent}Node* curr = head;`, java: `${indent}Node curr = head;`, python: `${indent}curr = head` }),
    "Prepare to traverse",
    "curr starts at head, ready to walk the final list from the front.",
    {}
  );

  if (lang === "python") {
    b.line(`${indent}result = []`, "Prepare the output buffer", "Collects each node's value as it's visited.", {});
    b.line(`${indent}while True:`, "Loop until the list is exhausted", circular ? "Keep going until traversal returns to head." : "Keep going until curr becomes None.", {});
    b.line(`${indent}    result.append(curr.data)`, "Record this node's value", "", { active: [b.headAddr!] });
    b.line(`${indent}    curr = curr.next`, "Advance curr", "Move to the next node in the chain.", {});
    b.line(`${indent}    if curr is None${circular ? " or curr is head" : ""}:`, "Check the stop condition", circular ? "Stop once we've looped back to head." : "Stop once curr runs off the end.", {});
    b.line(`${indent}        break`, "Stop the loop", "Every node has now been visited.", { done: b.nodes.map((n) => n.addr) });
    b.line(`${indent}print(*result)`, "Print the list", output, { done: b.nodes.map((n) => n.addr), output });
    return;
  }

  const cond = circular ? "curr != NULL && curr != head" : "curr != NULL";
  const condCpp = circular ? "curr != nullptr && curr != head" : "curr != nullptr";
  const condJava = circular ? "curr != null && curr != head" : "curr != null";

  b.line(
    pick(lang, { c: `${indent}do {`, cpp: `${indent}do {`, java: `${indent}do {`, python: "" }),
    "Start a do-while loop",
    "A do-while guarantees at least one visit, needed since curr already equals head.",
    {}
  );
  b.line(
    pick(lang, {
      c: `${indent}    printf("%d ", curr->data);`,
      cpp: `${indent}    cout << curr->data << " ";`,
      java: `${indent}    System.out.print(curr.data + " ");`,
      python: "",
    }),
    "Print this node's value",
    "The current node's data is written to the output.",
    { active: [b.headAddr!] }
  );
  b.line(
    pick(lang, { c: `${indent}    curr = curr->next;`, cpp: `${indent}    curr = curr->next;`, java: `${indent}    curr = curr.next;`, python: "" }),
    "Advance curr",
    "curr moves to the next node in the chain.",
    {}
  );
  b.line(
    pick(lang, {
      c: `${indent}} while (${cond});`,
      cpp: `${indent}} while (${condCpp});`,
      java: `${indent}} while (${condJava});`,
      python: "",
    }),
    "Check the stop condition",
    circular ? "Loop again unless curr is NULL or has returned to head." : "Loop again unless curr has become NULL.",
    { done: b.nodes.map((n) => n.addr) }
  );
  b.line(
    pick(lang, { c: `${indent}printf("\\n");`, cpp: `${indent}cout << endl;`, java: "", python: "" }),
    "Print the list",
    output,
    { done: b.nodes.map((n) => n.addr), output }
  );
  if (lang === "c" || lang === "cpp") {
    b.line(`${indent}return 0;`, "Return 0", "Signals that the program finished successfully.", { done: b.nodes.map((n) => n.addr), output });
  }
  b.line("}", "End of main()", "There's no more code left to run.", { done: b.nodes.map((n) => n.addr), output });
  if (lang === "java") {
    b.line("}", "End of class Main", "The whole file ends here.", { done: b.nodes.map((n) => n.addr), output });
  }
}

/* ================================================================
   INSERT AT POSITION
   ================================================================ */

function runInsert(lang: Language, kind: LLKind): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder(kind === "doubly" ? "doubly" : "singly");
  const circular = kind === "circular";
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";
  const doubly = kind === "doubly";

  emitPrelude(b, lang, kind);
  emitBuildInitialList(b, lang, kind);

  const newVal = circular ? 40 : 25;
  const pos = circular ? 3 : 2; // position to insert before (circular: append at the end)
  const predIndex = pos - 1;

  const newAddr = b.nextAddr();
  b.freeNode = node(newAddr, newVal, "NULL", doubly ? "NULL" : undefined);
  b.line(
    pick(lang, {
      c: `${indent}Node* newNode = createNode(${newVal});`,
      cpp: `${indent}Node* newNode = new Node(${newVal});`,
      java: `${indent}Node newNode = new Node(${newVal});`,
      python: `${indent}new_node = Node(${newVal})`,
    }),
    "Create the new node",
    `A fresh node holding ${newVal} is allocated at address ${newAddr}, but it isn't linked into the list yet, it exists on its own.`,
    { active: [newAddr] }
  );

  b.setPointer("pred", b.headAddr!);
  b.line(
    pick(lang, { c: `${indent}Node* pred = head;`, cpp: `${indent}Node* pred = head;`, java: `${indent}Node pred = head;`, python: `${indent}pred = head` }),
    "Start pred at head",
    "pred will walk forward until it reaches the node just before the insertion point.",
    { active: [b.headAddr!] }
  );

  for (let i = 0; i < predIndex; i++) {
    b.setPointer("pred", b.nodes[i + 1].addr);
    b.line(
      pick(lang, {
        c: `${indent}pred = pred->next;`,
        cpp: `${indent}pred = pred->next;`,
        java: `${indent}pred = pred.next;`,
        python: `${indent}pred = pred.next`,
      }),
      "Advance pred",
      `pred moves to node ${b.nodes[i + 1].value} (address ${b.nodes[i + 1].addr}).`,
      { active: [b.nodes[i + 1].addr] }
    );
  }

  const predAddr = b.nodes[predIndex].addr;
  const predNext = b.nodes[predIndex].next;

  b.line(
    pick(lang, {
      c: `${indent}newNode->next = pred->next;`,
      cpp: `${indent}newNode->next = pred->next;`,
      java: `${indent}newNode.next = pred.next;`,
      python: `${indent}new_node.next = pred.next`,
    }),
    "newNode->next = pred->next",
    `The new node first copies pred's current next pointer (${predNext === "NULL" ? "NULL" : `@${predNext}`}), so nothing after it is lost.`,
    { active: [predAddr, newAddr] }
  );
  if (b.freeNode) b.freeNode.next = predNext;

  // splice the new node into the main chain now
  b.nodes.splice(pos, 0, { ...b.freeNode! });
  b.freeNode = null;
  b.nodes[predIndex].next = newAddr;

  b.line(
    pick(lang, {
      c: `${indent}pred->next = newNode;`,
      cpp: `${indent}pred->next = newNode;`,
      java: `${indent}pred.next = newNode;`,
      python: `${indent}pred.next = new_node`,
    }),
    "pred->next = newNode",
    `pred now points at the new node, it is officially part of the list, sitting between ${b.nodes[predIndex].value} and ${predNext === "NULL" ? "the end" : b.nodes[pos + 1]?.value}.`,
    { active: [predAddr, newAddr] }
  );

  if (doubly) {
    if (predNext !== "NULL") {
      const succIndex = pos + 1;
      b.nodes[succIndex].prev = newAddr;
      b.line(
        pick(lang, {
          c: `${indent}if (newNode->next != NULL) newNode->next->prev = newNode;`,
          cpp: `${indent}if (newNode->next != nullptr) newNode->next->prev = newNode;`,
          java: `${indent}if (newNode.next != null) newNode.next.prev = newNode;`,
          python: `${indent}if new_node.next is not None:\n${indent}    new_node.next.prev = new_node`,
        }),
        "Fix the successor's prev",
        `Node ${b.nodes[succIndex].value}'s prev pointer is updated to point back at the new node.`,
        { active: [newAddr, b.nodes[succIndex].addr] }
      );
    }
    b.nodes[pos].prev = predAddr;
    b.line(
      pick(lang, {
        c: `${indent}newNode->prev = pred;`,
        cpp: `${indent}newNode->prev = pred;`,
        java: `${indent}newNode.prev = pred;`,
        python: `${indent}new_node.prev = pred`,
      }),
      "newNode->prev = pred",
      "The new node's own prev pointer is set, completing the two-way link.",
      { active: [newAddr, predAddr] }
    );
  }

  if (circular) {
    b.nodes[pos].next = b.headAddr!;
    b.line(
      pick(lang, {
        c: `${indent}newNode->next = head;`,
        cpp: `${indent}newNode->next = head;`,
        java: `${indent}newNode.next = head;`,
        python: `${indent}new_node.next = head`,
      }),
      "Re-close the loop",
      "Since the new node is the new tail, its next pointer wraps back to head.",
      { active: [newAddr, b.headAddr!] }
    );
  }

  b.clearPointer("pred");
  const finalValues = b.nodes.map((n) => n.value);
  emitTraversalAndEnd(b, lang, kind, finalValues.join(" "));

  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   DELETE AT POSITION
   ================================================================ */

function runDelete(lang: Language, kind: LLKind): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder(kind === "doubly" ? "doubly" : "singly");
  const circular = kind === "circular";
  const doubly = kind === "doubly";
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";

  emitPrelude(b, lang, kind);
  emitBuildInitialList(b, lang, kind);

  const pos = circular ? 2 : 1; // circular demo deletes the tail
  const predIndex = pos - 1;

  b.setPointer("pred", b.headAddr!);
  b.line(
    pick(lang, { c: `${indent}Node* pred = head;`, cpp: `${indent}Node* pred = head;`, java: `${indent}Node pred = head;`, python: `${indent}pred = head` }),
    "Start pred at head",
    "pred will walk forward until it reaches the node just before the one being deleted.",
    { active: [b.headAddr!, b.nodes[pos].addr] }
  );

  for (let i = 0; i < predIndex; i++) {
    b.setPointer("pred", b.nodes[i + 1].addr);
    b.line(
      pick(lang, { c: `${indent}pred = pred->next;`, cpp: `${indent}pred = pred->next;`, java: `${indent}pred = pred.next;`, python: `${indent}pred = pred.next` }),
      "Advance pred",
      `pred moves to node ${b.nodes[i + 1].value} (address ${b.nodes[i + 1].addr}).`,
      { active: [b.nodes[i + 1].addr, b.nodes[pos].addr] }
    );
  }

  const targetAddr = b.nodes[pos].addr;
  const targetVal = b.nodes[pos].value;
  b.setPointer("target", targetAddr);
  b.line(
    pick(lang, {
      c: `${indent}Node* target = pred->next;`,
      cpp: `${indent}Node* target = pred->next;`,
      java: `${indent}Node target = pred.next;`,
      python: `${indent}target = pred.next`,
    }),
    "target = pred->next",
    `target now refers to node ${targetVal} (address ${targetAddr}), the one about to be removed.`,
    { active: [targetAddr] }
  );

  const predAddr = b.nodes[predIndex].addr;
  const succAddr = b.nodes[pos].next;

  b.nodes[predIndex].next = succAddr;
  if (circular && succAddr === "NULL") b.nodes[predIndex].next = b.headAddr!;
  b.line(
    pick(lang, { c: `${indent}pred->next = target->next;`, cpp: `${indent}pred->next = target->next;`, java: `${indent}pred.next = target.next;`, python: `${indent}pred.next = target.next` }),
    "pred->next = target->next",
    `The predecessor now skips directly over node ${targetVal}, pointing at ${succAddr === "NULL" ? "NULL" : `@${succAddr}`}${circular && succAddr === "NULL" ? " (which wraps back to head, since this was the tail)" : ""}.`,
    { active: [predAddr, targetAddr] }
  );

  if (doubly && succAddr !== "NULL") {
    const succIndex = pos + 1;
    b.nodes[succIndex].prev = predAddr;
    b.line(
      pick(lang, {
        c: `${indent}if (target->next != NULL) target->next->prev = pred;`,
        cpp: `${indent}if (target->next != nullptr) target->next->prev = pred;`,
        java: `${indent}if (target.next != null) target.next.prev = pred;`,
        python: `${indent}if target.next is not None:\n${indent}    target.next.prev = pred`,
      }),
      "Fix the successor's prev",
      `Node ${b.nodes[succIndex].value}'s prev pointer now points back at pred, skipping over the deleted node.`,
      { active: [predAddr, b.nodes[succIndex].addr] }
    );
  }

  b.nodes.splice(pos, 1);
  b.clearPointer("pred");
  b.clearPointer("target");
  b.line(
    pick(lang, { c: `${indent}free(target);`, cpp: `${indent}delete target;`, java: `${indent}// target is left for garbage collection`, python: `${indent}del target` }),
    "Free the deleted node",
    `Node ${targetVal}'s memory is released, it is no longer part of the list.`,
    { done: b.nodes.map((n) => n.addr) }
  );

  const finalValues = b.nodes.map((n) => n.value);
  emitTraversalAndEnd(b, lang, kind, finalValues.join(" "));

  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   SEARCH BY VALUE
   ================================================================ */

function runSearch(lang: Language, kind: LLKind): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder(kind === "doubly" ? "doubly" : "singly");
  const circular = kind === "circular";
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";

  emitPrelude(b, lang, kind);
  emitBuildInitialList(b, lang, kind);

  const target = 30;

  b.line(
    pick(lang, { c: `${indent}int target = ${target};`, cpp: `${indent}int target = ${target};`, java: `${indent}int target = ${target};`, python: `${indent}target = ${target}` }),
    "Declare the target",
    `We're searching for the value ${target}.`,
    {}
  );
  b.setPointer("curr", b.headAddr!);
  b.line(
    pick(lang, { c: `${indent}Node* curr = head;`, cpp: `${indent}Node* curr = head;`, java: `${indent}Node curr = head;`, python: `${indent}curr = head` }),
    "Start curr at head",
    "curr will walk the list, comparing each node's value against the target.",
    { active: [b.headAddr!] }
  );

  if (lang === "python") {
    b.line(`${indent}index = 0`, "Declare index", "Tracks the position of the node curr is currently on.", {});
    b.line(`${indent}while True:`, "Loop until found or exhausted", "", {});
    for (let i = 0; i < b.nodes.length; i++) {
      const found = b.nodes[i].value === target;
      b.setPointer("curr", b.nodes[i].addr);
      b.line(`${indent}    if curr.data == target:`, "Check curr->data == target", `curr is at index ${i} (value ${b.nodes[i].value}): ${found ? "match!" : "not a match"}.`, {
        active: [b.nodes[i].addr],
        done: b.nodes.slice(0, i).map((n) => n.addr),
      });
      if (found) {
        b.line(`${indent}        print("found at index", index)`, "Print the result", `Value ${target} found at index ${i}.`, {
          active: [b.nodes[i].addr],
          done: b.nodes.slice(0, i).map((n) => n.addr),
          output: `found at index ${i}`,
        });
        b.line(`${indent}        return`, "Return", "The search is complete.", { done: b.nodes.map((n) => n.addr), output: `found at index ${i}` });
        break;
      }
      b.line(`${indent}    curr = curr.next`, "Advance curr", "Move to the next node.", { active: [b.nodes[i].addr] });
      b.line(`${indent}    index += 1`, "index += 1", "", { active: [b.nodes[i].addr] });
      b.line(
        `${indent}    if curr is None${circular ? " or curr is head" : ""}:`,
        "Check the stop condition",
        i === b.nodes.length - 1 ? "The list is exhausted." : "Not yet, keep going.",
        {}
      );
      if (i === b.nodes.length - 1) b.line(`${indent}        break`, "Stop the loop", "Every node has been checked.", {});
    }
    return { code: b.code(), stages: b.stages };
  }

  const cond = circular ? "curr != NULL && curr != head" : "curr != NULL";
  const condCpp = circular ? "curr != nullptr && curr != head" : "curr != nullptr";
  const condJava = circular ? "curr != null && curr != head" : "curr != null";
  b.line(`${indent}int index = 0;`, "Declare index", "Tracks the position of the node curr is currently on.", {});
  b.line(pick(lang, { c: `${indent}do {`, cpp: `${indent}do {`, java: `${indent}do {`, python: "" }), "Start the search loop", "", {});

  for (let i = 0; i < b.nodes.length; i++) {
    const found = b.nodes[i].value === target;
    b.setPointer("curr", b.nodes[i].addr);
    b.line(`${indent}    if (curr->data == target) {`, "Check curr->data == target", `curr is at index ${i} (value ${b.nodes[i].value}): ${found ? "match!" : "not a match"}.`, {
      active: [b.nodes[i].addr],
      done: b.nodes.slice(0, i).map((n) => n.addr),
    });
    if (found) {
      b.line(
        pick(lang, {
          c: `${indent}        printf("found at index %d\\n", index);`,
          cpp: `${indent}        cout << "found at index " << index << endl;`,
          java: `${indent}        System.out.println("found at index " + index);`,
          python: "",
        }),
        "Print the result",
        `Value ${target} found at index ${i}.`,
        { active: [b.nodes[i].addr], done: b.nodes.slice(0, i).map((n) => n.addr), output: `found at index ${i}` }
      );
      b.line(
        pick(lang, { c: `${indent}        return 0;`, cpp: `${indent}        return 0;`, java: `${indent}        return;`, python: "" }),
        "Return",
        "The search is complete.",
        { done: b.nodes.map((n) => n.addr), output: `found at index ${i}` }
      );
      b.line(`${indent}    }`, "End of if", "", { done: b.nodes.map((n) => n.addr), output: `found at index ${i}` });
      break;
    }
    b.line(`${indent}    }`, "End of if (no match)", "", { active: [b.nodes[i].addr] });
    b.line(`${indent}    curr = curr->next;`, "Advance curr", "Move to the next node.", { active: [b.nodes[i].addr] });
    b.line(`${indent}    index++;`, "index++", "", { active: [b.nodes[i].addr] });
  }

  b.line(`${indent}} while (${cond});`, "Check the stop condition", "", {});
  b.line(pick(lang, { c: `${indent}printf("not found\\n");`, cpp: `${indent}cout << "not found" << endl;`, java: `${indent}System.out.println("not found");`, python: "" }), "Print 'not found'", "(unreachable here, the target was found above)", {});
  if (lang === "c" || lang === "cpp") b.line(`${indent}return 0;`, "Return 0", "", {});
  b.line("}", "End of main()", "", {});
  if (lang === "java") b.line("}", "End of class Main", "", {});

  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   UPDATE AT POSITION
   ================================================================ */

function runUpdate(lang: Language, kind: LLKind): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder(kind === "doubly" ? "doubly" : "singly");
  const circular = kind === "circular";
  const indent = lang === "java" ? "        " : lang === "python" ? "    " : "    ";

  emitPrelude(b, lang, kind);
  emitBuildInitialList(b, lang, kind);

  const pos = 1;
  const newVal = 99;

  b.setPointer("curr", b.headAddr!);
  b.line(
    pick(lang, { c: `${indent}Node* curr = head;`, cpp: `${indent}Node* curr = head;`, java: `${indent}Node curr = head;`, python: `${indent}curr = head` }),
    "Start curr at head",
    "curr will walk forward to the node whose value we want to overwrite.",
    { active: [b.headAddr!] }
  );

  for (let i = 0; i < pos; i++) {
    b.setPointer("curr", b.nodes[i + 1].addr);
    b.line(
      pick(lang, { c: `${indent}curr = curr->next;`, cpp: `${indent}curr = curr->next;`, java: `${indent}curr = curr.next;`, python: `${indent}curr = curr.next` }),
      "Advance curr",
      `curr moves to node ${b.nodes[i + 1].value} (address ${b.nodes[i + 1].addr}).`,
      { active: [b.nodes[i + 1].addr] }
    );
  }

  const addr = b.nodes[pos].addr;
  b.nodes[pos].value = newVal;
  b.line(
    pick(lang, { c: `${indent}curr->data = ${newVal};`, cpp: `${indent}curr->data = ${newVal};`, java: `${indent}curr.data = ${newVal};`, python: `${indent}curr.data = ${newVal}` }),
    `curr->data = ${newVal}`,
    "The node's data field is overwritten in place, no pointers change, just the stored value.",
    { active: [addr] }
  );
  b.clearPointer("curr");

  const finalValues = b.nodes.map((n) => n.value);
  emitTraversalAndEnd(b, lang, kind, finalValues.join(" "));

  return { code: b.code(), stages: b.stages };
}

function memoize(fn: (lang: Language, kind: LLKind) => { code: string; stages: PipelineStage[] }) {
  const cache = new Map<string, { code: string; stages: PipelineStage[] }>();
  return (lang: Language, kind: LLKind) => {
    const key = `${lang}:${kind}`;
    let hit = cache.get(key);
    if (!hit) {
      hit = fn(lang, kind);
      cache.set(key, hit);
    }
    return hit;
  };
}

const memoInsert = memoize(runInsert);
const memoDelete = memoize(runDelete);
const memoSearch = memoize(runSearch);
const memoUpdate = memoize(runUpdate);

export function buildInsertTrace(lang: Language, kind: LLKind): PipelineStage[] {
  return memoInsert(lang, kind).stages;
}
export function insertCode(lang: Language, kind: LLKind): string {
  return memoInsert(lang, kind).code;
}

export function buildDeleteTrace(lang: Language, kind: LLKind): PipelineStage[] {
  return memoDelete(lang, kind).stages;
}
export function deleteCode(lang: Language, kind: LLKind): string {
  return memoDelete(lang, kind).code;
}

export function buildSearchTrace(lang: Language, kind: LLKind): PipelineStage[] {
  return memoSearch(lang, kind).stages;
}
export function searchCode(lang: Language, kind: LLKind): string {
  return memoSearch(lang, kind).code;
}

export function buildUpdateTrace(lang: Language, kind: LLKind): PipelineStage[] {
  return memoUpdate(lang, kind).stages;
}
export function updateCode(lang: Language, kind: LLKind): string {
  return memoUpdate(lang, kind).code;
}
