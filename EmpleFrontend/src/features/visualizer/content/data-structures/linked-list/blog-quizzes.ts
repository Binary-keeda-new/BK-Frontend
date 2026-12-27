import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const singlyLinkedListQuiz: QuizQuestion[] = [
  {
    question: "In a singly linked list, each node contains:",
    options: [
      "Data, and a pointer to the next node",
      "Data, and pointers to both the next and previous nodes",
      "Only data, no pointers at all",
      "Data, and a pointer back to the head node",
    ],
    answerIndex: 0,
    explanation: "A singly linked node is the simplest possible: one data field, one forward link.",
  },
  {
    question: "What does the `next` pointer of the LAST node in a (non-circular) singly linked list store?",
    options: [
      "NULL",
      "The address of the first node",
      "Its own address",
      "Garbage, it is never initialized",
    ],
    answerIndex: 0,
    explanation: "NULL is what marks the end of the list during traversal, `while (curr != NULL)`.",
  },
  {
    question: "What is the time complexity of inserting a new node at the BEGINNING of a singly linked list?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
    answerIndex: 0,
    explanation: "Only the head pointer and the new node's `next` need updating, no traversal required.",
  },
  {
    question:
      "With only a head pointer (no tail pointer), what is the time complexity of inserting a new node at the END of a singly linked list?",
    options: [
      "O(n), the whole list must be walked to reach the last node",
      "O(1)",
      "O(log n)",
      "O(n^2)",
    ],
    answerIndex: 0,
    explanation: "Without a tail reference, the only way to find the last node is to follow `next` until it is NULL.",
  },
  {
    question: "Why can't a singly linked list be traversed backward, from the current node to the previous one?",
    options: [
      "Each node only stores a pointer to the next node, there is no link back to the previous one",
      "It is technically possible, but forbidden by convention",
      "Backward traversal requires sorting the list first",
      "Linked lists do not support traversal at all",
    ],
    answerIndex: 0,
    explanation: "Without a `prev` pointer, the only way back is to restart from the head and walk forward again.",
  },
];

export const doublyLinkedListQuiz: QuizQuestion[] = [
  {
    question: "Each node of a doubly linked list contains:",
    options: [
      "Data, a pointer to the next node, and a pointer to the previous node",
      "Data and only a next pointer",
      "Data and only a prev pointer",
      "Two data fields and no pointers",
    ],
    answerIndex: 0,
    explanation: "The extra `prev` pointer is exactly what enables backward traversal.",
  },
  {
    question: "Compared to a singly linked list, what is the main memory cost of a doubly linked list?",
    options: [
      "One extra pointer (prev) per node",
      "Double the data storage per node",
      "A separate array stored alongside it",
      "No extra cost, they use identical memory",
    ],
    answerIndex: 0,
    explanation: "Every node pays for one additional pointer field, a real but modest overhead.",
  },
  {
    question:
      "Given a direct pointer to a node (not the head), what advantage does a doubly linked list have when DELETING it?",
    options: [
      "Its predecessor can be reached directly via `prev`, so no separate search for it is needed",
      "Deletion is not possible in a doubly linked list",
      "It must still traverse from the head to find the previous node",
      "Doubly linked lists cannot delete nodes in the middle",
    ],
    answerIndex: 0,
    explanation: "This is the single biggest practical reason to pay for the extra pointer, O(1) deletion given the node itself.",
  },
  {
    question: "In a (non-circular) doubly linked list, what are the head's `prev` and the tail's `next` set to?",
    options: [
      "Both NULL",
      "Both point to each other (that would make it circular)",
      "Both point to the head",
      "They are left undefined",
    ],
    answerIndex: 0,
    explanation: "NULL at both ends is what marks the two boundaries of a linear doubly linked list.",
  },
  {
    question:
      "Which use case specifically benefits from a doubly linked list's two-way traversal?",
    options: [
      "A browser's back/forward history navigation",
      "Storing a fixed lookup table of constants",
      "A single forward-only producer/consumer queue",
      "Sorting an array in place",
    ],
    answerIndex: 0,
    explanation: "Moving back and forward through history is a direct match for walking `prev`/`next` in either direction.",
  },
];

