import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, GraphNode, GraphEdge, GraphState } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, WRITE_SOURCE, ENTER_MAIN } from "@/features/visualizer/lib/trace-helpers";

const NODES: GraphNode[] = [
  { id: "A", label: "A", x: 70, y: 70 },
  { id: "B", label: "B", x: 230, y: 40 },
  { id: "C", label: "C", x: 150, y: 160 },
  { id: "D", label: "D", x: 330, y: 140 },
  { id: "E", label: "E", x: 260, y: 240 },
  { id: "F", label: "F", x: 410, y: 220 },
];

const EDGES: GraphEdge[] = [
  { from: "A", to: "B", weight: 4 },
  { from: "A", to: "C", weight: 2 },
  { from: "B", to: "C", weight: 1 },
  { from: "B", to: "D", weight: 6 },
  { from: "C", to: "D", weight: 8 },
  { from: "C", to: "E", weight: 9 },
  { from: "D", to: "E", weight: 5 },
  { from: "D", to: "F", weight: 7 },
  { from: "E", to: "F", weight: 3 },
];

function baseGraph(opts: Partial<GraphState> = {}): GraphState {
  return { nodes: NODES, edges: EDGES, resultEdges: [], rejectedEdges: [], visitedNodes: [], ...opts };
}

function gstage(stageLabel: string, detail: string, line: number, graph: GraphState, output?: string): PipelineStage {
  return { stageLabel, detail, line, graph, output };
}

/* ================================================================
   KRUSKAL'S ALGORITHM
   ================================================================ */

interface KruskalLines {
  enterMain: number;
  declareLabels?: number;
  declareFrom?: number;
  declareTo?: number;
  declareWeight?: number;
  declareOrder?: number;
  declareEdges?: number;
  sortLine?: number;
  initParent?: number;
  declareMstCount: number;
  declareTotalWeight: number;
  loopHeader: number;
  pickEdge?: number;
  unpackUV?: number;
  examine: number;
  acceptUnite: number;
  acceptWeight: number;
  acceptCount: number;
  breakCheck?: number;
  breakStage?: number;
  print: number;
  methodEnd?: number;
  end?: number;
}

const KRUSKAL_LINES: Record<Language, KruskalLines> = {
  c: {
    enterMain: 13,
    declareLabels: 14,
    declareFrom: 15,
    declareTo: 16,
    declareWeight: 17,
    declareOrder: 18,
    initParent: 20,
    declareMstCount: 22,
    declareTotalWeight: 23,
    loopHeader: 24,
    pickEdge: 25,
    unpackUV: 26,
    examine: 27,
    acceptUnite: 28,
    acceptWeight: 29,
    acceptCount: 30,
    print: 33,
    end: 35,
  },
  cpp: {
    enterMain: 17,
    declareEdges: 18,
    sortLine: 22,
    initParent: 24,
    declareMstCount: 26,
    declareTotalWeight: 26,
    loopHeader: 27,
    pickEdge: 28,
    examine: 29,
    acceptUnite: 30,
    acceptWeight: 31,
    acceptCount: 32,
    print: 35,
    end: 37,
  },
  java: {
    enterMain: 12,
    declareEdges: 13,
    sortLine: 17,
    initParent: 19,
    declareMstCount: 21,
    declareTotalWeight: 21,
    loopHeader: 22,
    unpackUV: 23,
    examine: 24,
    acceptUnite: 25,
    acceptWeight: 26,
    acceptCount: 27,
    print: 30,
    methodEnd: 31,
    end: 32,
  },
  python: {
    enterMain: 26,
    declareEdges: 11,
    sortLine: 12,
    declareMstCount: 14,
    declareTotalWeight: 15,
    loopHeader: 16,
    breakCheck: 17,
    breakStage: 18,
    examine: 19,
    acceptUnite: 20,
    acceptWeight: 21,
    acceptCount: 22,
    print: 24,
    end: 24,
  },
};

