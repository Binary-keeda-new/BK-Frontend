import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const bfsQuiz: QuizQuestion[] = [
  {
    question: "What data structure does BFS use to decide which node to visit next, and why?",
    options: [
      "A queue (FIFO): the node discovered earliest (closest to the source, in an earlier level) is explored first, which is exactly what guarantees level-by-level order",
      "A stack (LIFO): the most recently discovered node is explored first",
      "A priority queue ordered by node label",
      "BFS doesn't need any auxiliary structure, just recursion",
    ],
    answerIndex: 0,
    explanation: "FIFO order is the entire mechanism behind breadth-first traversal, nodes are processed in the exact order they were discovered, so every node at distance d from the source is visited before any node at distance d+1.",
  },
  {
    question: "Why does BFS mark a node as visited the moment it's ENQUEUED, rather than waiting until it's DEQUEUED?",
    options: [
      "If marking were delayed, the same node could be discovered again through a second path before it's dequeued, and get enqueued twice, wasting work and potentially breaking the level-by-level guarantee",
      "It doesn't matter, both choices behave identically",
      "Marking on dequeue is actually required for correctness",
      "Enqueue-time marking is only a performance optimization, not a correctness requirement",
    ],
    answerIndex: 0,
    explanation: "A node can be reachable from multiple just-dequeued neighbors in the same level; marking it visited as soon as it's enqueued prevents it from being queued more than once.",
  },
  {
    question: "On the example graph (A-B, A-C, B-C, B-D, C-D, C-E, D-E, D-F, E-F), what order does BFS starting from A visit the nodes in?",
    options: ["A, B, C, D, E, F", "A, C, B, E, D, F", "A, B, D, F, C, E", "A, B, C, E, D, F"],
    answerIndex: 0,
    explanation: "Level 0 is just A. Level 1 (A's neighbors) is B, C. Level 2 (reachable only through B or C) is D, E. Level 3 is F. Visiting level by level gives A, B, C, D, E, F.",
  },
  {
    question: "Why does BFS find the SHORTEST path (fewest edges) in an unweighted graph, while DFS does not?",
    options: [
      "BFS explores all nodes at distance d before any node at distance d+1, so the first time a node is reached is guaranteed to be via a shortest path; DFS can stumble down a long path before ever trying a shorter one",
      "BFS is simply a faster algorithm than DFS",
      "DFS cannot visit every node in the graph",
      "Both find the shortest path equally well, there is no real difference",
    ],
    answerIndex: 0,
    explanation: "The level-by-level guarantee is precisely a shortest-path guarantee in terms of edge count: by the time a node is first discovered, no shorter route to it could possibly exist.",
  },
  {
    question: "What is the time complexity of BFS, and why?",
    options: [
      "O(V + E): every vertex is enqueued and dequeued exactly once (O(V)), and every edge is examined exactly once (or twice for an undirected graph) while scanning neighbors (O(E))",
      "O(V^2), because every pair of vertices must be compared",
      "O(E^2), because every edge is checked against every other edge",
      "O(log V), the same as a balanced binary search",
    ],
    answerIndex: 0,
    explanation: "Each vertex contributes O(1) queue operations, and each edge is inspected a constant number of times total across the whole run, giving a bound linear in the graph's size.",
  },
  {
    question: "Which of these is NOT a typical application of BFS?",
    options: [
      "Finding a topological order of a directed acyclic graph",
      "Finding the shortest path (fewest hops) between two nodes in an unweighted graph",
      "Finding all nodes reachable from a source (connected components)",
      "Crawling a website level by level, or computing 'degrees of separation' in a social network",
    ],
    answerIndex: 0,
    explanation: "Topological sort is a DFS-based algorithm (see the dedicated Topological Sort card), not typically a BFS one; the other three are classic, textbook BFS use cases.",
  },
  {
    question: "What is BFS's space complexity, and what dominates it?",
    options: [
      "O(V): the visited set needs one entry per vertex, and the queue can hold up to one entire 'frontier' level, which in the worst case (a very wide graph) is O(V) nodes",
      "O(1), BFS uses no extra memory beyond the graph itself",
      "O(E), dominated by storing every edge in the queue",
      "O(V log V), dominated by sorting the queue",
    ],
    answerIndex: 0,
    explanation: "The queue never holds more than the nodes of the widest level still being processed, and the visited set tracks every vertex once, both bounded by the number of vertices.",
  },
];