export const circularLinkedListQuiz: QuizQuestion[] = [
  {
    question: "What distinguishes a circular linked list from a standard linear linked list?",
    options: [
      "The last node's `next` pointer points back to the head node instead of NULL",
      "Every node has two `next` pointers",
      "It can only store numeric data",
      "It cannot be traversed at all",
    ],
    answerIndex: 0,
    explanation: "That one link turns a straight chain into a loop, there's no NULL terminator anywhere.",
  },
  {
    question: "What is a key risk when writing traversal code for a circular linked list?",
    options: [
      "An infinite loop, if the stopping condition checks for NULL instead of a return to the head",
      "The list can only ever hold one element",
      "It automatically sorts itself on every traversal",
      "It uses twice the memory of a linear list",
    ],
    answerIndex: 0,
    explanation: "Since `next` is never NULL, the loop must instead stop when it revisits the starting node.",
  },
  {
    question: "Which scheduling scenario is a classic application of a circular linked list?",
    options: [
      "Round-robin CPU scheduling, cycling through processes in a fixed order",
      "Binary search over sorted data",
      "Depth-first search of a tree",
      "Hash table collision resolution",
    ],
    answerIndex: 0,
    explanation: "Round-robin needs to cycle endlessly back to the first process, exactly what a circular list gives for free.",
  },
  {
    question: "In a circular DOUBLY linked list, how does traversal detect that it has come back to the start?",
    options: [
      "By comparing the current node's address to the starting node's address",
      "By checking if `next` is NULL",
      "By checking if `prev` is NULL",
      "It can never be detected",
    ],
    answerIndex: 0,
    explanation: "Since neither pointer is ever NULL in a circular list, address comparison is the only reliable stop condition.",
  },
  {
    question: "A circular singly linked list has exactly one node, pointing to itself. What does its `next` store?",
    options: [
      "Its own address",
      "NULL",
      "The address of a phantom head node",
      "It is undefined behavior",
    ],
    answerIndex: 0,
    explanation: "With a single node, 'back to the head' means pointing to itself.",
  },
];

export const headerLinkedListQuiz: QuizQuestion[] = [
  {
    question: "What is a \"header node\" in a header linked list?",
    options: [
      "A special extra node that is always present at the front of the list, before any real data node",
      "The last node in the list",
      "A node that stores the total memory used by the program",
      "A node only added when the list happens to be empty",
    ],
    answerIndex: 0,
    explanation: "It's a permanent fixture at the front, data nodes come after it, never before.",
  },
  {
    question: "What is the main benefit of always keeping a header node, even when the list holds zero data nodes?",
    options: [
      "Insert/delete code never needs a special case for \"list is empty\" or \"inserting at the very front\"",
      "It makes the list use less memory overall",
      "It allows the list to store twice as much data",
      "It removes the need for a `next` pointer entirely",
    ],
    answerIndex: 0,
    explanation: "Because there's always a node before the first real one, \"insert before node X\" works uniformly, even for X = first real node.",
  },
  {
    question: "In a header linked list, what does the header node typically store?",
    options: [
      "Often no real data (or bookkeeping like a count), it mainly exists as a fixed anchor point",
      "The most recently inserted element",
      "A duplicate of every node's data",
      "The square of the list's length",
    ],
    answerIndex: 0,
    explanation: "Its job is structural, giving every operation a guaranteed predecessor, not to hold payload data.",
  },
  {
    question: "In a header linked list, does the `head` pointer itself ever become NULL?",
    options: [
      "No, `head` always points to the permanent header node, even with zero data nodes",
      "Yes, exactly like a normal empty linked list",
      "Yes, but only for circular header lists",
      "The header node is deleted once the last data node is removed",
    ],
    answerIndex: 0,
    explanation: "The header node is never removed, so `head` is never NULL, only the chain after it can be empty.",
  },
  {
    question: "A \"grounded\" header linked list's last node has its `next` pointer set to:",
    options: ["NULL", "A pointer back to the header node", "A pointer to itself", "An error code"],
    answerIndex: 0,
    explanation: "\"Grounded\" means it terminates linearly with NULL, as opposed to a circular header list that loops back.",
  },
];

