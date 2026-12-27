import type { QuizQuestion } from "@/features/visualizer/lib/content-types";

export const hashingBlogQuiz: QuizQuestion[] = [
  {
    question: "Using hash(k) = k % 7, which index does key 23 map to?",
    options: ["2", "3", "1", "0"],
    answerIndex: 0,
    explanation: "23 divided by 7 is 3 remainder 2, so 23 % 7 = 2.",
  },
  {
    question: "A hash table has capacity 10 and uses hash(k) = k % 10. Which index does key 47 land on?",
    options: ["7", "4", "0", "47"],
    answerIndex: 0,
    explanation: "47 % 10 = 7, the hash function only ever needs the remainder, so the full key value never has to be scanned to find the slot.",
  },
  {
    question: "Why is a hash table's average-case lookup O(1), while searching an unsorted array or list for a value is O(n)?",
    options: [
      "A hash table computes the exact slot to check directly from the key, instead of having to scan elements one by one looking for a match",
      "Hash tables are always physically smaller than arrays",
      "Hash tables sort their elements first, enabling binary search",
      "It's not actually true, both are O(n) in practice",
    ],
    answerIndex: 0,
    explanation: "Hashing turns \"where might this be?\" into \"here's exactly where to look\", a single computation (the hash function) replaces a linear scan.",
  },
  {
    question: "What is a \"collision\" in the context of hashing?",
    options: [
      "Two different keys hashing to the same index in the table",
      "A hash function that returns a negative number",
      "An array running out of memory",
      "Two threads writing to the table at the same time",
    ],
    answerIndex: 0,
    explanation: "Since the number of possible keys is usually far larger than the table's capacity, by the pigeonhole principle different keys are bound to sometimes hash to the same slot.",
  },
  {
    question: "Table size = 5, hash(k) = k % 5. Do keys 12 and 17 collide, and if so, at which index?",
    options: [
      "Yes, both hash to index 2 (12 % 5 = 2 and 17 % 5 = 2)",
      "No, they hash to different indices",
      "Yes, both hash to index 0",
      "Collisions can't be determined without inserting them first",
    ],
    answerIndex: 0,
    explanation: "12 % 5 = 2 and 17 % 5 = 2, both land on the same slot, a textbook collision.",
  },
  {
    question: "Which of these is NOT a collision-resolution technique?",
    options: ["Binary search", "Separate chaining", "Linear probing", "Double hashing"],
    answerIndex: 0,
    explanation: "Binary search is a search algorithm for sorted arrays, it has nothing to do with resolving hash collisions. Chaining, linear probing, quadratic probing, and double hashing are the standard techniques.",
  },
  {
    question: "A hash table currently stores 7 keys in a table with capacity 10. What is its load factor?",
    options: ["0.7", "7", "1.43", "0.3"],
    answerIndex: 0,
    explanation: "Load factor = elements / capacity = 7 / 10 = 0.7.",
  },
  {
    question: "Why do hash tables typically resize (rehash into a bigger table) once the load factor crosses roughly 0.7?",
    options: [
      "Beyond that point, slots fill up enough that collisions, and the probing/chaining needed to resolve them, become significantly more frequent, slowing every operation down",
      "0.7 is simply a hard mathematical limit on array sizes",
      "It's required by every programming language's memory allocator",
      "Resizing below 0.7 would use too much memory",
    ],
    answerIndex: 0,
    explanation: "As the table fills up, the odds of a new key colliding with an existing one rise sharply, lengthening probe sequences or chains, resizing restores a low load factor and keeps operations close to O(1).",
  },
  {
    question: "What is the worst-case time complexity of a lookup in a hash table?",
    options: ["O(n)", "O(1)", "O(log n)", "O(n log n)"],
    answerIndex: 0,
    explanation: "If every key collided into the same slot (pathological hashing, or sheer bad luck), a lookup could have to check every element, O(n), even though this is rare in practice with a good hash function.",
  },
  {
    question: "Using hash(k) = k % 6, which index does key 100 map to?",
    options: ["4", "0", "6", "16"],
    answerIndex: 0,
    explanation: "100 divided by 6 is 16 remainder 4, so 100 % 6 = 4.",
  },
];