export const dfsQuiz: QuizQuestion[] = [
  {
    question: "What mechanism does DFS use to go 'as deep as possible before backtracking'?",
    options: [
      "A stack, either explicit or the implicit call stack via recursion: the most recently discovered, not-yet-fully-explored node is always the next one continued into",
      "A queue, identical to BFS",
      "A priority queue ordered by distance from the source",
      "DFS visits nodes in a fixed order with no auxiliary structure at all",
    ],
    answerIndex: 0,
    explanation: "LIFO order (a stack, or recursion's call stack) is what makes DFS dive down one path fully before trying the next one, the opposite of BFS's FIFO level-by-level behavior.",
  },
  {
    question: "On the example graph, exploring neighbors in reverse-alphabetical order at each node, what order does DFS starting from A visit the nodes in?",
    options: ["A, C, E, F, D, B", "A, B, C, D, E, F", "A, C, B, D, E, F", "A, F, E, D, C, B"],
    answerIndex: 0,
    explanation: "A -> C (A's last neighbor first) -> E (C's last unvisited neighbor) -> F -> D (backtracking through F's only unvisited option) -> finally B, once everything else is exhausted.",
  },
  {
    question: "On the SAME graph from the SAME start node A, BFS visits A, B, C, D, E, F while this DFS visits A, C, E, F, D, B. What does this contrast demonstrate?",
    options: [
      "The two algorithms can produce completely different visit orders on the identical graph, BFS spreads outward level by level while DFS commits to one path as deep as it goes before backtracking",
      "One of the two orders must be a mistake, since they should always match",
      "BFS and DFS always visit nodes in the same relative order, just starting from different ends",
      "The difference only appears on graphs with cycles",
    ],
    answerIndex: 0,
    explanation: "This is the central teaching point: identical input, identical start node, completely different traversal order, because the underlying data structure (queue vs stack) controls which 'frontier' node is explored next.",
  },
  {
    question: "Why can DFS's space usage, in the worst case, also be O(V), same as BFS, even though it uses a stack instead of a 'wide' queue?",
    options: [
      "A long, skinny graph (effectively a single chain) forces the recursion/stack depth to grow to V before any backtracking happens, so the stack can hold nearly every vertex at once in that case",
      "DFS never uses more than O(1) extra space, regardless of graph shape",
      "DFS always uses less space than BFS on every graph",
      "The visited set is not needed in DFS, only in BFS",
    ],
    answerIndex: 0,
    explanation: "BFS's queue is bounded by the widest LEVEL of the graph; DFS's stack is bounded by the longest PATH explored before backtracking, both can reach O(V) depending on the graph's shape.",
  },
  {
    question: "Which of these problems is DFS naturally suited for, where BFS is NOT the typical choice?",
    options: [
      "Detecting a cycle in a graph, and computing a topological order of a DAG",
      "Finding the shortest path (fewest edges) between two nodes",
      "Finding every node at exactly distance 2 from a source",
      "Processing nodes strictly level by level",
    ],
    answerIndex: 0,
    explanation: "Cycle detection and topological sort both rely on tracking a node's position in the CURRENT recursion path (the classic 'white/gray/black' or 'on-stack' coloring), a natural fit for DFS's stack-based structure.",
  },
  {
    question: "What is DFS's time complexity, and why does it match BFS's?",
    options: [
      "O(V + E): just like BFS, every vertex is visited once (O(V)) and every edge is examined once while looking for the next unvisited neighbor (O(E))",
      "O(V!), because DFS tries every possible ordering of vertices",
      "O(V^2), because every vertex is compared against every other vertex",
      "O(1), DFS runs in constant time regardless of graph size",
    ],
    answerIndex: 0,
    explanation: "Both algorithms do the same fundamental work, visit every vertex once and inspect every edge once, they just differ in the ORDER that work happens in, not the total amount of it.",
  },
  {
    question: "Why is DFS, not BFS, the natural fit for solving a maze or puzzle via backtracking?",
    options: [
      "DFS commits fully to one path, and backtracking (undoing the most recent choice when it fails) is exactly what popping the top of a stack naturally does",
      "BFS cannot be implemented for mazes at all",
      "DFS always finds the shortest solution, which mazes require",
      "Backtracking is unrelated to either traversal algorithm",
    ],
    answerIndex: 0,
    explanation: "Backtracking search is essentially DFS with the ability to abandon a path and pop back to the most recent decision point, a direct match for how a stack (or recursion) already behaves.",
  },
];