export const sentinelNodeQuiz: QuizQuestion[] = [
  {
    question: "What is the purpose of a sentinel (dummy) node in a linked list?",
    options: [
      "To act as a permanent placeholder at the boundary so insert/delete code never special-cases an empty list or the first/last position",
      "To store the actual first real data element",
      "To mark the node that should be deleted next",
      "To double the list's search speed",
    ],
    answerIndex: 0,
    explanation: "A sentinel exists purely to remove boundary special-casing from the code, not to hold real data.",
  },
  {
    question: "How does a sentinel typically simplify insertion code compared to a plain linked list?",
    options: [
      "Every real node always has a valid predecessor (at least the sentinel), so \"insert before node X\" behaves the same for every X",
      "It removes the need for a `next` pointer",
      "It guarantees the list is always kept sorted",
      "It prevents more than one node from ever being inserted",
    ],
    answerIndex: 0,
    explanation: "Uniform predecessor guarantees mean there's no separate \"insert at the front\" branch.",
  },
  {
    question:
      "In a circular linked list implemented with ONE sentinel node, what does the sentinel's `next` point to when the list holds no real data?",
    options: [
      "Back to the sentinel itself",
      "NULL",
      "Nothing, the program crashes",
      "The last node ever inserted, even after it was deleted",
    ],
    answerIndex: 0,
    explanation: "An empty sentinel-based circular list is just the sentinel pointing to itself in both directions.",
  },
  {
    question: "Is a sentinel node counted as part of the list's actual data / reported length?",
    options: [
      "No, it is bookkeeping infrastructure and excluded from the data count",
      "Yes, it always counts as the first data element",
      "Yes, it always counts as the last data element",
      "It depends on the data type stored",
    ],
    answerIndex: 0,
    explanation: "Length / size only counts real data nodes, the sentinel is invisible to the logical contents.",
  },
  {
    question: "Which of these is NOT a benefit typically attributed to using sentinel nodes?",
    options: [
      "They make the list automatically sorted",
      "Fewer special cases for empty-list and boundary insert/delete code",
      "Traversal loops can check one simple, uniform stopping condition",
      "Reduced risk of NULL-pointer bugs right at the boundaries",
    ],
    answerIndex: 0,
    explanation: "Sentinels simplify boundary logic, they have nothing to do with ordering the data.",
  },
];

