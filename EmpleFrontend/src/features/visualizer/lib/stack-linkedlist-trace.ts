import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, LLNode } from "@/features/visualizer/lib/content-types";
import { LLTraceBuilder } from "@/features/visualizer/lib/ll-trace-builder";

function pick(lang: Language, opts: { c: string; cpp: string; java: string; python: string }): string {
  return opts[lang];
}

function indentFor(lang: Language): string {
  return lang === "java" ? "        " : lang === "python" ? "    " : "    ";
}

function node(addr: number, value: number | string, next: number | "NULL"): LLNode {
  return { addr, value, next };
}

/** Opening include/struct/helper lines shared by every stack-as-linked-list operation. */
function emitPrelude(b: LLTraceBuilder, lang: Language) {
  if (lang === "c") {
    b.line("#include <stdio.h>", "Include stdio.h", "Brings in printf for console output.", {});
    b.line("#include <stdlib.h>", "Include stdlib.h", "Brings in malloc/free for dynamic memory allocation.", {});
    b.line("typedef struct Node {", "Declare the Node structure", "Every node will be an instance of this structure.", {});
    b.line("    int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("    struct Node* next;", "Node field: next", "A pointer to the node below it in the stack (or NULL).", {});
    b.line("} Node;", "End of struct Node", "The structure definition is complete.", {});
    b.line("Node* createNode(int val) {", "Define createNode()", "A small helper that allocates and initializes one node.", {});
    b.line("    Node* n = (Node*)malloc(sizeof(Node));", "Allocate memory", "Reserves enough heap memory to hold one Node.", {});
    b.line("    n->data = val;", "Set data", "Stores the given value in the new node.", {});
    b.line("    n->next = NULL;", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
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
    b.line("    Node* next;", "Node field: next", "A pointer to the node below it in the stack (or nullptr).", {});
    b.line("    Node(int v) : data(v), next(nullptr) {}", "Constructor", "Initializes a new node's fields in one step.", {});
    b.line("};", "End of struct Node", "The structure definition is complete.", {});
    b.line("int main() {", "Enter main()", "Execution begins here.", {});
    return;
  }
  if (lang === "java") {
    b.line("public class Main {", "Declare class Main", "Every Java program needs a top-level class.", {});
    b.line("    static class Node {", "Declare static class Node", "Every node will be an instance of this nested class.", {});
    b.line("        int data;", "Node field: data", "Each node stores one integer value.", {});
    b.line("        Node next;", "Node field: next", "A reference to the node below it in the stack (or null).", {});
    b.line("        Node(int v) { data = v; }", "Constructor", "Initializes a new node's data field.", {});
    b.line("    }", "End of class Node", "The nested class definition is complete.", {});
    b.line("    public static void main(String[] args) {", "Enter main()", "Execution begins here.", {});
    return;
  }
  b.line("class Node:", "Declare class Node", "Every node will be an instance of this class.", {});
  b.line("    def __init__(self, data):", "Define the constructor", "Runs automatically whenever a new Node is created.", {});
  b.line("        self.data = data", "Set data", "Stores the given value on the new node.", {});
  b.line("        self.next = None", "Initialize next", "A brand-new node doesn't point anywhere yet.", {});
  b.line("def main():", "Define main()", "Execution begins when main() is called.", {});
}

/** Builds the initial 3-node stack [30 (top), 20, 10], 30 pushed most recently. */
function emitInitialStack(b: LLTraceBuilder, lang: Language): { addrs: number[] } {
  const values = [30, 20, 10];
  const addrs = values.map(() => b.nextAddr());
  const indent = indentFor(lang);
  const mk = (i: number) =>
    pick(lang, { c: `createNode(${values[i]})`, cpp: `new Node(${values[i]})`, java: `new Node(${values[i]})`, python: `Node(${values[i]})` });

  b.nodes.push(node(addrs[0], values[0], "NULL"));
  b.headAddr = addrs[0];
  b.line(
    pick(lang, {
      c: `${indent}Node* head = ${mk(0)};`,
      cpp: `${indent}Node* head = ${mk(0)};`,
      java: `${indent}Node head = ${mk(0)};`,
      python: `${indent}head = ${mk(0)}`,
    }),
    "Create the top node",
    `30 was pushed most recently, so it sits at the top: a node holding 30 is allocated at address ${addrs[0]}, and head points to it.`,
    { active: [addrs[0]] }
  );

  for (let i = 1; i < values.length; i++) {
    b.nodes[i - 1].next = addrs[i];
    b.nodes.push(node(addrs[i], values[i], "NULL"));
    const accessor = `head${".next".repeat(i - 1)}`;
    b.line(
      pick(lang, {
        c: `${indent}head${".next".repeat(i - 1)}->next = ${mk(i)};`.replace(/\.next/g, "->next"),
        cpp: `${indent}head${".next".repeat(i - 1)}->next = ${mk(i)};`.replace(/\.next/g, "->next"),
        java: `${indent}head${".next".repeat(i - 1)}.next = ${mk(i)};`,
        python: `${indent}${accessor}.next = ${mk(i)}`,
      }),
      `Link ${values[i - 1]} -> ${values[i]}`,
      `Node ${values[i]} (address ${addrs[i]}) sits below node ${values[i - 1]}, further from the top.`,
      { active: [addrs[i - 1], addrs[i]] }
    );
  }
  return { addrs };
}

function emitPrintTop(b: LLTraceBuilder, lang: Language, varName: string, value: number | string, doneAll: boolean) {
  const indent = indentFor(lang);
  const doneAddrs = doneAll ? b.nodes.map((n) => n.addr) : b.headAddr !== null ? [b.headAddr] : [];
  b.line(
    pick(lang, {
      c: `${indent}printf("%d\\n", ${varName});`,
      cpp: `${indent}cout << ${varName} << endl;`,
      java: `${indent}System.out.println(${varName});`,
      python: `${indent}print(${varName})`,
    }),
    `Print ${varName}`,
    `The value held by ${varName} is printed: ${value}.`,
    { done: doneAddrs, output: String(value) }
  );
  if (lang === "c" || lang === "cpp") {
    b.line(`${indent}return 0;`, "Return 0", "Signals that the program finished successfully.", { done: doneAddrs, output: String(value) });
  }
  b.line("}", "End of main()", "There's no more code left to run.", { done: doneAddrs, output: String(value) });
  if (lang === "java") {
    b.line("}", "End of class Main", "The whole file ends here.", { done: doneAddrs, output: String(value) });
  }
}

/* ----------------------------- Push (insert at head) ----------------------------- */

function runPushLinkedList(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const indent = indentFor(lang);
  emitPrelude(b, lang);
  emitInitialStack(b, lang);

  const newVal = 40;
  const newAddr = b.nextAddr();
  b.freeNode = node(newAddr, newVal, "NULL");
  b.line(
    pick(lang, {
      c: `${indent}Node* newNode = createNode(${newVal});`,
      cpp: `${indent}Node* newNode = new Node(${newVal});`,
      java: `${indent}Node newNode = new Node(${newVal});`,
      python: `${indent}new_node = Node(${newVal})`,
    }),
    "Create the new node",
    `A fresh node holding ${newVal} is allocated at address ${newAddr}, shown separately, it isn't linked into the stack yet.`,
    { active: [newAddr] }
  );

  const oldHead = b.headAddr!;
  b.freeNode.next = oldHead;
  b.line(
    pick(lang, {
      c: `${indent}newNode->next = head;`,
      cpp: `${indent}newNode->next = head;`,
      java: `${indent}newNode.next = head;`,
      python: `${indent}new_node.next = head`,
    }),
    "newNode->next = head",
    `The new node points down at the current top (address ${oldHead}), nothing is lost.`,
    { active: [newAddr, oldHead] }
  );

  b.nodes.unshift({ ...b.freeNode });
  b.freeNode = null;
  b.headAddr = newAddr;
  b.line(
    pick(lang, { c: `${indent}head = newNode;`, cpp: `${indent}head = newNode;`, java: `${indent}head = newNode;`, python: `${indent}head = new_node` }),
    "head = newNode",
    `head now points at the new node: ${newVal} is the new top of the stack. Both steps are O(1), no other node moves.`,
    { active: [newAddr] }
  );

  b.clearPointer("pred");
  const finalValues = b.nodes.map((n) => n.value);
  emitPrintTop(b, lang, "head->data".replace(/->/g, lang === "java" ? "." : lang === "python" ? "." : "->"), finalValues[0], false);

  return { code: b.code(), stages: b.stages };
}

const pushCache: Partial<Record<Language, { code: string; stages: PipelineStage[] }>> = {};
function getPush(lang: Language) {
  if (!pushCache[lang]) pushCache[lang] = runPushLinkedList(lang);
  return pushCache[lang]!;
}

export function stackPushLinkedListCode(lang: Language): string {
  return getPush(lang).code;
}
export function buildStackPushLinkedListTrace(lang: Language): PipelineStage[] {
  return getPush(lang).stages;
}

/* ----------------------------- Pop (delete at head) ----------------------------- */

function runPopLinkedList(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const indent = indentFor(lang);
  emitPrelude(b, lang);
  emitInitialStack(b, lang);

  const topAddr = b.headAddr!;
  const topVal = b.nodes[0].value;

  b.line(
    pick(lang, { c: `${indent}int top = head->data;`, cpp: `${indent}int top = head->data;`, java: `${indent}int top = head.data;`, python: `${indent}top = head.data` }),
    "top = head->data",
    `The value at the current top, ${topVal}, is read into the variable "top" before anything is removed.`,
    { active: [topAddr] }
  );

  const nextAddr = b.nodes[0].next;
  b.line(
    pick(lang, { c: `${indent}head = head->next;`, cpp: `${indent}head = head->next;`, java: `${indent}head = head.next;`, python: `${indent}head = head.next` }),
    "head = head->next",
    `head moves down to address ${nextAddr === "NULL" ? "NULL (the stack would become empty)" : nextAddr}, the old top node is no longer reachable.`,
    { active: nextAddr === "NULL" ? [] : [nextAddr as number] }
  );

  b.nodes.shift();
  b.headAddr = nextAddr === "NULL" ? null : (nextAddr as number);

  emitPrintTop(b, lang, "top", topVal, false);

  return { code: b.code(), stages: b.stages };
}

const popCache: Partial<Record<Language, { code: string; stages: PipelineStage[] }>> = {};
function getPop(lang: Language) {
  if (!popCache[lang]) popCache[lang] = runPopLinkedList(lang);
  return popCache[lang]!;
}
export function stackPopLinkedListCode(lang: Language): string {
  return getPop(lang).code;
}
export function buildStackPopLinkedListTrace(lang: Language): PipelineStage[] {
  return getPop(lang).stages;
}

/* ----------------------------- Peek (read head) ----------------------------- */

function runPeekLinkedList(lang: Language): { code: string; stages: PipelineStage[] } {
  const b = new LLTraceBuilder("singly");
  const indent = indentFor(lang);
  emitPrelude(b, lang);
  emitInitialStack(b, lang);

  const topAddr = b.headAddr!;
  const topVal = b.nodes[0].value;

  b.line(
    pick(lang, { c: `${indent}int top = head->data;`, cpp: `${indent}int top = head->data;`, java: `${indent}int top = head.data;`, python: `${indent}top = head.data` }),
    "top = head->data",
    `The value at the top, ${topVal}, is read out. head is left untouched, nothing is removed.`,
    { active: [topAddr] }
  );

  emitPrintTop(b, lang, "top", topVal, false);

  return { code: b.code(), stages: b.stages };
}

const peekCache: Partial<Record<Language, { code: string; stages: PipelineStage[] }>> = {};
function getPeek(lang: Language) {
  if (!peekCache[lang]) peekCache[lang] = runPeekLinkedList(lang);
  return peekCache[lang]!;
}
export function stackPeekLinkedListCode(lang: Language): string {
  return getPeek(lang).code;
}
export function buildStackPeekLinkedListTrace(lang: Language): PipelineStage[] {
  return getPeek(lang).stages;
}