export const topologicalSortQuiz: QuizQuestion[] = [
  {
    question: "What does a topological sort of a directed graph produce?",
    options: [
      "An ordering of all vertices such that for every directed edge u -> v, u appears before v in the ordering",
      "The shortest path between every pair of vertices",
      "A sorted (ascending) list of the vertices' labels",
      "A spanning tree of the graph with minimum total weight",
    ],
    answerIndex: 0,
    explanation: "A topological order is precisely a linear arrangement that respects every directed dependency/precedence edge in the graph.",
  },
  {
    question: "Why must the graph be a DAG (Directed Acyclic Graph) for a topological sort to exist?",
    options: [
      "A cycle like A -> B -> C -> A would require A before B, B before C, AND C before A simultaneously, an impossible ordering to satisfy all at once",
      "Topological sort technically works on cyclic graphs too, just more slowly",
      "It must be directed, but cycles are actually fine as long as the graph is connected",
      "DAGs are required only for performance reasons, not correctness",
    ],
    answerIndex: 0,
    explanation: "Any cycle creates a contradictory chain of 'before' requirements that no linear ordering can satisfy, so a valid topological order simply does not exist for a graph containing one.",
  },
  {
    question: "In the DFS-based algorithm, when is a vertex added to the result, and in what order relative to DFS finishing times?",
    options: [
      "A vertex is recorded when its DFS call FINISHES (all its descendants are already fully processed), and the final answer is this finishing sequence REVERSED",
      "A vertex is recorded the moment it is first visited, in that exact order",
      "Vertices are recorded in finishing order, with no reversal needed",
      "The algorithm sorts vertices alphabetically after running DFS",
    ],
    answerIndex: 0,
    explanation: "A vertex only finishes after everything reachable from it has finished, so it finishes AFTER its dependents; reversing the finish order puts each vertex BEFORE everything it points to, exactly the required property.",
  },
  {
    question: "For the prerequisite DAG (Intro -> Data Structures, Intro -> Discrete Math, Data Structures -> Algorithms, Discrete Math -> Algorithms, Algorithms -> Capstone), DFS produces the finishing order Capstone, Algorithms, Data Structures, Discrete Math, Intro. What is the resulting topological order?",
    options: [
      "Intro, Discrete Math, Data Structures, Algorithms, Capstone",
      "Capstone, Algorithms, Data Structures, Discrete Math, Intro",
      "Intro, Data Structures, Discrete Math, Algorithms, Capstone",
      "Algorithms, Capstone, Intro, Data Structures, Discrete Math",
    ],
    answerIndex: 0,
    explanation: "Reversing the finishing order Capstone, Algorithms, Data Structures, Discrete Math, Intro gives Intro, Discrete Math, Data Structures, Algorithms, Capstone, every prerequisite edge points forward in this order.",
  },
  {
    question: "Is a DAG's topological order always unique?",
    options: [
      "No, whenever two vertices have no path between them (like Data Structures and Discrete Math here), either relative order is valid, so most DAGs admit multiple correct topological orders",
      "Yes, every DAG has exactly one valid topological order",
      "No, but only graphs with a single vertex have more than one valid order",
      "Uniqueness depends only on the number of edges, not the structure",
    ],
    answerIndex: 0,
    explanation: "Data Structures and Discrete Math are independent of each other (no edge or path between them in either direction), so swapping their positions still satisfies every prerequisite edge, both orders are valid.",
  },
  {
    question: "What is the time complexity of topological sort, and why?",
    options: [
      "O(V + E), because it's built directly on top of a single DFS traversal, which already costs O(V + E)",
      "O(V^2), because every vertex must be compared to every other vertex to determine order",
      "O(E log E), dominated by sorting the edge list",
      "O(2^V), because every possible ordering must be checked",
    ],
    answerIndex: 0,
    explanation: "No extra traversal is needed beyond the one DFS pass that records finishing order, so the complexity is identical to DFS's own O(V + E).",
  },
  {
    question: "Which of these is NOT a typical real-world application of topological sort?",
    options: [
      "Finding the shortest route between two cities on a road map",
      "A package manager installing dependencies before the packages that need them",
      "A build system compiling files in an order that respects #include/import dependencies",
      "A spreadsheet recalculating formula cells in an order that respects which cells depend on which",
    ],
    answerIndex: 0,
    explanation: "Shortest-path problems are solved by BFS (unweighted) or Dijkstra's/Bellman-Ford (weighted), not topological sort; the other three are all genuine 'do X before Y' dependency-ordering problems.",
  },
];