export const skipListQuiz: QuizQuestion[] = [
  {
    question: "A skip list is best described as:",
    options: [
      "A sorted linked list with extra 'express lane' layers above it that let a search skip over many elements at once",
      "A linked list that eliminates the need for pointers",
      "A doubly linked list with no tail pointer",
      "A hash table built directly on top of an array",
    ],
    answerIndex: 0,
    explanation: "Higher levels are sparser subsequences of level 0, letting a search cover long stretches in one hop.",
  },
  {
    question: "What is the average-case time complexity of search, insert, and delete in a well-built skip list?",
    options: ["O(log n)", "O(1)", "O(n)", "O(n log n)"],
    answerIndex: 0,
    explanation: "Each level is expected to roughly halve the remaining search distance, the same shape as a balanced tree.",
  },
  {
    question: "How is a newly inserted node's number of levels typically decided?",
    options: [
      "Randomly, e.g. by repeated coin flips, so on average each level has about half as many nodes as the level below it",
      "Every node is always given the maximum possible number of levels",
      "Levels are fixed in advance and never change afterward",
      "By sorting all nodes and splitting them into equal halves",
    ],
    answerIndex: 0,
    explanation: "This randomization is what keeps the structure balanced on average without any explicit rebalancing step.",
  },
  {
    question:
      "What is skip lists' main practical advantage over a balanced binary search tree for the same O(log n) operations?",
    options: [
      "Simpler to implement correctly, with no complex rotation/rebalancing logic",
      "They use less memory than a sorted array",
      "They guarantee worst-case O(1) search",
      "They don't require comparing elements at all",
    ],
    answerIndex: 0,
    explanation: "Skip lists trade a little memory for pointers in exchange for far simpler insert/delete code than AVL/red-black trees.",
  },
  {
    question: "During a skip list search, when does the search move DOWN a level instead of forward?",
    options: [
      "When the next node on the current level would overshoot the target (its value exceeds it), so it drops down and keeps scanning from there",
      "After exactly two forward moves on every level, unconditionally",
      "Only once it reaches the very last node in the whole list",
      "It never moves down, only forward",
    ],
    answerIndex: 0,
    explanation: "Overshooting on a sparse level means the target (if present) must be found by continuing on a denser level below.",
  },
];

export const generalizedLinkedListQuiz: QuizQuestion[] = [
  {
    question: "What makes a generalized linked list \"generalized\" compared to an ordinary linked list?",
    options: [
      "A node's data field can itself be a pointer to another linked list (a sub-list), not just an atomic value",
      "Every node must store exactly two data values",
      "It can only be traversed backward",
      "It does not use pointers at all",
    ],
    answerIndex: 0,
    explanation: "Allowing a node to point to a whole sub-list is exactly what enables arbitrary nesting.",
  },
  {
    question: "In a typical generalized list node, what does the \"tag\" field indicate?",
    options: [
      "Whether this node's data field holds an atomic value or a pointer to a sub-list",
      "The total number of nodes in the whole structure",
      "The node's position/index within the list",
      "Whether the node has already been visited during traversal",
    ],
    answerIndex: 0,
    explanation: "The tag tells any traversal code how to interpret the field, follow it as a list, or read it as a plain value.",
  },
  {
    question: "Which classic application is a generalized linked list especially well suited to represent?",
    options: [
      "Nested/recursive structures, such as polynomials in several variables, or arbitrarily nested lists like (a, (b, c), (d, (e, f)))",
      "A simple fixed-size array of integers",
      "A single linear queue of jobs",
      "A hash table's bucket array",
    ],
    answerIndex: 0,
    explanation: "Each level of nesting is just another sub-list, a natural fit for recursive/hierarchical data.",
  },
  {
    question: "Why are generalized lists naturally suited to RECURSIVE algorithms (e.g. copying or printing them)?",
    options: [
      "A sub-list is itself a complete generalized list, so the exact same traversal logic can be applied to it again",
      "Because they contain no pointers at all, only raw values",
      "Because every node is guaranteed to be an atom",
      "Because recursion is required just to allocate memory for any linked list",
    ],
    answerIndex: 0,
    explanation: "This self-similarity, a list made of atoms and lists, is what makes recursion the natural tool.",
  },
  {
    question: "In the generalized list (a, (b, c)), how many \"top-level\" elements does the outer list have?",
    options: [
      "2, the atom `a` and the sub-list `(b, c)`",
      "3, counting a, b, and c individually",
      "1, since it's all one structure",
      "4, including the parentheses as elements",
    ],
    answerIndex: 0,
    explanation: "At the top level, `(b, c)` is a single element, a sub-list, it just happens to contain two elements of its own.",
  },
];

