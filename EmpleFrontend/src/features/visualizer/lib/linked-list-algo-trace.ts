import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, LLNode } from "@/features/visualizer/lib/content-types";
import { LLTraceBuilder } from "@/features/visualizer/lib/ll-trace-builder";

function pick(lang: Language, opts: { c: string; cpp: string; java: string; python: string }): string {
  return opts[lang];
}

function node(addr: number, value: number | string, next: number | "NULL"): LLNode {
  return { addr, value, next };
}

const IND = (lang: Language) => (lang === "java" ? "        " : lang === "python" ? "    " : "    ");

/** Emits a singly-linked Node struct/class + createNode helper (no prev field). */
function emitPrelude(b: LLTraceBuilder, lang: Language) {
  if (lang === "c") {
    b.line("#include <stdio.h>", "Include stdio.h", "Brings in printf for console output.", {});
    b.line("#include <stdlib.h>", "Include stdlib.h", "Brings in malloc for dynamic memory allocation.", {});
    b.line("typedef struct Node {", "Declare the Node structure", "Every node will be an instance of this structure.", {});
    b.line("    int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("    struct Node* next;", "Node field: next", "A pointer to the next node (or NULL).", {});
    b.line("} Node;", "End of struct Node", "", {});
    b.line("Node* createNode(int val) {", "Define createNode()", "A small helper that allocates and initializes one node.", {});
    b.line("    Node* n = (Node*)malloc(sizeof(Node));", "Allocate memory", "Reserves heap memory for one Node.", {});
    b.line("    n->data = val;", "Set data", "Stores the given value.", {});
    b.line("    n->next = NULL;", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
    b.line("    return n;", "Return the new node", "", {});
    b.line("}", "End of createNode()", "", {});
    b.line("int main() {", "Enter main()", "Execution begins here.", {});
    return;
  }
  if (lang === "cpp") {
    b.line("#include <iostream>", "Include iostream", "Brings in cout for console output.", {});
    b.line("using namespace std;", "Using namespace std", "", {});
    b.line("struct Node {", "Declare struct Node", "", {});
    b.line("    int data;", "Node field: data", "", {});
    b.line("    Node* next;", "Node field: next", "A pointer to the next node (or nullptr).", {});
    b.line("    Node(int v) : data(v), next(nullptr) {}", "Constructor", "", {});
    b.line("};", "End of struct Node", "", {});
    b.line("int main() {", "Enter main()", "Execution begins here.", {});
    return;
  }
  if (lang === "java") {
    b.line("public class Main {", "Declare class Main", "", {});
    b.line("    static class Node {", "Declare static class Node", "", {});
    b.line("        int data;", "Node field: data", "", {});
    b.line("        Node next;", "Node field: next", "A reference to the next node (or null).", {});
    b.line("        Node(int v) { data = v; }", "Constructor", "", {});
    b.line("    }", "End of class Node", "", {});
    b.line("    public static void main(String[] args) {", "Enter main()", "Execution begins here.", {});
    return;
  }
  b.line("class Node:", "Declare class Node", "", {});
  b.line("    def __init__(self, data):", "Define the constructor", "", {});
  b.line("        self.data = data", "Set data", "", {});
  b.line("        self.next = None", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
  b.line("def main():", "Define main()", "Execution begins when main() is called.", {});
}

function mk(lang: Language, val: number | string): string {
  return pick(lang, { c: `createNode(${val})`, cpp: `new Node(${val})`, java: `new Node(${val})`, python: `Node(${val})` });
}

/** Builds a chain of nodes, one line per node, returning their addresses in order. */
function emitBuildList(b: LLTraceBuilder, lang: Language, values: (number | string)[], varName = "head"): number[] {
  const ind = IND(lang);
  const addrs = values.map(() => b.nextAddr());
  b.nodes.push(node(addrs[0], values[0], "NULL"));
  if (varName === "head") b.headAddr = addrs[0];
  b.line(
    pick(lang, {
      c: `${ind}Node* ${varName} = ${mk(lang, values[0])};`,
      cpp: `${ind}Node* ${varName} = ${mk(lang, values[0])};`,
      java: `${ind}Node ${varName} = ${mk(lang, values[0])};`,
      python: `${ind}${varName} = ${mk(lang, values[0])}`,
    }),
    `Create ${varName}`,
    `Node holding ${values[0]} is allocated at address ${addrs[0]}.`,
    { active: [addrs[0]] }
  );
  for (let i = 1; i < values.length; i++) {
    b.nodes[b.nodes.length - 1].next = addrs[i];
    b.nodes.push(node(addrs[i], values[i], "NULL"));
    const chain = `${varName}${".next".repeat(i - 1)}`;
    b.line(
      pick(lang, {
        c: `${ind}${chain}->next = ${mk(lang, values[i])};`.replace(/\.next/g, "->next"),
        cpp: `${ind}${chain}->next = ${mk(lang, values[i])};`.replace(/\.next/g, "->next"),
        java: `${ind}${chain}.next = ${mk(lang, values[i])};`,
        python: `${ind}${chain}.next = ${mk(lang, values[i])}`,
      }),
      `Link ${values[i - 1]} -> ${values[i]}`,
      `Node ${values[i]} (address ${addrs[i]}) is appended after node ${values[i - 1]}.`,
      { active: [addrs[i - 1], addrs[i]] }
    );
  }
  return addrs;
}

function emitEnd(b: LLTraceBuilder, lang: Language) {
  if (lang === "c" || lang === "cpp") b.line(`${IND(lang)}return 0;`, "Return 0", "Signals success.", { done: b.nodes.map((n) => n.addr) });
  b.line("}", "End of main()", "There's no more code left to run.", { done: b.nodes.map((n) => n.addr) });
  if (lang === "java") b.line("}", "End of class Main", "The whole file ends here.", { done: b.nodes.map((n) => n.addr) });
}

function findIndexByAddr(b: LLTraceBuilder, addr: number | "NULL"): number {
  if (addr === "NULL") return -1;
  return b.nodes.findIndex((n) => n.addr === addr);
}

/* ================================================================
   MIDDLE ELEMENT (slow / fast pointers)
   ================================================================ */

function runMiddle(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const ind = IND(lang);
  emitPrelude(b, lang);
  const addrs = emitBuildList(b, lang, [10, 20, 30, 40, 50]);

  b.setPointer("slow", addrs[0]);
  b.setPointer("fast", addrs[0]);
  b.line(
    pick(lang, { c: `${ind}Node *slow = head, *fast = head;`, cpp: `${ind}Node *slow = head, *fast = head;`, java: `${ind}Node slow = head, fast = head;`, python: `${ind}slow = fast = head` }),
    "Initialize slow and fast",
    "Both pointers start at head.",
    { active: [addrs[0]] }
  );

  let slowI = 0;
  let fastI = 0;
  let iter = 0;
  while (true) {
    const fastHasNext = fastI < addrs.length - 1;
    const fastNextHasNext = fastHasNext && fastI + 1 < addrs.length - 1;
    b.line(
      pick(lang, {
        c: `${ind}while (fast != NULL && fast->next != NULL) {`,
        cpp: `${ind}while (fast != nullptr && fast->next != nullptr) {`,
        java: `${ind}while (fast != null && fast.next != null) {`,
        python: `${ind}while fast is not None and fast.next is not None:`,
      }),
      "Check the loop condition",
      fastHasNext ? "fast and fast.next both exist, keep going." : "fast.next is NULL, stop here, slow is on the middle node.",
      { active: [addrs[fastI]] }
    );
    if (!fastHasNext) break;
    iter++;
    slowI += 1;
    fastI += 2;
    b.setPointer("slow", addrs[slowI]);
    b.line(
      pick(lang, { c: `${ind}    slow = slow->next;`, cpp: `${ind}    slow = slow->next;`, java: `${ind}    slow = slow.next;`, python: `${ind}    slow = slow.next` }),
      "Advance slow by 1",
      `slow moves to node ${b.nodes[slowI].value}.`,
      { active: [addrs[slowI]] }
    );
    b.setPointer("fast", addrs[fastI]);
    b.line(
      pick(lang, { c: `${ind}    fast = fast->next->next;`, cpp: `${ind}    fast = fast->next->next;`, java: `${ind}    fast = fast.next.next;`, python: `${ind}    fast = fast.next.next` }),
      "Advance fast by 2",
      `fast moves two steps to node ${b.nodes[fastI].value}.`,
      { active: [addrs[fastI]] }
    );
    if (lang !== "python") b.line(`${ind}}`, "End of loop body", "Re-check the condition.", { active: [addrs[fastI]] });
  }

  b.clearPointer("fast");
  b.line(
    pick(lang, {
      c: `${ind}printf("Middle: %d\\n", slow->data);`,
      cpp: `${ind}cout << "Middle: " << slow->data << endl;`,
      java: `${ind}System.out.println("Middle: " + slow.data);`,
      python: `${ind}print("Middle:", slow.data)`,
    }),
    "Print the middle value",
    `slow is sitting on node ${b.nodes[slowI].value}, the middle of the list.`,
    { active: [addrs[slowI]], done: b.nodes.map((n) => n.addr).filter((a) => a !== addrs[slowI]), output: `Middle: ${b.nodes[slowI].value}` }
  );

  emitEnd(b, lang);
  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   REVERSE A LINKED LIST (iterative)
   ================================================================ */

function runReverse(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const ind = IND(lang);
  emitPrelude(b, lang);
  const addrs = emitBuildList(b, lang, [10, 20, 30]);

  b.line(
    pick(lang, { c: `${ind}Node* prev = NULL;`, cpp: `${ind}Node* prev = nullptr;`, java: `${ind}Node prev = null;`, python: `${ind}prev = None` }),
    "Initialize prev",
    "prev starts at NULL, there's nothing before the first node.",
    {}
  );
  b.setPointer("curr", addrs[0]);
  b.line(
    pick(lang, { c: `${ind}Node* curr = head;`, cpp: `${ind}Node* curr = head;`, java: `${ind}Node curr = head;`, python: `${ind}curr = head` }),
    "Initialize curr",
    "curr starts at head.",
    { active: [addrs[0]] }
  );

  let prevAddr: number | null = null;
  for (let i = 0; i < addrs.length; i++) {
    const currAddr = addrs[i];
    const nextAddr = i < addrs.length - 1 ? addrs[i + 1] : "NULL";

    b.line(
      pick(lang, { c: `${ind}while (curr != NULL) {`, cpp: `${ind}while (curr != nullptr) {`, java: `${ind}while (curr != null) {`, python: `${ind}while curr is not None:` }),
      "Check the loop condition",
      "curr is not NULL, keep reversing.",
      { active: [currAddr] }
    );

    b.setPointer("next", nextAddr === "NULL" ? -1 : nextAddr);
    if (nextAddr !== "NULL") {
      b.line(
        pick(lang, { c: `${ind}    Node* next = curr->next;`, cpp: `${ind}    Node* next = curr->next;`, java: `${ind}    Node next = curr.next;`, python: `${ind}    next_node = curr.next` }),
        "Save next",
        `next is saved as node ${b.nodes[i + 1].value}, before curr's own next pointer is overwritten.`,
        { active: [currAddr, nextAddr] }
      );
    } else {
      b.line(
        pick(lang, { c: `${ind}    Node* next = curr->next;`, cpp: `${ind}    Node* next = curr->next;`, java: `${ind}    Node next = curr.next;`, python: `${ind}    next_node = curr.next` }),
        "Save next",
        "next is saved as NULL, curr is the last node.",
        { active: [currAddr] }
      );
    }

    b.nodes[i].next = prevAddr === null ? "NULL" : prevAddr;
    b.line(
      pick(lang, { c: `${ind}    curr->next = prev;`, cpp: `${ind}    curr->next = prev;`, java: `${ind}    curr.next = prev;`, python: `${ind}    curr.next = prev` }),
      "Reverse the link",
      `Node ${b.nodes[i].value}'s next pointer now points backward, at ${prevAddr === null ? "NULL" : `node ${b.nodes.find((n) => n.addr === prevAddr)?.value}`}.`,
      { active: [currAddr], done: addrs.slice(0, i) }
    );

    prevAddr = currAddr;
    b.setPointer("prev", prevAddr);
    b.line(
      pick(lang, { c: `${ind}    prev = curr;`, cpp: `${ind}    prev = curr;`, java: `${ind}    prev = curr;`, python: `${ind}    prev = curr` }),
      "Advance prev",
      `prev now points at node ${b.nodes[i].value}.`,
      { active: [currAddr] }
    );

    if (nextAddr !== "NULL") {
      b.setPointer("curr", nextAddr);
      b.line(
        pick(lang, { c: `${ind}    curr = next;`, cpp: `${ind}    curr = next;`, java: `${ind}    curr = next;`, python: `${ind}    curr = next_node` }),
        "Advance curr",
        `curr moves to node ${b.nodes[i + 1].value}.`,
        { active: [nextAddr] }
      );
    } else {
      b.clearPointer("curr");
      b.line(
        pick(lang, { c: `${ind}    curr = next;`, cpp: `${ind}    curr = next;`, java: `${ind}    curr = next;`, python: `${ind}    curr = next_node` }),
        "Advance curr",
        "curr becomes NULL, the loop will stop next.",
        {}
      );
    }
    b.clearPointer("next");
    if (lang !== "python") b.line(`${ind}}`, "End of loop body", "Re-check the condition.", {});
  }

  b.line(
    pick(lang, { c: `${ind}while (curr != NULL) {`, cpp: `${ind}while (curr != nullptr) {`, java: `${ind}while (curr != null) {`, python: "" }),
    "Check the loop condition",
    "curr is now NULL, the reversal is complete.",
    {}
  );

  // flip display order to match the new logical chain: last original node is now first
  b.nodes.reverse();
  b.headAddr = prevAddr;
  b.clearPointer("prev");

  b.line(
    pick(lang, {
      c: `${ind}head = prev;`,
      cpp: `${ind}head = prev;`,
      java: `${ind}head = prev;`,
      python: `${ind}head = prev`,
    }),
    "head = prev",
    `prev is the new head, node ${b.nodes[0].value}. The list now runs in the opposite direction.`,
    { done: b.nodes.map((n) => n.addr) }
  );

  b.setPointer("curr", b.headAddr!);
  b.line(
    pick(lang, { c: `${ind}curr = head;`, cpp: `${ind}curr = head;`, java: `${ind}curr = head;`, python: `${ind}curr = head` }),
    "Prepare to print",
    "curr restarts at the new head to print the reversed list.",
    { active: [b.headAddr!] }
  );
  b.clearPointer("curr");
  const out = b.nodes.map((n) => n.value).join(" ");
  b.line(
    pick(lang, { c: `${ind}printf("%s\\n", "...");`, cpp: `${ind}cout << "..." << endl;`, java: `${ind}System.out.print("...");`, python: `${ind}print("...")` }),
    "Print the reversed list",
    `[${out}]`,
    { done: b.nodes.map((n) => n.addr), output: out }
  );

  emitEnd(b, lang);
  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   LOOP IN A LINKED LIST (Floyd's cycle detection)
   ================================================================ */

function runLoopDetection(lang: Language, hasLoop: boolean): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const ind = IND(lang);
  emitPrelude(b, lang);
  const addrs = emitBuildList(b, lang, [10, 20, 30, 40]);

  if (hasLoop) {
    // close a cycle: last node points back to the 2nd node instead of NULL
    b.nodes[b.nodes.length - 1].next = addrs[1];
    b.line(
      pick(lang, {
        c: `${ind}head->next->next->next->next = head->next;`,
        cpp: `${ind}head->next->next->next->next = head->next;`,
        java: `${ind}head.next.next.next.next = head.next;`,
        python: `${ind}head.next.next.next.next = head.next`,
      }),
      "Introduce a cycle",
      `Node ${b.nodes[3].value}'s next is pointed back at node ${b.nodes[1].value} instead of NULL, creating a loop.`,
      { active: [addrs[3], addrs[1]] }
    );
  } else {
    b.line(
      pick(lang, {
        c: `${ind}// no cycle: the last node's next stays NULL`,
        cpp: `${ind}// no cycle: the last node's next stays NULL`,
        java: `${ind}// no cycle: the last node's next stays null`,
        python: `${ind}# no cycle: the last node's next stays None`,
      }),
      "No cycle introduced",
      `Node ${b.nodes[3].value}'s next stays NULL, this is an ordinary, non-circular list.`,
      { active: [addrs[3]] }
    );
  }

  b.setPointer("slow", addrs[0]);
  b.setPointer("fast", addrs[0]);
  b.line(
    pick(lang, { c: `${ind}Node *slow = head, *fast = head;`, cpp: `${ind}Node *slow = head, *fast = head;`, java: `${ind}Node slow = head, fast = head;`, python: `${ind}slow = fast = head` }),
    "Initialize slow and fast",
    "Both start at head.",
    { active: [addrs[0]] }
  );

  let slowAddr: number = addrs[0];
  let fastAddr: number | null = addrs[0];

  for (let iter = 1; iter <= addrs.length; iter++) {
    const fastNode = fastAddr !== null ? b.nodes[findIndexByAddr(b, fastAddr)] : null;
    const canContinue = fastNode !== null && fastNode.next !== "NULL";

    b.line(
      pick(lang, {
        c: `${ind}while (fast != NULL && fast->next != NULL) {`,
        cpp: `${ind}while (fast != nullptr && fast->next != nullptr) {`,
        java: `${ind}while (fast != null && fast.next != null) {`,
        python: `${ind}while fast is not None and fast.next is not None:`,
      }),
      "Check the loop condition",
      canContinue ? "Neither fast nor fast.next is NULL, keep going." : "fast or fast.next is NULL: the list ends, no cycle.",
      { active: fastAddr !== null ? [fastAddr] : [] }
    );

    if (!canContinue) {
      b.line(
        pick(lang, {
          c: `${ind}printf("Has cycle: false\\n");`,
          cpp: `${ind}cout << "Has cycle: false" << endl;`,
          java: `${ind}System.out.println("Has cycle: false");`,
          python: `${ind}print("Has cycle: False")`,
        }),
        "Print the result",
        "The list has an end, so no cycle exists.",
        { done: b.nodes.map((n) => n.addr), output: "Has cycle: false" }
      );
      emitEnd(b, lang);
      return { code: b.code(), stages: b.stages };
    }

    slowAddr = b.nodes[findIndexByAddr(b, slowAddr)].next as number;
    b.setPointer("slow", slowAddr);
    b.line(
      pick(lang, { c: `${ind}    slow = slow->next;`, cpp: `${ind}    slow = slow->next;`, java: `${ind}    slow = slow.next;`, python: `${ind}    slow = slow.next` }),
      "Advance slow by 1",
      `slow moves to node ${b.nodes.find((n) => n.addr === slowAddr)?.value}.`,
      { active: [slowAddr] }
    );

    const afterFirstHop = fastNode!.next as number;
    const afterFirstHopNode = b.nodes[findIndexByAddr(b, afterFirstHop)];
    fastAddr = afterFirstHopNode.next !== "NULL" ? (afterFirstHopNode.next as number) : null;
    b.setPointer("fast", fastAddr !== null ? fastAddr : afterFirstHop);
    b.line(
      pick(lang, { c: `${ind}    fast = fast->next->next;`, cpp: `${ind}    fast = fast->next->next;`, java: `${ind}    fast = fast.next.next;`, python: `${ind}    fast = fast.next.next` }),
      "Advance fast by 2",
      fastAddr !== null ? `fast moves two steps to node ${b.nodes.find((n) => n.addr === fastAddr)?.value}.` : "fast reaches the end of the list.",
      { active: fastAddr !== null ? [fastAddr] : [afterFirstHop] }
    );

    const met = fastAddr !== null && slowAddr === fastAddr;
    b.line(
      pick(lang, {
        c: `${ind}    if (slow == fast) {`,
        cpp: `${ind}    if (slow == fast) {`,
        java: `${ind}    if (slow == fast) {`,
        python: `${ind}    if slow is fast:`,
      }),
      "Check if slow and fast meet",
      met ? "They point to the same node, a cycle is confirmed!" : "Not the same node yet, keep going.",
      { active: fastAddr !== null ? [slowAddr, fastAddr] : [slowAddr] }
    );
    if (met) {
      b.line(
        pick(lang, {
          c: `${ind}        printf("Has cycle: true\\n");`,
          cpp: `${ind}        cout << "Has cycle: true" << endl;`,
          java: `${ind}        System.out.println("Has cycle: true");`,
          python: `${ind}        print("Has cycle: True")`,
        }),
        "Print the result",
        "A cycle was detected.",
        { active: [slowAddr], done: b.nodes.map((n) => n.addr), output: "Has cycle: true" }
      );
      break;
    }
    if (lang !== "python") b.line(`${ind}    }`, "End of if", "", {});
    if (lang !== "python") b.line(`${ind}}`, "End of loop body", "Re-check the condition.", {});
  }

  emitEnd(b, lang);
  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   MERGE TWO SORTED LINKED LISTS
   ================================================================ */

/** Tags every stage pushed since `fromIdx` with the given secondaryLists/label (used to show reference lists while a later one is being built). */
function tagStagesSince(b: LLTraceBuilder, fromIdx: number, label: string, secondaryLists: NonNullable<import("@/features/visualizer/lib/content-types").LinkedListState["secondaryLists"]>) {
  for (let i = fromIdx; i < b.stages.length; i++) {
    const ll = b.stages[i].linkedList;
    if (!ll) continue;
    ll.label = label;
    ll.secondaryLists = secondaryLists;
  }
}

/** Tags the most recently pushed stage with live A/B reference lists (pointers `a`/`b` shown at their current position). */
function tagLastWithAB(b: LLTraceBuilder, aNodes: LLNode[], bNodes: LLNode[], ai: number, bi: number) {
  const ll = b.stages[b.stages.length - 1].linkedList;
  if (!ll) return;
  ll.label = "Result (merged list)";
  ll.secondaryLists = [
    {
      label: "List A",
      nodes: aNodes,
      headAddr: aNodes[0]?.addr ?? null,
      headLabel: "a-head",
      active: ai < aNodes.length ? [aNodes[ai].addr] : [],
      done: aNodes.slice(0, ai).map((n) => n.addr),
      pointers: ai < aNodes.length ? [{ label: "a", addr: aNodes[ai].addr }] : [],
    },
    {
      label: "List B",
      nodes: bNodes,
      headAddr: bNodes[0]?.addr ?? null,
      headLabel: "b-head",
      active: bi < bNodes.length ? [bNodes[bi].addr] : [],
      done: bNodes.slice(0, bi).map((n) => n.addr),
      pointers: bi < bNodes.length ? [{ label: "b", addr: bNodes[bi].addr }] : [],
    },
  ];
}

/** Tags the most recently pushed stage with live polynomial A/B reference lists (pointers `a`/`b` shown at their current term). */
function tagLastWithPolyAB(b: LLTraceBuilder, aNodes: LLNode[], bNodes: LLNode[], ai: number, bi: number) {
  const ll = b.stages[b.stages.length - 1].linkedList;
  if (!ll) return;
  ll.label = "Sum (result list)";
  ll.secondaryLists = [
    {
      label: "Polynomial A",
      nodes: aNodes,
      headAddr: aNodes[0]?.addr ?? null,
      headLabel: "a-head",
      active: ai < aNodes.length ? [aNodes[ai].addr] : [],
      done: aNodes.slice(0, ai).map((n) => n.addr),
      pointers: ai < aNodes.length ? [{ label: "a", addr: aNodes[ai].addr }] : [],
    },
    {
      label: "Polynomial B",
      nodes: bNodes,
      headAddr: bNodes[0]?.addr ?? null,
      headLabel: "b-head",
      active: bi < bNodes.length ? [bNodes[bi].addr] : [],
      done: bNodes.slice(0, bi).map((n) => n.addr),
      pointers: bi < bNodes.length ? [{ label: "b", addr: bNodes[bi].addr }] : [],
    },
  ];
}

function runMerge(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const ind = IND(lang);
  emitPrelude(b, lang);

  const aVals = [1, 3, 5];
  const bVals = [2, 4, 6];
  const aAddrs = emitBuildList(b, lang, aVals, "a");
  // Remember list A's nodes, then start list B fresh for display purposes.
  const aNodes = b.nodes.map((n) => ({ ...n }));
  b.nodes = [];
  b.headAddr = null;
  const stageStartB = b.stages.length;
  const bAddrs = emitBuildList(b, lang, bVals, "b");
  const bNodes = b.nodes.map((n) => ({ ...n }));
  // While list B is being built, show list A alongside it as a completed reference.
  tagStagesSince(b, stageStartB, "List B", [
    { label: "List A", nodes: aNodes, headAddr: aNodes[0]?.addr ?? null, headLabel: "a-head", done: aNodes.map((n) => n.addr) },
  ]);

  // Now build the merged result incrementally.
  b.nodes = [];
  b.headAddr = null;
  const allNodes = [...aNodes, ...bNodes];
  const findNode = (addr: number) => allNodes.find((n) => n.addr === addr)!;

  b.line(
    pick(lang, { c: `${ind}Node dummy; dummy.next = NULL;`, cpp: `${ind}Node dummy(0);`, java: `${ind}Node dummy = new Node(0);`, python: `${ind}dummy = Node(0)` }),
    "Create a dummy head",
    "A placeholder node makes it easy to build the result without a special case for its first real node.",
    {}
  );
  tagLastWithAB(b, aNodes, bNodes, 0, 0);
  b.setPointer("tail", -1);
  b.line(
    pick(lang, { c: `${ind}Node* tail = &dummy;`, cpp: `${ind}Node* tail = &dummy;`, java: `${ind}Node tail = dummy;`, python: `${ind}tail = dummy` }),
    "tail = dummy",
    "tail always points at the last node attached to the result so far.",
    {}
  );
  tagLastWithAB(b, aNodes, bNodes, 0, 0);

  let ai = 0;
  let bi = 0;
  const aRemaining = () => ai < aAddrs.length;
  const bRemaining = () => bi < bAddrs.length;

  while (aRemaining() || bRemaining()) {
    const aNode = aRemaining() ? findNode(aAddrs[ai]) : null;
    const bNode = bRemaining() ? findNode(bAddrs[bi]) : null;

    if (aRemaining() && bRemaining()) {
      b.line(
        pick(lang, { c: `${ind}while (a != NULL && b != NULL) {`, cpp: `${ind}while (a != nullptr && b != nullptr) {`, java: `${ind}while (a != null && b != null) {`, python: `${ind}while a is not None and b is not None:` }),
        "Compare the two current nodes",
        `Comparing a=${aNode!.value} and b=${bNode!.value}.`,
        { active: [aNode!.addr, bNode!.addr] }
      );
      tagLastWithAB(b, aNodes, bNodes, ai, bi);
    }

    const takeA = aRemaining() && (!bRemaining() || aNode!.value <= bNode!.value);
    const chosen = takeA ? aNode! : bNode!;

    b.nodes.push({ ...chosen, next: "NULL" });
    if (b.nodes.length === 1) b.headAddr = chosen.addr;
    if (b.nodes.length > 1) b.nodes[b.nodes.length - 2].next = chosen.addr;
    b.setPointer("tail", chosen.addr);

    b.line(
      pick(lang, {
        c: `${ind}    tail->next = ${takeA ? "a" : "b"}; tail = tail->next;`,
        cpp: `${ind}    tail->next = ${takeA ? "a" : "b"}; tail = tail->next;`,
        java: `${ind}    tail.next = ${takeA ? "a" : "b"}; tail = tail.next;`,
        python: `${ind}    tail.next = ${takeA ? "a" : "b"}\n${ind}    tail = tail.next`,
      }),
      `Attach node ${chosen.value}`,
      `${takeA ? "List A's" : "List B's"} current node (${chosen.value}) is the smaller (or only) option, it's attached to the result.`,
      { active: [chosen.addr], done: b.nodes.slice(0, -1).map((n) => n.addr) }
    );
    tagLastWithAB(b, aNodes, bNodes, ai, bi);

    if (takeA) {
      ai++;
      b.line(
        pick(lang, { c: `${ind}    a = a->next;`, cpp: `${ind}    a = a->next;`, java: `${ind}    a = a.next;`, python: `${ind}    a = a.next` }),
        "Advance list A",
        aRemaining() ? `a now points at node ${findNode(aAddrs[ai]).value}.` : "List A is now exhausted.",
        { active: [chosen.addr] }
      );
    } else {
      bi++;
      b.line(
        pick(lang, { c: `${ind}    b = b->next;`, cpp: `${ind}    b = b->next;`, java: `${ind}    b = b.next;`, python: `${ind}    b = b.next` }),
        "Advance list B",
        bRemaining() ? `b now points at node ${findNode(bAddrs[bi]).value}.` : "List B is now exhausted.",
        { active: [chosen.addr] }
      );
    }
    tagLastWithAB(b, aNodes, bNodes, ai, bi);
    if (aRemaining() && bRemaining() && lang !== "python") {
      b.line(`${ind}}`, "End of loop body", "Re-check which list has the smaller value.", {});
      tagLastWithAB(b, aNodes, bNodes, ai, bi);
    }
  }

  b.clearPointer("tail");
  const out = b.nodes.map((n) => n.value).join(" ");
  b.line(
    pick(lang, {
      c: `${ind}tail->next = NULL;`,
      cpp: `${ind}tail->next = nullptr;`,
      java: `${ind}tail.next = null;`,
      python: `${ind}tail.next = None`,
    }),
    "Terminate the result",
    `Both lists are exhausted. Merged result: [${out}].`,
    { done: b.nodes.map((n) => n.addr), output: out }
  );
  tagLastWithAB(b, aNodes, bNodes, ai, bi);

  emitEnd(b, lang);
  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   POLYNOMIAL ADDITION
   ================================================================ */

function term(coeff: number, exp: number): string {
  return `${coeff}x^${exp}`;
}

function runPolynomialSum(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const ind = IND(lang);
  emitPrelude(b, lang);

  const aTerms: [number, number][] = [
    [5, 2],
    [3, 1],
    [2, 0],
  ];
  const bTerms: [number, number][] = [
    [4, 2],
    [6, 0],
  ];
  const aVals = aTerms.map(([c, e]) => term(c, e));
  const bVals = bTerms.map(([c, e]) => term(c, e));

  const aAddrs = emitBuildList(b, lang, aVals, "a");
  const aNodes = b.nodes.map((n) => ({ ...n }));
  b.nodes = [];
  b.headAddr = null;
  const stageStartB = b.stages.length;
  const bAddrs = emitBuildList(b, lang, bVals, "b");
  const bNodes = b.nodes.map((n) => ({ ...n }));
  // While polynomial B is being built, show polynomial A alongside it as a completed reference.
  tagStagesSince(b, stageStartB, "Polynomial B", [
    { label: "Polynomial A", nodes: aNodes, headAddr: aNodes[0]?.addr ?? null, headLabel: "a-head", done: aNodes.map((n) => n.addr) },
  ]);

  b.nodes = [];
  b.headAddr = null;
  const allNodes = [...aNodes.map((n, i) => ({ ...n, coeff: aTerms[i][0], exp: aTerms[i][1] })), ...bNodes.map((n, i) => ({ ...n, coeff: bTerms[i][0], exp: bTerms[i][1] }))];
  const findNode = (addr: number) => allNodes.find((n) => n.addr === addr)!;

  let ai = 0;
  let bi = 0;
  const aRemaining = () => ai < aAddrs.length;
  const bRemaining = () => bi < bAddrs.length;

  while (aRemaining() || bRemaining()) {
    const aNode = aRemaining() ? findNode(aAddrs[ai]) : null;
    const bNode = bRemaining() ? findNode(bAddrs[bi]) : null;

    if (aRemaining() && bRemaining()) {
      b.line(
        pick(lang, { c: `${ind}while (a != NULL && b != NULL) {`, cpp: `${ind}while (a != nullptr && b != nullptr) {`, java: `${ind}while (a != null && b != null) {`, python: `${ind}while a is not None and b is not None:` }),
        "Compare exponents",
        `Comparing a's exponent (${aNode!.exp}) and b's exponent (${bNode!.exp}).`,
        { active: [aNode!.addr, bNode!.addr] }
      );
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
    }

    if (aRemaining() && bRemaining() && aNode!.exp === bNode!.exp) {
      const sum = aNode!.coeff + bNode!.coeff;
      b.line(
        pick(lang, {
          c: `${ind}    if (a->exp == b->exp) {`,
          cpp: `${ind}    if (a->exp == b->exp) {`,
          java: `${ind}    if (a.exp == b.exp) {`,
          python: `${ind}    if a.exp == b.exp:`,
        }),
        "Equal exponents: combine terms",
        sum === 0 ? `${aNode!.coeff} + ${bNode!.coeff} = 0, this term cancels out entirely and is dropped.` : `${aNode!.coeff} + ${bNode!.coeff} = ${sum}, one combined term is appended.`,
        { active: [aNode!.addr, bNode!.addr] }
      );
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
      if (sum !== 0) {
        const addr = b.nextAddr();
        b.nodes.push(node(addr, term(sum, aNode!.exp), "NULL"));
        if (b.nodes.length === 1) b.headAddr = addr;
        if (b.nodes.length > 1) b.nodes[b.nodes.length - 2].next = addr;
        b.line(
          pick(lang, {
            c: `${ind}        append(result, ${sum}, ${aNode!.exp});`,
            cpp: `${ind}        append(result, ${sum}, ${aNode!.exp});`,
            java: `${ind}        append(result, ${sum}, ${aNode!.exp});`,
            python: `${ind}        append(result, ${sum}, ${aNode!.exp})`,
          }),
          "Append the combined term",
          `Term ${term(sum, aNode!.exp)} is added to the result.`,
          { active: [addr], done: b.nodes.slice(0, -1).map((n) => n.addr) }
        );
        tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
      }
      ai++;
      bi++;
    } else {
      const takeA = aRemaining() && (!bRemaining() || aNode!.exp > bNode!.exp);
      const chosen = takeA ? aNode! : bNode!;
      const addr = b.nextAddr();
      b.nodes.push(node(addr, term(chosen.coeff, chosen.exp), "NULL"));
      if (b.nodes.length === 1) b.headAddr = addr;
      if (b.nodes.length > 1) b.nodes[b.nodes.length - 2].next = addr;
      b.line(
        pick(lang, {
          c: `${ind}    } else if (${takeA ? "a->exp > b->exp" : "true"}) {`,
          cpp: `${ind}    } else if (${takeA ? "a->exp > b->exp" : "true"}) {`,
          java: `${ind}    } else if (${takeA ? "a.exp > b.exp" : "true"}) {`,
          python: `${ind}    elif ${takeA ? "a.exp > b.exp" : "True"}:`,
        }),
        `Unmatched exponent: copy ${takeA ? "a" : "b"}'s term`,
        `${takeA ? "a" : "b"}'s term (${term(chosen.coeff, chosen.exp)}) has no matching exponent yet, it's copied straight to the result.`,
        { active: [chosen.addr] }
      );
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
      b.line(
        pick(lang, {
          c: `${ind}        append(result, ${chosen.coeff}, ${chosen.exp});`,
          cpp: `${ind}        append(result, ${chosen.coeff}, ${chosen.exp});`,
          java: `${ind}        append(result, ${chosen.coeff}, ${chosen.exp});`,
          python: `${ind}        append(result, ${chosen.coeff}, ${chosen.exp})`,
        }),
        "Append the copied term",
        `Term ${term(chosen.coeff, chosen.exp)} is added to the result.`,
        { active: [addr], done: b.nodes.slice(0, -1).map((n) => n.addr) }
      );
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
      if (takeA) ai++;
      else bi++;
    }
    tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
    if (lang !== "python") {
      b.line(`${ind}    }`, "End of if/else", "", {});
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
    }
    if (aRemaining() && bRemaining() && lang !== "python") {
      b.line(`${ind}}`, "End of loop body", "Re-check both exponents.", {});
      tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);
    }
  }

  const out = b.nodes.map((n) => n.value).join(" + ");
  b.line(
    pick(lang, {
      c: `${ind}printf("%s\\n", "${out}");`,
      cpp: `${ind}cout << "${out}" << endl;`,
      java: `${ind}System.out.println("${out}");`,
      python: `${ind}print("${out}")`,
    }),
    "Print the sum",
    `Both polynomials are exhausted. Sum = ${out}.`,
    { done: b.nodes.map((n) => n.addr), output: out }
  );
  tagLastWithPolyAB(b, aNodes, bNodes, ai, bi);

  emitEnd(b, lang);
  return { code: b.code(), stages: b.stages };
}

/* ================================================================
   Public, memoized exports
   ================================================================ */

function memoize0(fn: (lang: Language) => { code: string; stages: PipelineStage[] }) {
  const cache = new Map<Language, { code: string; stages: PipelineStage[] }>();
  return (lang: Language) => {
    let hit = cache.get(lang);
    if (!hit) {
      hit = fn(lang);
      cache.set(lang, hit);
    }
    return hit;
  };
}

const memoMiddle = memoize0(runMiddle);
const memoReverse = memoize0(runReverse);
const memoMerge = memoize0(runMerge);
const memoPoly = memoize0(runPolynomialSum);

const loopDetectionCache = new Map<string, { code: string; stages: PipelineStage[] }>();
function memoLoopDetection(lang: Language, hasLoop: boolean) {
  const key = `${lang}:${hasLoop}`;
  let hit = loopDetectionCache.get(key);
  if (!hit) {
    hit = runLoopDetection(lang, hasLoop);
    loopDetectionCache.set(key, hit);
  }
  return hit;
}

export const middleElementCode = (lang: Language) => memoMiddle(lang).code;
export const buildMiddleElementTrace = (lang: Language) => memoMiddle(lang).stages;

export const reverseListCode = (lang: Language) => memoReverse(lang).code;
export const buildReverseListTrace = (lang: Language) => memoReverse(lang).stages;

export const loopDetectionCode = (lang: Language, hasLoop: boolean) => memoLoopDetection(lang, hasLoop).code;
export const buildLoopDetectionTrace = (lang: Language, hasLoop: boolean) => memoLoopDetection(lang, hasLoop).stages;

export const mergeListsCode = (lang: Language) => memoMerge(lang).code;
export const buildMergeListsTrace = (lang: Language) => memoMerge(lang).stages;

export const polynomialSumCode = (lang: Language) => memoPoly(lang).code;
export const buildPolynomialSumTrace = (lang: Language) => memoPoly(lang).stages;