export const graphConceptsQuiz: QuizQuestion[] = [
  {
    question: "What are the two fundamental building blocks of a graph?",
    options: [
      "Vertices (nodes) and edges (connections between them)",
      "Rows and columns",
      "Parents and children",
      "Keys and values",
    ],
    answerIndex: 0,
    explanation: "Every graph is just a set of vertices plus a set of edges describing which pairs of vertices are connected, everything else (trees, networks, maps) is built from these two ideas.",
  },
  {
    question: "A tree is sometimes described as \"a special kind of graph.\" What restrictions does a tree add that a general graph doesn't have?",
    options: [
      "A tree must be connected, acyclic (no cycles), and have exactly one path between any two nodes; a general graph can be disconnected, can contain cycles, and can have multiple paths between two nodes",
      "A tree must have exactly one root; graphs can't have any root at all",
      "A tree can only store numbers; a graph can store anything",
      "There's no real difference, they're the same thing with different names",
    ],
    answerIndex: 0,
    explanation: "Every tree is a graph, but not every graph is a tree, a graph only becomes a tree once you add the connected + acyclic + unique-path constraints.",
  },
  {
    question: "What's the difference between a directed and an undirected graph?",
    options: [
      "A directed edge only lets you travel one way (A -> B doesn't imply B -> A); an undirected edge can be traveled in either direction",
      "A directed graph has more vertices than an undirected one",
      "An undirected graph cannot contain cycles",
      "A directed graph cannot be weighted",
    ],
    answerIndex: 0,
    explanation: "Think one-way streets (directed) vs. two-way streets (undirected): a one-way street from A to B doesn't let you drive from B back to A along that same street.",
  },
  {
    question: "What does it mean for a graph to be \"weighted\"?",
    options: [
      "Each edge carries a number (a cost, distance, or weight), not just a yes/no connection",
      "Each vertex carries a number",
      "The graph has more edges than vertices",
      "The graph must be directed",
    ],
    answerIndex: 0,
    explanation: "An unweighted edge just says 'these two are connected'; a weighted edge says 'these two are connected, and here's the cost of using that connection' (e.g. road distance, flight price).",
  },
  {
    question: "What is the \"degree\" of a vertex in an undirected graph?",
    options: [
      "The number of edges touching it (how many neighbors it has)",
      "Its distance from the root",
      "The number of vertices in the whole graph",
      "Always exactly 2",
    ],
    answerIndex: 0,
    explanation: "A vertex with degree 0 is isolated (no connections at all); in a directed graph this splits into in-degree (incoming edges) and out-degree (outgoing edges) separately.",
  },
  {
    question: "What does it mean for a graph to be \"connected\"?",
    options: [
      "There is a path between every pair of vertices, you can reach any vertex from any other vertex by following edges",
      "Every vertex has the same degree",
      "The graph has no cycles",
      "Every vertex is directly connected to every other vertex",
    ],
    answerIndex: 0,
    explanation: "A connected graph has no 'islands'; a disconnected graph splits into two or more separate components with no edges between them.",
  },
  {
    question: "An Adjacency Matrix and an Adjacency List both represent the same graph information. What's the core tradeoff between them?",
    options: [
      "A matrix gives O(1) edge-existence lookup but always costs O(V^2) space; a list costs only O(V + E) space (better for sparse graphs) but checking a specific edge costs O(degree)",
      "A matrix is always faster and always smaller",
      "A list cannot represent weighted graphs",
      "They store completely different information, not the same graph",
    ],
    answerIndex: 0,
    explanation: "This space-vs-lookup-speed tradeoff is exactly why both representations exist, see the dedicated Adjacency Matrix and Adjacency List cards for the full comparison.",
  },
  {
    question: "Which of these is NOT a typical real-world application of a graph?",
    options: [
      "Storing a single sorted list of numbers for binary search",
      "A road network, where intersections are vertices and roads are weighted edges (for GPS shortest-path routing)",
      "A social network, where people are vertices and friendships are edges",
      "A build system or package manager's dependency graph, where an edge means 'depends on'",
    ],
    answerIndex: 0,
    explanation: "A single sorted array is just a linear structure, no vertices/edges relationship involved; the other three are all textbook graph applications.",
  },
  {
    question: "Why can't the web (pages connected by hyperlinks) be modeled as a tree?",
    options: [
      "Pages routinely link back to earlier pages and to each other in cycles, and a page can be reached via many different link paths, violating a tree's 'exactly one path' and 'acyclic' requirements",
      "The web has too many pages for any graph to represent",
      "Hyperlinks are never directed",
      "A tree cannot have more than one root page",
    ],
    answerIndex: 0,
    explanation: "The web is a huge directed graph (a link from A to B doesn't imply a link back), full of cycles, which is exactly why it needs graph algorithms (like PageRank) rather than tree algorithms.",
  },
];