export const basicOperationsLLQuiz: QuizQuestion[] = [
  {
    question: "Inserting a new node at position k (0-indexed) in a singly linked list first requires:",
    options: [
      "Walking to the (k-1)-th node, to get a pointer to the node just before the insertion point",
      "Walking to the (k+1)-th node",
      "Sorting the list first",
      "Nothing, insertion is O(1) at any position",
    ],
    answerIndex: 0,
    explanation: "You need the predecessor of the target slot in hand before you can rewire any pointers.",
  },
  {
    question: "What should happen if you try to delete a node at a position beyond the list's current length?",
    options: [
      "It should be treated as an invalid operation and reported/ignored",
      "The program always crashes with no way to prevent it",
      "The list silently wraps around to the front",
      "The last node is duplicated",
    ],
    answerIndex: 0,
    explanation: "Bounds-checking the position before touching any pointers is what keeps this operation safe.",
  },
  {
    question: "Searching for a value in an unsorted singly linked list takes:",
    options: ["O(n) worst case", "O(log n) always", "O(1) always", "O(n^2)"],
    answerIndex: 0,
    explanation: "With no ordering to exploit, a linear scan is the only option, same as an unsorted array.",
  },
  {
    question: "To insert a new node right after a given node `p` (pointer already known), what is the correct order of operations?",
    options: [
      "newNode->next = p->next; then p->next = newNode",
      "p->next = newNode; then newNode->next = p->next (this loses the rest of the list)",
      "Delete p first, then insert",
      "Order never matters for pointer updates",
    ],
    answerIndex: 0,
    explanation: "The new node must capture the old 'next' before that link is overwritten, otherwise everything after p is orphaned.",
  },
  {
    question: "What is needed to support O(1) insertion at the END of a singly linked list?",
    options: [
      "A maintained tail pointer, updated on every insert at the end",
      "Nothing extra, it's already O(1) by default",
      "Making the list circular",
      "Making the list doubly linked, that alone is sufficient",
    ],
    answerIndex: 0,
    explanation: "Without a tail pointer, reaching the last node means walking the whole list, O(n).",
  },
];

export const mergeTwoListsQuiz: QuizQuestion[] = [
  {
    question: "Merging two sorted linked lists of length m and n takes:",
    options: ["O(m+n) time", "O(m*n) time", "O(min(m,n)) time", "O(max(m,n)^2) time"],
    answerIndex: 0,
    explanation: "Each node from both lists is visited and appended exactly once.",
  },
  {
    question: "Why is a \"dummy head\" node commonly used when merging two linked lists?",
    options: [
      "It avoids special-casing which list's first node becomes the merged list's head",
      "It stores the running sum of all elements",
      "It is a required language feature",
      "It makes the merge impossible to do in-place",
    ],
    answerIndex: 0,
    explanation: "Every real node then always has a predecessor to attach to, uniformly, no front-of-list branch needed.",
  },
  {
    question: "At each step of the merge, which node is appended to the result?",
    options: [
      "The smaller of the two current heads being compared",
      "Always list A's current node first, unconditionally",
      "A newly allocated node with value 0",
      "The node with the larger memory address",
    ],
    answerIndex: 0,
    explanation: "Picking the smaller front element at each step is exactly what keeps the merged result sorted.",
  },
  {
    question: "What must be done once one of the two lists is exhausted during the merge?",
    options: [
      "Attach the remaining (non-empty) list's remainder directly to the tail of the merged list",
      "Discard the remaining nodes",
      "Reverse the remaining list before attaching it",
      "The merge is impossible past this point",
    ],
    answerIndex: 0,
    explanation: "The remainder is already sorted, so it can be spliced on as-is with one pointer assignment.",
  },
  {
    question:
      "Merging two sorted linked lists needs how much EXTRA space (beyond the input/output pointers), when done by relinking existing nodes rather than copying values?",
    options: ["O(1)", "O(m+n)", "O(log(m+n))", "O(m*n)"],
    answerIndex: 0,
    explanation: "Existing nodes are simply rewired into a new order, no new nodes need to be allocated.",
  },
];