export const kruskalCode: Record<Language, string> = {
  c: `#include <stdio.h>

int component[6];

void merge(int a, int b) {
    int oldComp = component[a];
    int newComp = component[b];
    for (int i = 0; i < 6; i++) {
        if (component[i] == oldComp) component[i] = newComp;
    }
}

int main() {
    char labels[6] = {'A','B','C','D','E','F'};
    int from[9] = {0,0,1,1,2,2,3,3,4};
    int to[9]   = {1,2,2,3,3,4,4,5,5};
    int weight[9] = {4,2,1,6,8,9,5,7,3};
    int order[9] = {2,1,8,0,6,3,7,4,5};

    for (int i = 0; i < 6; i++) component[i] = i;

    int mstCount = 0;
    int totalWeight = 0;
    for (int k = 0; k < 9 && mstCount < 5; k++) {
        int i = order[k];
        int u = from[i], v = to[i];
        if (component[u] != component[v]) {
            merge(u, v);
            totalWeight += weight[i];
            mstCount++;
        }
    }
    printf("%d\\n", totalWeight);
    return 0;
}`,
  cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int component[6];
void merge(int a, int b) {
    int oldComp = component[a];
    int newComp = component[b];
    for (int i = 0; i < 6; i++) {
        if (component[i] == oldComp) component[i] = newComp;
    }
}

struct Edge { int u, v, w; char lu, lv; };

int main() {
    vector<Edge> edges = {
        {0,1,4,'A','B'}, {0,2,2,'A','C'}, {1,2,1,'B','C'}, {1,3,6,'B','D'},
        {2,3,8,'C','D'}, {2,4,9,'C','E'}, {3,4,5,'D','E'}, {3,5,7,'D','F'}, {4,5,3,'E','F'}
    };
    sort(edges.begin(), edges.end(), [](Edge a, Edge b) { return a.w < b.w; });

    for (int i = 0; i < 6; i++) component[i] = i;

    int mstCount = 0, totalWeight = 0;
    for (int i = 0; i < (int)edges.size() && mstCount < 5; i++) {
        Edge e = edges[i];
        if (component[e.u] != component[e.v]) {
            merge(e.u, e.v);
            totalWeight += e.w;
            mstCount++;
        }
    }
    cout << totalWeight << endl;
    return 0;
}`,
  java: `import java.util.*;

public class Main {
    static int[] component = new int[6];
    static void merge(int a, int b) {
        int oldComp = component[a];
        int newComp = component[b];
        for (int i = 0; i < 6; i++) {
            if (component[i] == oldComp) component[i] = newComp;
        }
    }
    public static void main(String[] args) {
        int[][] edges = {
            {0,1,4}, {0,2,2}, {1,2,1}, {1,3,6},
            {2,3,8}, {2,4,9}, {3,4,5}, {3,5,7}, {4,5,3}
        };
        Arrays.sort(edges, (a, b) -> a[2] - b[2]);

        for (int i = 0; i < 6; i++) component[i] = i;

        int mstCount = 0, totalWeight = 0;
        for (int i = 0; i < edges.length && mstCount < 5; i++) {
            int u = edges[i][0], v = edges[i][1], w = edges[i][2];
            if (component[u] != component[v]) {
                merge(u, v);
                totalWeight += w;
                mstCount++;
            }
        }
        System.out.println(totalWeight);
    }
}`,
  python: `component = list(range(6))

def merge(a, b):
    old_comp = component[a]
    new_comp = component[b]
    for i in range(6):
        if component[i] == old_comp:
            component[i] = new_comp

def main():
    edges = [(0,1,4), (0,2,2), (1,2,1), (1,3,6), (2,3,8), (2,4,9), (3,4,5), (3,5,7), (4,5,3)]
    edges.sort(key=lambda e: e[2])

    mst_count = 0
    total_weight = 0
    for u, v, w in edges:
        if mst_count >= 5:
            break
        if component[u] != component[v]:
            merge(u, v)
            total_weight += w
            mst_count += 1

    print(total_weight)

main()`,
};

export function buildKruskalTrace(lang: Language): PipelineStage[] {
  const L = KRUSKAL_LINES[lang];
  const stages: PipelineStage[] = [];
  const push = (label: string, detail: string, line: number, g: Partial<GraphState> = {}, output?: string) =>
    stages.push(gstage(label, detail, line, baseGraph(g), output));

  push("Write Source Code", WRITE_SOURCE[lang], 1);
  push("Enter main()", ENTER_MAIN[lang], L.enterMain);

  if (lang === "c") {
    push("Declare node labels", "labels[6] names each of the 6 node indices: 0=A, 1=B, 2=C, 3=D, 4=E, 5=F.", L.declareLabels!);
    push("Declare edge endpoints (from[])", "from[9] holds the first endpoint (by index) of each of the 9 edges.", L.declareFrom!);
    push("Declare edge endpoints (to[])", "to[9] holds the second endpoint of each edge, parallel to from[].", L.declareTo!);
    push("Declare edge weights", "weight[9] holds each edge's weight, parallel to from[]/to[].", L.declareWeight!);
    push(
      "Declare the sorted visiting order",
      "order[9] is precomputed so edges are visited in ascending-weight order: BC(1), AC(2), EF(3), AB(4), DE(5), BD(6), DF(7), CD(8), CE(9).",
      L.declareOrder!
    );
  } else if (lang === "cpp") {
    push("Declare the edge list", "A vector of 9 Edge structs is built, each holding both endpoints and the weight.", L.declareEdges!);
    push("Sort edges by weight", "edges is sorted ascending by weight: BC(1), AC(2), EF(3), AB(4), DE(5), BD(6), DF(7), CD(8), CE(9).", L.sortLine!);
  } else if (lang === "java") {
    push("Declare the edge list", "A 2D array holds all 9 edges as {u, v, weight} triples.", L.declareEdges!);
    push("Sort edges by weight", "Arrays.sort reorders edges ascending by weight: BC(1), AC(2), EF(3), AB(4), DE(5), BD(6), DF(7), CD(8), CE(9).", L.sortLine!);
  } else {
    push("Declare the edge list", "A list of 9 (u, v, weight) tuples represents every edge.", L.declareEdges!);
    push("Sort edges by weight", "edges.sort() reorders the list ascending by weight: BC(1), AC(2), EF(3), AB(4), DE(5), BD(6), DF(7), CD(8), CE(9).", L.sortLine!);
  }

  if (L.initParent) {
    push("Initialize component[]", "Each node starts as its own component: component[x] = x for all 6 nodes.", L.initParent);
  }

  const combinedCounters = L.declareMstCount === L.declareTotalWeight;
  push(
    combinedCounters ? "Declare mstCount and totalWeight" : "Declare mstCount",
    combinedCounters
      ? "mstCount tracks how many edges have been accepted (starts at 0); totalWeight accumulates their weight (starts at 0)."
      : "mstCount tracks how many edges have been accepted into the MST so far, starts at 0.",
    L.declareMstCount
  );
  if (!combinedCounters) {
    push("Declare totalWeight", "totalWeight accumulates the weight of accepted edges, starts at 0.", L.declareTotalWeight);
  }

  const component: Record<string, string> = Object.fromEntries(NODES.map((n) => [n.id, n.id]));
  function merge(a: string, b: string) {
    const oldComp = component[a];
    const newComp = component[b];
    for (const n of NODES) {
      if (component[n.id] === oldComp) component[n.id] = newComp;
    }
  }

  const sorted = [...EDGES].sort((a, b) => a.weight - b.weight);
  const resultEdges: string[] = [];
  const rejectedEdges: string[] = [];
  let totalWeight = 0;
  const targetEdges = NODES.length - 1;

  for (const e of sorted) {
    const key = `${e.from}-${e.to}`;

    if (lang === "python") {
      push(
        `Loop: next edge is ${e.from}-${e.to} (weight ${e.weight})`,
        `The for-loop unpacks the next (u, v, w) tuple: (${e.from}, ${e.to}, ${e.weight}).`,
        L.loopHeader,
        { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] }
      );
      const alreadyDone = resultEdges.length >= targetEdges;
      push(
        "if mst_count >= 5:",
        `mst_count = ${resultEdges.length}. ${alreadyDone ? "True, the MST already has all 5 edges it needs." : "False, keep going."}`,
        L.breakCheck!,
        { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] }
      );
      if (alreadyDone) {
        push("break", "The loop stops immediately, this edge (and any after it) is never examined.", L.breakStage!, { resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
        break;
      }
    } else {
      if (resultEdges.length >= targetEdges) {
        push(
          "Re-check the loop condition",
          `mstCount has reached ${resultEdges.length}, so the loop's "mstCount < 5" condition is now false. The loop ends here, edge ${e.from}-${e.to} and anything after it is never examined.`,
          L.loopHeader,
          { resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] }
        );
        break;
      }
      push(
        `Loop: next edge is ${e.from}-${e.to} (weight ${e.weight})`,
        "The loop condition holds (an edge remains and mstCount < 5), so this iteration begins.",
        L.loopHeader,
        { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] }
      );
      if (L.pickEdge) {
        push(`Fetch edge ${e.from}-${e.to}`, "The next edge (in sorted order) is read out.", L.pickEdge, { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
      }
      if (L.unpackUV) {
        push(`Unpack u = ${e.from}, v = ${e.to}`, "The edge's two endpoints are read out for the cycle check.", L.unpackUV, { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
      }
    }

    const compFrom = component[e.from];
    const compTo = component[e.to];
    const safe = compFrom !== compTo;

    push(
      `if (component[${e.from}] != component[${e.to}])`,
      `component[${e.from}] = ${compFrom}, component[${e.to}] = ${compTo}. ${safe ? "Different components, this edge is safe to add." : "Same component already, adding this edge would close a cycle, the if-body is skipped."}`,
      L.examine,
      { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: safe ? [...rejectedEdges] : [...rejectedEdges, key] }
    );

    if (safe) {
      merge(e.from, e.to);
      push(`merge(${e.from}, ${e.to})`, `Every node in ${e.from}'s component is relabeled to ${e.to}'s component, the two components become one.`, L.acceptUnite, { activeEdge: key, resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
      totalWeight += e.weight;
      resultEdges.push(key);
      push(`totalWeight += ${e.weight}`, `Running total weight = ${totalWeight}.`, L.acceptWeight, { resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
      push("mstCount++", `mstCount becomes ${resultEdges.length}.`, L.acceptCount, { resultEdges: [...resultEdges], rejectedEdges: [...rejectedEdges] });
    } else {
      rejectedEdges.push(key);
    }
  }

  push("Print the total MST weight", `${PRINT_VERB[lang]} the total weight: ${totalWeight}.`, L.print, { resultEdges }, String(totalWeight));
  if (L.methodEnd) {
    push("End of main()", "The method body is complete.", L.methodEnd, { resultEdges }, String(totalWeight));
  }
  if (PROGRAM_END[lang] && L.end) {
    push("End of Program", PROGRAM_END[lang]!, L.end, { resultEdges }, String(totalWeight));
  }

  return stages;
}

/* ================================================================
   PRIM'S ALGORITHM
   ================================================================ */

interface PrimLines {
  enterMain: number;
  declareN: number;
  declareAdj: number;
  initInMST: number;
  initKey: number;
  initParent: number;
  setKeyZero: number;
  declareTotalWeight: number;
  outerLoopHeader: number;
  declareUBest: number;
  pickLoopHeader: number;
  pickCond: number;
  pickUpdateBest: number;
  pickUpdateU: number;
  addToMST: number;
  addWeight: number;
  updateLoopHeader: number;
  updateCond: number;
  updateKey: number;
  updateParent: number;
  print: number;
  methodEnd?: number;
  end?: number;
}

const PRIM_LINES: Record<Language, PrimLines> = {
  c: {
    enterMain: 3,
    declareN: 4,
    declareAdj: 5,
    initInMST: 13,
    initKey: 14,
    initParent: 15,
    setKeyZero: 16,
    declareTotalWeight: 18,
    outerLoopHeader: 19,
    declareUBest: 20,
    pickLoopHeader: 21,
    pickCond: 22,
    pickUpdateBest: 23,
    pickUpdateU: 24,
    addToMST: 27,
    addWeight: 28,
    updateLoopHeader: 29,
    updateCond: 30,
    updateKey: 31,
    updateParent: 32,
    print: 36,
    end: 38,
  },
  cpp: {
    enterMain: 4,
    declareN: 5,
    declareAdj: 6,
    initInMST: 14,
    initKey: 15,
    initParent: 16,
    setKeyZero: 17,
    declareTotalWeight: 19,
    outerLoopHeader: 20,
    declareUBest: 21,
    pickLoopHeader: 22,
    pickCond: 23,
    pickUpdateBest: 24,
    pickUpdateU: 25,
    addToMST: 28,
    addWeight: 29,
    updateLoopHeader: 30,
    updateCond: 31,
    updateKey: 32,
    updateParent: 33,
    print: 37,
    end: 39,
  },
  java: {
    enterMain: 2,
    declareN: 3,
    declareAdj: 4,
    initInMST: 12,
    initKey: 13,
    initParent: 14,
    setKeyZero: 15,
    declareTotalWeight: 17,
    outerLoopHeader: 18,
    declareUBest: 19,
    pickLoopHeader: 20,
    pickCond: 21,
    pickUpdateBest: 22,
    pickUpdateU: 23,
    addToMST: 26,
    addWeight: 27,
    updateLoopHeader: 28,
    updateCond: 29,
    updateKey: 30,
    updateParent: 31,
    print: 35,
    methodEnd: 36,
    end: 37,
  },
  python: {
    enterMain: 32,
    declareN: 2,
    declareAdj: 3,
    initInMST: 11,
    initKey: 12,
    initParent: 13,
    setKeyZero: 14,
    declareTotalWeight: 16,
    outerLoopHeader: 17,
    declareUBest: 18,
    pickLoopHeader: 19,
    pickCond: 20,
    pickUpdateBest: 21,
    pickUpdateU: 22,
    addToMST: 23,
    addWeight: 24,
    updateLoopHeader: 25,
    updateCond: 26,
    updateKey: 27,
    updateParent: 28,
    print: 30,
    end: 30,
  },
};

export const primCode: Record<Language, string> = {
  c: `#include <stdio.h>

int main() {
    int n = 6;
    int adj[6][6] = {
        {0,4,2,0,0,0},
        {4,0,1,6,0,0},
        {2,1,0,8,9,0},
        {0,6,8,0,5,7},
        {0,0,9,5,0,3},
        {0,0,0,7,3,0}
    };
    int inMST[6] = {0,0,0,0,0,0};
    int key[6] = {1000,1000,1000,1000,1000,1000};
    int parent[6] = {-1,-1,-1,-1,-1,-1};
    key[0] = 0;

    int totalWeight = 0;
    for (int count = 0; count < 6; count++) {
        int u = -1, best = 1000;
        for (int v = 0; v < 6; v++) {
            if (!inMST[v] && key[v] < best) {
                best = key[v];
                u = v;
            }
        }
        inMST[u] = 1;
        totalWeight += best;
        for (int v = 0; v < 6; v++) {
            if (adj[u][v] && !inMST[v] && adj[u][v] < key[v]) {
                key[v] = adj[u][v];
                parent[v] = u;
            }
        }
    }
    printf("%d\\n", totalWeight);
    return 0;
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 6;
    int adj[6][6] = {
        {0,4,2,0,0,0},
        {4,0,1,6,0,0},
        {2,1,0,8,9,0},
        {0,6,8,0,5,7},
        {0,0,9,5,0,3},
        {0,0,0,7,3,0}
    };
    bool inMST[6] = {false,false,false,false,false,false};
    int key[6] = {1000,1000,1000,1000,1000,1000};
    int parent[6] = {-1,-1,-1,-1,-1,-1};
    key[0] = 0;

    int totalWeight = 0;
    for (int count = 0; count < n; count++) {
        int u = -1, best = 1000;
        for (int v = 0; v < n; v++) {
            if (!inMST[v] && key[v] < best) {
                best = key[v];
                u = v;
            }
        }
        inMST[u] = true;
        totalWeight += best;
        for (int v = 0; v < n; v++) {
            if (adj[u][v] && !inMST[v] && adj[u][v] < key[v]) {
                key[v] = adj[u][v];
                parent[v] = u;
            }
        }
    }
    cout << totalWeight << endl;
    return 0;
}`,
  java: `public class Main {
    public static void main(String[] args) {
        int n = 6;
        int[][] adj = {
            {0,4,2,0,0,0},
            {4,0,1,6,0,0},
            {2,1,0,8,9,0},
            {0,6,8,0,5,7},
            {0,0,9,5,0,3},
            {0,0,0,7,3,0}
        };
        boolean[] inMST = new boolean[6];
        int[] key = {1000,1000,1000,1000,1000,1000};
        int[] parent = {-1,-1,-1,-1,-1,-1};
        key[0] = 0;

        int totalWeight = 0;
        for (int count = 0; count < n; count++) {
            int u = -1, best = 1000;
            for (int v = 0; v < n; v++) {
                if (!inMST[v] && key[v] < best) {
                    best = key[v];
                    u = v;
                }
            }
            inMST[u] = true;
            totalWeight += best;
            for (int v = 0; v < n; v++) {
                if (adj[u][v] != 0 && !inMST[v] && adj[u][v] < key[v]) {
                    key[v] = adj[u][v];
                    parent[v] = u;
                }
            }
        }
        System.out.println(totalWeight);
    }
}`,
  python: `def main():
    n = 6
    adj = [
        [0,4,2,0,0,0],
        [4,0,1,6,0,0],
        [2,1,0,8,9,0],
        [0,6,8,0,5,7],
        [0,0,9,5,0,3],
        [0,0,0,7,3,0],
    ]
    in_mst = [False] * 6
    key = [1000] * 6
    parent = [-1] * 6
    key[0] = 0

    total_weight = 0
    for _ in range(n):
        u, best = -1, 1000
        for v in range(n):
            if not in_mst[v] and key[v] < best:
                best = key[v]
                u = v
        in_mst[u] = True
        total_weight += best
        for v in range(n):
            if adj[u][v] and not in_mst[v] and adj[u][v] < key[v]:
                key[v] = adj[u][v]
                parent[v] = u

    print(total_weight)

main()`,
};

export function buildPrimTrace(lang: Language): PipelineStage[] {
  const L = PRIM_LINES[lang];
  const stages: PipelineStage[] = [];
  const push = (label: string, detail: string, line: number, g: Partial<GraphState> = {}, output?: string) =>
    stages.push(gstage(label, detail, line, baseGraph(g), output));

  push("Write Source Code", WRITE_SOURCE[lang], 1);
  push("Enter main()", ENTER_MAIN[lang], L.enterMain);
  push("Declare n", "n = 6, the number of nodes in the graph.", L.declareN);
  push(
    "Declare the adjacency matrix",
    "adj[u][v] holds the weight of the edge between u and v (0 means no edge). This 6x6 matrix is the complete graph: every row/column pair gives one edge's weight.",
    L.declareAdj
  );
  push("Declare inMST[]", "inMST[v] tracks whether node v has already joined the growing tree, all start false.", L.initInMST);
  push("Declare key[]", "key[v] is the cheapest known edge weight connecting v to the tree so far, all start at infinity (1000, a stand-in 'infinity' here).", L.initKey);
  push("Declare parent[]", "parent[v] records which node v would be connected through if v is added next, all start at -1 (none).", L.initParent);
  push("key[A] = 0", "Node A is the arbitrary starting point: its key is set to 0 so it's guaranteed to be picked first.", L.setKeyZero, { visitedNodes: [] });
  push("Declare totalWeight", "totalWeight accumulates the MST's total edge weight as nodes are added, starts at 0.", L.declareTotalWeight);

  const adjacency: Record<string, Record<string, number>> = {};
  for (const n of NODES) adjacency[n.id] = {};
  for (const e of EDGES) {
    adjacency[e.from][e.to] = e.weight;
    adjacency[e.to][e.from] = e.weight;
  }

  const inMST = new Set<string>();
  const key: Record<string, number> = Object.fromEntries(NODES.map((n) => [n.id, Infinity]));
  const parentOf: Record<string, string | null> = Object.fromEntries(NODES.map((n) => [n.id, null]));
  key["A"] = 0;

  const resultEdges: string[] = [];
  let totalWeight = 0;

  for (let count = 0; count < NODES.length; count++) {
    push(
      `Outer loop: count = ${count}`,
      `count = ${count}, still fewer than ${NODES.length} nodes in the tree, so another node must be picked.`,
      L.outerLoopHeader,
      { visitedNodes: [...inMST], resultEdges: [...resultEdges] }
    );
    push("Declare u = -1, best = infinity", "u will hold the chosen node this round; best tracks the smallest key seen so far while scanning.", L.declareUBest, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });

    let u: string | null = null;
    let best = Infinity;
    for (const n of NODES) {
      const v = n.id;
      push(`Inner loop (pick min): v = ${v}`, `Checking whether ${v} could be the next node to add.`, L.pickLoopHeader, { visitedNodes: [...inMST], resultEdges: [...resultEdges], activeEdge: undefined });
      const eligible = !inMST.has(v) && key[v] < best;
      push(
        `if (!inMST[${v}] && key[${v}] < best)`,
        `inMST[${v}] = ${inMST.has(v)}, key[${v}] = ${key[v] === Infinity ? "infinity" : key[v]}, best so far = ${best === Infinity ? "infinity" : best}. ${eligible ? "True, this is the new best candidate." : "False, skip this node."}`,
        L.pickCond,
        { visitedNodes: [...inMST], resultEdges: [...resultEdges] }
      );
      if (eligible) {
        best = key[v];
        push(`best = key[${v}] = ${best}`, `${v} is now the cheapest candidate found so far.`, L.pickUpdateBest, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });
        u = v;
        push(`u = ${v}`, `${v} becomes the tentative choice for this round.`, L.pickUpdateU, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });
      }
    }
    if (u === null) break;

    inMST.add(u);
    const edgeKey = parentOf[u] ? `${parentOf[u]}-${u}` : undefined;
    push(
      `inMST[${u}] = true`,
      parentOf[u] ? `${u} has the smallest key (${best}) among nodes not yet in the tree, reached via edge ${parentOf[u]}-${u}. It joins the MST.` : `${u} is the starting node, added with key 0 to kick things off.`,
      L.addToMST,
      { visitedNodes: [...inMST], resultEdges: [...resultEdges], activeEdge: edgeKey }
    );
    totalWeight += best;
    if (edgeKey) resultEdges.push(edgeKey);
    push(`totalWeight += ${best}`, `Running total weight = ${totalWeight}.`, L.addWeight, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });

    for (const n of NODES) {
      const v = n.id;
      push(`Inner loop (update keys): v = ${v}`, `Checking whether the edge ${u}-${v} improves ${v}'s current best-known connection to the tree.`, L.updateLoopHeader, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });
      const w = adjacency[u][v];
      const improves = !!w && !inMST.has(v) && w < key[v];
      push(
        `if (adj[${u}][${v}] && !inMST[${v}] && adj[${u}][${v}] < key[${v}])`,
        `adj[${u}][${v}] = ${w ?? 0}${w ? "" : " (no edge)"}, inMST[${v}] = ${inMST.has(v)}, key[${v}] = ${key[v] === Infinity ? "infinity" : key[v]}. ${improves ? "True, this edge beats v's current best." : "False, no improvement, skip."}`,
        L.updateCond,
        { visitedNodes: [...inMST], resultEdges: [...resultEdges] }
      );
      if (improves) {
        key[v] = w;
        push(`key[${v}] = ${w}`, `${v}'s cheapest known connection is now ${w} (via ${u}).`, L.updateKey, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });
        parentOf[v] = u;
        push(`parent[${v}] = ${u}`, `If ${v} is added next, it will be through node ${u}.`, L.updateParent, { visitedNodes: [...inMST], resultEdges: [...resultEdges] });
      }
    }
  }

  push("Print the total MST weight", `${PRINT_VERB[lang]} the total weight: ${totalWeight}.`, L.print, { visitedNodes: [...inMST], resultEdges }, String(totalWeight));
  if (L.methodEnd) {
    push("End of main()", "The method body is complete.", L.methodEnd, { visitedNodes: [...inMST], resultEdges }, String(totalWeight));
  }
  if (PROGRAM_END[lang] && L.end) {
    stages.push(gstage("End of Program", PROGRAM_END[lang]!, L.end, baseGraph({ visitedNodes: [...inMST], resultEdges }), String(totalWeight)));
  }

  return stages;
}

/* ================================================================
   DISPATCHER
   ================================================================ */

export type MstAlgorithm = "prim" | "kruskal";

export function mstCode(lang: Language, algo: MstAlgorithm): string {
  return algo === "prim" ? primCode[lang] : kruskalCode[lang];
}

export function buildMstTrace(lang: Language, algo: MstAlgorithm): PipelineStage[] {
  return algo === "prim" ? buildPrimTrace(lang) : buildKruskalTrace(lang);
}