export const adjacencyMatrixQuiz: QuizQuestion[] = [
  {
    question: "In an adjacency matrix for an n-vertex graph, what does cell matrix[i][j] represent?",
    options: [
      "Whether (or how heavily) vertex i is connected to vertex j: typically 1 (or a weight) if an edge exists from i to j, 0 otherwise",
      "The degree of vertex i",
      "The shortest path length between i and j",
      "The total number of vertices in the graph",
    ],
    answerIndex: 0,
    explanation: "The matrix is just a direct lookup table: row i, column j tells you everything about a potential edge from i to j in O(1).",
  },
  {
    question: "Why is an adjacency matrix for an UNDIRECTED graph always symmetric (matrix[i][j] == matrix[j][i])?",
    options: [
      "Because an undirected edge between i and j can be traveled in both directions, so the connection is recorded identically from both i's row and j's row",
      "It isn't always symmetric, that's only true for trees",
      "Because undirected graphs can't have weights",
      "Symmetry is just a storage optimization, not a real property of the graph",
    ],
    answerIndex: 0,
    explanation: "A directed graph's matrix is generally NOT symmetric, since an edge A->B doesn't imply B->A, matrix[A][B] could be 1 while matrix[B][A] is 0.",
  },
  {
    question: "A graph has 1000 vertices but only 50 edges. How many cells does its adjacency matrix allocate, and why is this wasteful?",
    options: [
      "1,000,000 cells (1000 x 1000), regardless of how few edges actually exist, since the matrix's size depends only on V, not E",
      "50 cells, one per edge",
      "1000 cells, one per vertex",
      "The matrix automatically shrinks to fit only the real edges",
    ],
    answerIndex: 0,
    explanation: "This is the matrix's core weakness: O(V^2) space is paid upfront no matter how sparse the graph actually is, 999,950 of those cells would just be 0 in this example.",
  },
  {
    question: "What is the main ADVANTAGE of an adjacency matrix over an adjacency list?",
    options: [
      "Checking whether a specific edge (u, v) exists is O(1), just read matrix[u][v] directly, no searching required",
      "It always uses less memory",
      "It's the only representation that supports weighted edges",
      "It's the only representation that works for directed graphs",
    ],
    answerIndex: 0,
    explanation: "An adjacency list has to scan through a vertex's neighbor list to check for one specific edge, O(degree); the matrix skips straight to the answer.",
  },
  {
    question: "For which kind of graph does an adjacency matrix make the most sense?",
    options: [
      "A small or DENSE graph (lots of edges relative to the number of vertices), or an algorithm that needs frequent O(1) edge lookups",
      "A huge, sparse graph like a real-world road network",
      "A graph with millions of vertices and very few edges",
      "It is never a good choice, adjacency lists are always better",
    ],
    answerIndex: 0,
    explanation: "When E is close to V^2 (dense), the matrix's O(V^2) space isn't much worse than an adjacency list's O(V+E) anyway, and you get O(1) lookups for free.",
  },
];