export const middleElementQuiz: QuizQuestion[] = [
  {
    question: "The \"brute-force\" way to find the middle node of a singly linked list is:",
    options: [
      "Traverse once to count the length n, then traverse again to the n/2-th node",
      "Use a hash map of values",
      "Sort the list first",
      "Binary search directly on the list",
    ],
    answerIndex: 0,
    explanation: "Without random access, you need the length first before you know which index is 'the middle'.",
  },
  {
    question: "The brute-force approach above takes how many total passes over the list?",
    options: ["2", "1", "0", "log n"],
    answerIndex: 0,
    explanation: "One pass to count, one more pass to walk to the computed middle index.",
  },
  {
    question: "In the one-pass slow/fast pointer approach, how many steps does `fast` take for every 1 step of `slow`?",
    options: ["2", "1", "3", "0.5"],
    answerIndex: 0,
    explanation: "Fast moving twice as fast means it covers the full list exactly when slow has covered half of it.",
  },
  {
    question: "For a list of EVEN length (say 6 nodes), which node does the standard slow/fast pointer method land on as \"the middle\"?",
    options: [
      "The 4th node (the second of the two middle nodes)",
      "The 3rd node",
      "The 1st node",
      "The last node",
    ],
    answerIndex: 0,
    explanation: "With `while (fast && fast->next)`, fast runs out one step earlier for even lengths, landing slow on the later of the two middles.",
  },
  {
    question: "What is the time and space complexity of the slow/fast pointer approach to finding the middle?",
    options: [
      "O(n) time, O(1) space",
      "O(n) time, O(n) space",
      "O(log n) time, O(1) space",
      "O(1) time, O(1) space",
    ],
    answerIndex: 0,
    explanation: "A single pass with two pointers, no extra data structure needed.",
  },
];

export const reverseListQuiz: QuizQuestion[] = [
  {
    question: "Iterative reversal of a singly linked list uses how many pointer variables at minimum?",
    options: ["3 (prev, curr, next)", "1", "5", "0"],
    answerIndex: 0,
    explanation: "You need to remember where you came from, where you are, and where you're going before you overwrite a link.",
  },
  {
    question: "What is the time and space complexity of the ITERATIVE reversal?",
    options: [
      "O(n) time, O(1) space",
      "O(n) time, O(n) space",
      "O(n^2) time, O(1) space",
      "O(1) time, O(1) space",
    ],
    answerIndex: 0,
    explanation: "A single pass that rewires pointers in place, no extra structure proportional to n.",
  },
  {
    question: "What is the space complexity of the RECURSIVE reversal, and why?",
    options: [
      "O(n), due to the recursion call stack holding one frame per node",
      "O(1), recursion is always free of extra space",
      "O(log n), recursion always halves the problem",
      "O(n^2)",
    ],
    answerIndex: 0,
    explanation: "Each recursive call waits on the stack until the base case is hit, n frames deep for an n-node list.",
  },
  {
    question: "In the recursive reversal, what is the key step performed AFTER the recursive call returns (on the way back up)?",
    options: [
      "Set head->next->next = head, then head->next = NULL, re-linking the pointer backward",
      "Nothing, recursion alone reverses the list",
      "Delete the current node",
      "Print the current node's value",
    ],
    answerIndex: 0,
    explanation: "The actual pointer-flipping happens on the way back up the call stack, after reaching the last node.",
  },
  {
    question: "After reversing a linked list, which node becomes the new head?",
    options: [
      "The node that was originally the LAST node",
      "The node that was originally the FIRST node, unchanged",
      "A newly allocated node",
      "The middle node",
    ],
    answerIndex: 0,
    explanation: "Reversing the direction of every link naturally makes the old tail the new head.",
  },
];

export const loopDetectionQuiz: QuizQuestion[] = [
  {
    question: "Floyd's cycle detection algorithm uses:",
    options: [
      "Two pointers moving at different speeds (slow and fast)",
      "A hash set of visited node addresses",
      "Sorting the list first",
      "Reversing the list first",
    ],
    answerIndex: 0,
    explanation: "The slow/fast pointer trick detects a cycle in O(1) extra space, unlike the hash-set alternative.",
  },
  {
    question: "If slow and fast pointers meet at some node, what can we conclude?",
    options: [
      "The list contains a cycle",
      "The list is sorted",
      "The list has exactly one node",
      "The list is empty",
    ],
    answerIndex: 0,
    explanation: "A faster pointer can only ever catch up to a slower one if they're both looping around the same cycle.",
  },
  {
    question: "To find the STARTING node of the cycle after detecting it, the standard technique is to:",
    options: [
      "Reset one pointer to the head, then move both pointers one step at a time until they meet again, the meeting point is the cycle's start",
      "Immediately return the first meeting point itself",
      "Restart the entire search using a hash set",
      "It cannot be found, only detected",
    ],
    answerIndex: 0,
    explanation: "This is the second phase of Floyd's algorithm, a neat consequence of the distances involved in the first meeting.",
  },
  {
    question: "What is the time and space complexity of Floyd's algorithm compared to the hash-set approach for cycle detection?",
    options: [
      "O(n) time and O(1) space, versus O(n) time and O(n) space for the hash-set approach",
      "Floyd's is O(n^2), the hash-set approach is O(n)",
      "Floyd's uses more memory than the hash-set approach",
      "They have identical space complexity",
    ],
    answerIndex: 0,
    explanation: "Floyd's trades a hash set's O(n) memory for two pointers and O(1) memory, same O(n) time.",
  },
  {
    question: "To REMOVE a detected cycle, once the start node of the cycle is known, what must be done?",
    options: [
      "Find the node just before the cycle's start node (by traversing one lap) and set its next to NULL",
      "Delete the entire list",
      "Simply set head to NULL",
      "Nothing, cycles cannot be removed",
    ],
    answerIndex: 0,
    explanation: "Cutting the one link that closes the loop is enough to turn it back into a normal, NULL-terminated list.",
  },
];

export const polynomialSumQuiz: QuizQuestion[] = [
  {
    question: "In a linked-list representation of a polynomial, each node typically stores:",
    options: [
      "A coefficient and an exponent",
      "Only a coefficient",
      "Only an exponent",
      "A row and column index",
    ],
    answerIndex: 0,
    explanation: "A term like 5x^3 needs both pieces of information, the coefficient (5) and the exponent (3).",
  },
  {
    question: "Polynomial linked lists are usually kept sorted by:",
    options: [
      "Decreasing (or otherwise consistent) exponent, so like terms are easy to align while merging",
      "Coefficient value",
      "Insertion order",
      "Alphabetical order of variable names",
    ],
    answerIndex: 0,
    explanation: "A consistent exponent order lets the addition algorithm walk both lists in lockstep, like a merge.",
  },
  {
    question: "When adding two polynomials term by term, what happens when both current terms have the SAME exponent?",
    options: [
      "Add their coefficients into one term (dropping the term entirely if the sum is 0)",
      "Keep both terms unchanged in the result",
      "Multiply the coefficients together",
      "Discard both terms always",
    ],
    answerIndex: 0,
    explanation: "Like terms combine by adding coefficients, exactly as in ordinary polynomial algebra.",
  },
  {
    question: "When the two polynomials' current terms have DIFFERENT exponents, what should the algorithm do?",
    options: [
      "Copy the term with the exponent that comes first in the list's order into the result, and advance only that list's pointer",
      "Add the exponents together",
      "Skip both terms",
      "Stop the algorithm entirely",
    ],
    answerIndex: 0,
    explanation: "An unmatched term has nothing to combine with yet, it's copied through as-is, exactly like merging two sorted lists.",
  },
  {
    question: "What is the time complexity of adding two polynomials of length m and n, represented as linked lists?",
    options: ["O(m+n)", "O(m*n)", "O(m^2+n^2)", "O(log(m+n))"],
    answerIndex: 0,
    explanation: "Each term from both polynomials is visited at most once, the same shape as merging two sorted lists.",
  },
];