export const adjacencyListQuiz: QuizQuestion[] = [
  {
    question: "In an adjacency list representation, what is stored at list[i]?",
    options: [
      "Every neighbor of vertex i (and the edge weight too, if the graph is weighted)",
      "The total number of vertices in the graph",
      "A full row of 0s and 1s, one per other vertex",
      "Only the single closest neighbor of vertex i",
    ],
    answerIndex: 0,
    explanation: "Instead of a fixed-size row for every possible neighbor (matrix-style), each vertex just keeps a short list of its ACTUAL neighbors.",
  },
  {
    question: "Why does an adjacency list cost O(V + E) space instead of O(V^2)?",
    options: [
      "Each edge contributes exactly 1 list entry (directed) or 2 (undirected, one per endpoint), so total entries are proportional to E, plus O(V) for the array of list heads, one per vertex",
      "It's a fixed rule with no real derivation, lists are just defined to be O(V + E)",
      "Because lists never store weighted edges",
      "Because V is always much smaller than E",
    ],
    answerIndex: 0,
    explanation: "This is the direct payoff for sparse graphs: a graph with 1000 vertices and only 50 edges costs roughly 1000 + 100 = 1100 units of space in a list, versus 1,000,000 in a matrix.",
  },
  {
    question: "What is the cost of checking whether a specific edge (u, v) exists, using an adjacency list?",
    options: [
      "O(degree(u)): you must scan through u's neighbor list looking for v, there's no direct O(1) lookup like a matrix has",
      "O(1), identical to a matrix",
      "O(V), you must scan every vertex in the graph",
      "O(log V), since the list is always kept sorted",
    ],
    answerIndex: 0,
    explanation: "This is the list's main weakness relative to a matrix, a vertex with a long neighbor list takes proportionally longer to search for one specific edge.",
  },
  {
    question: "For a sparse, large-scale graph like a road network or a social network, which representation is almost always preferred, and why?",
    options: [
      "Adjacency list, because the graph has relatively few edges per vertex, so O(V+E) space is far smaller than O(V^2), and most real graph algorithms (BFS, DFS, Dijkstra) only ever need to iterate a vertex's actual neighbors anyway",
      "Adjacency matrix, because O(1) lookups are always worth the extra memory",
      "Neither, these graphs require a completely different structure",
      "It doesn't matter, both use the same amount of memory in practice",
    ],
    answerIndex: 0,
    explanation: "Real-world graphs (roads, social networks, the web) are almost always sparse (E is much closer to V than to V^2), which is exactly the regime where adjacency lists win decisively.",
  },
  {
    question: "When might an adjacency MATRIX still be the better choice, despite its O(V^2) space cost?",
    options: [
      "For small or dense graphs, or for algorithms (like Floyd-Warshall) that repeatedly need direct O(1) edge-weight lookups between arbitrary pairs of vertices",
      "Never, adjacency lists are strictly better in every situation",
      "Only when the graph has zero edges",
      "Only for undirected graphs, matrices cannot represent directed graphs",
    ],
    answerIndex: 0,
    explanation: "The right choice always depends on the graph's density and what the algorithm needs most: raw lookup speed (matrix) or memory efficiency on a sparse graph (list).",
  },
];
