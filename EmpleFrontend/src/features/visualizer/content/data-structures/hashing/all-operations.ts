import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import {
  insertCode,
  insertCodeAll,
  buildInsertTrace,
  lookupCode,
  lookupCodeAll,
  buildLookupTrace,
  updateCode,
  updateCodeAll,
  buildUpdateTrace,
  deleteCode,
  deleteCodeAll,
  buildDeleteTrace,
} from "@/features/visualizer/lib/hash-trace";

const FILE_NAME = { c: "hashing.c", cpp: "hashing.cpp", java: "Main.java", python: "hashing.py" };

const KEY_OPTIONS = [
  { label: "10 (already in table)", value: "10" },
  { label: "17 (already in table, collided)", value: "17" },
  { label: "20 (already in table)", value: "20" },
  { label: "5 (not in table)", value: "5" },
];

const insertVariant: TopicVariant = {
  id: "insert",
  label: "Insert",
  fileName: FILE_NAME,
  code: insertCode,
  pipeline: { c: buildInsertTrace("c"), cpp: buildInsertTrace("cpp"), java: buildInsertTrace("java"), python: buildInsertTrace("python") },
  inputs: [
    { type: "number", key: "key", label: "4th key to insert", defaultValue: 15, min: 0, max: 99 },
    { type: "number", key: "value", label: "Value", defaultValue: 150, min: -999, max: 999 },
  ],
  rebuild: (lang, values) => ({
    code: insertCodeAll(Number(values.key), Number(values.value))[lang],
    pipeline: buildInsertTrace(lang, Number(values.key), Number(values.value)),
  }),
  problemStatement:
    "Given a hash table and a new key-value pair, store the value so it can be found again quickly by its key. Compute the key's home slot with a hash function (key % tableSize); if that slot is already taken by a different key, linear probing moves forward one slot at a time until an empty one is found.",
};

const lookupVariant: TopicVariant = {
  id: "lookup",
  label: "Lookup",
  fileName: FILE_NAME,
  code: lookupCode,
  pipeline: { c: buildLookupTrace("c"), cpp: buildLookupTrace("cpp"), java: buildLookupTrace("java"), python: buildLookupTrace("python") },
  inputs: [{ type: "select", key: "key", label: "Key to look up", defaultValue: "17", options: KEY_OPTIONS }],
  rebuild: (lang, values) => ({
    code: lookupCodeAll(Number(values.key))[lang],
    pipeline: buildLookupTrace(lang, Number(values.key)),
  }),
};

const updateVariant: TopicVariant = {
  id: "update",
  label: "Update",
  fileName: FILE_NAME,
  code: updateCode,
  pipeline: { c: buildUpdateTrace("c"), cpp: buildUpdateTrace("cpp"), java: buildUpdateTrace("java"), python: buildUpdateTrace("python") },
  inputs: [
    { type: "select", key: "key", label: "Key to update", defaultValue: "17", options: KEY_OPTIONS },
    { type: "number", key: "newValue", label: "New value", defaultValue: 999, min: -999, max: 999 },
  ],
  rebuild: (lang, values) => ({
    code: updateCodeAll(Number(values.key), Number(values.newValue))[lang],
    pipeline: buildUpdateTrace(lang, Number(values.key), Number(values.newValue)),
  }),
};

const deleteVariant: TopicVariant = {
  id: "delete",
  label: "Delete",
  fileName: FILE_NAME,
  code: deleteCode,
  pipeline: { c: buildDeleteTrace("c"), cpp: buildDeleteTrace("cpp"), java: buildDeleteTrace("java"), python: buildDeleteTrace("python") },
  inputs: [{ type: "select", key: "key", label: "Key to delete", defaultValue: "17", options: KEY_OPTIONS }],
  rebuild: (lang, values) => ({
    code: deleteCodeAll(Number(values.key))[lang],
    pipeline: buildDeleteTrace(lang, Number(values.key)),
  }),
};

const quizFor = (lang: string) => [
  {
    question: "Why does inserting key 17 into a size-7 table that already holds key 10 at index 3 end up at index 4 instead?",
    options: [
      "10 and 17 both hash to index 3 (10 % 7 = 3, 17 % 7 = 3), a collision. Linear probing resolves it by moving forward one slot at a time until an empty one is found",
      "17 is inserted at a random index",
      "The table doubles in size automatically",
      "It's an error, the second key can never be inserted",
    ],
    answerIndex: 0,
    explanation: "Both keys hash to the same slot. Rather than overwrite 10, linear probing checks the next slot (index 4), finds it empty, and places 17 there.",
  },
  {
    question: "Why must lookup, update, and delete use the exact same probing sequence that insert used?",
    options: [
      "If a key collided and was pushed forward during insertion, searching only its \"home\" slot (before probing) would miss it entirely, the search must retrace the same path insertion took",
      "It's just a convention with no real requirement",
      "Probing sequences are random, so this doesn't matter",
      "Only delete needs to match; lookup can search anywhere",
    ],
    answerIndex: 0,
    explanation: "Since 17 isn't stored at its \"home\" slot (index 3, already taken by 10), any operation looking for 17 must probe forward exactly like insert did, or it will incorrectly conclude the key is missing.",
  },
  {
    question: "Why is naively setting a deleted slot back to \"empty\" risky in an open-addressed (probing) hash table?",
    options: [
      "If another key had collided at that slot and probed past it, a lookup for that other key would now stop early at the newly empty slot and incorrectly report it as missing",
      "It isn't risky, this is exactly the correct approach",
      "It would cause the table to shrink unexpectedly",
      "It only matters if the table is completely full",
    ],
    answerIndex: 0,
    explanation: "Marking a slot fully empty can break the probe chain for other keys that passed through it. Real implementations use a \"tombstone\" (deleted-but-not-empty) marker so later lookups keep probing past it.",
  },
  {
    question: "What is the average-case time complexity of insert, lookup, update, and delete in a well-sized hash table?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answerIndex: 0,
    explanation: "With a good hash function and a table that isn't too full (a reasonable load factor), the expected number of probes per operation is a small constant, O(1) on average, even though a single operation can be O(n) in a pathological worst case.",
  },
  {
    question: "Why does a hash table's performance degrade as its load factor (elements / capacity) approaches 1?",
    options: [
      "More of the table is occupied, so new insertions and searches are statistically more likely to collide and need multiple probes before finding their slot",
      "The hash function changes behavior at high load",
      "It has no effect on performance at all",
      "Performance only degrades after the table is literally 100% full",
    ],
    answerIndex: 0,
    explanation: "As the table fills up, there are fewer empty slots, so probing sequences get longer on average, this is exactly why hash tables resize (rehash into a bigger table) once the load factor crosses a threshold, typically around 0.7.",
  },
];

const matchFor = () => [
  { id: "hashfn", term: "Hash function", definition: "Maps a key to an index, e.g. key % tableSize" },
  { id: "collision", term: "Collision", definition: "Two different keys hashing to the same index" },
  { id: "linearprobe", term: "Linear probing", definition: "Resolving a collision by checking the next slot, and the next, until an empty one is found" },
  { id: "loadfactor", term: "Load factor", definition: "elements / capacity, how full the table is, a key driver of performance" },
  { id: "tombstone", term: "Tombstone", definition: "A \"deleted but not empty\" marker that preserves probe chains after deletion" },
  { id: "avgcase", term: "O(1) average case", definition: "Expected time per operation when the table isn't too full and the hash function spreads keys well" },
];

export const hashingAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: insertCode,
  pipeline: { c: buildInsertTrace("c"), cpp: buildInsertTrace("cpp"), java: buildInsertTrace("java"), python: buildInsertTrace("python") },
  variants: [insertVariant, lookupVariant, updateVariant, deleteVariant],

  quiz: {
    c: quizFor("c"),
    cpp: quizFor("cpp"),
    java: quizFor("java"),
    python: quizFor("python"),
  },

  match: {
    c: matchFor(),
    cpp: matchFor(),
    java: matchFor(),
    python: matchFor(),
  },

  complexity: {
    time: "O(1) average, O(n) worst case",
    space: "O(n)",
    explanation:
      "Every operation shown here, insert, lookup, update, delete, starts by hashing the key to an index, then probes forward through occupied slots until it finds the key (or an empty slot). With a good hash function spreading keys evenly and a table that isn't too full, the expected number of probes is a small constant, giving O(1) average-case time. In the worst case (many keys colliding into the same region, or an almost-full table), a single operation can degrade to O(n), since it might have to probe through nearly every slot.",
    proof:
      "Let n be the number of keys stored and m be the table's capacity (load factor α = n/m).\n\n" +
      "Average case: under the simple uniform hashing assumption (each key is equally likely to hash anywhere), the expected number of probes for an unsuccessful search is about 1/(1-α), and for a successful search, about (1/2)(1 + 1/(1-α)), both O(1) as long as α stays bounded away from 1 (e.g. α <= 0.7, a common resize threshold).\n\n" +
      "Worst case: if every key collided into the same slot (a pathological hash function, or sheer bad luck), a single probe sequence could traverse all n occupied slots before finding an empty one or the target key, O(n).\n\n" +
      "Space: the table itself occupies O(m) = O(n) space (capacity is kept proportional to the element count via resizing), with O(1) extra working variables per operation.",
  },

  referenceTable: {
    c: {
      title: "Operation Complexity",
      columns: ["Operation", "Average Case", "Worst Case"],
      rows: [
        ["Insert", "O(1)", "O(n)"],
        ["Lookup", "O(1)", "O(n)"],
        ["Update", "O(1)", "O(n)"],
        ["Delete", "O(1)", "O(n)"],
      ],
    },
    cpp: {
      title: "Operation Complexity",
      columns: ["Operation", "Average Case", "Worst Case"],
      rows: [
        ["Insert (unordered_map::insert)", "O(1)", "O(n)"],
        ["Lookup (unordered_map::find)", "O(1)", "O(n)"],
        ["Update (operator[])", "O(1)", "O(n)"],
        ["Delete (unordered_map::erase)", "O(1)", "O(n)"],
      ],
    },
    java: {
      title: "Operation Complexity",
      columns: ["Operation", "Average Case", "Worst Case"],
      rows: [
        ["Insert (HashMap.put)", "O(1)", "O(n)"],
        ["Lookup (HashMap.get)", "O(1)", "O(n)"],
        ["Update (HashMap.put, existing key)", "O(1)", "O(n)"],
        ["Delete (HashMap.remove)", "O(1)", "O(n)"],
      ],
    },
    python: {
      title: "Operation Complexity",
      columns: ["Operation", "Average Case", "Worst Case"],
      rows: [
        ["Insert (dict[key] = value)", "O(1)", "O(n)"],
        ["Lookup (dict[key] / key in dict)", "O(1)", "O(n)"],
        ["Update (dict[key] = value)", "O(1)", "O(n)"],
        ["Delete (del dict[key])", "O(1)", "O(n)"],
      ],
    },
  },

  collisionTechniques: [
    {
      name: "Separate Chaining",
      diagram: "chaining",
      description:
        "Each slot in the table holds a small list of all the keys that hashed there. 10 and 17 both hash to index 3, so instead of competing for the slot, they're linked together in a chain at that bucket.",
      tradeoff:
        "Simple to implement and never \"fails\" from running out of room, but worst-case lookup degrades to O(k) for a bucket with k chained keys, and each node needs extra memory for the chain's pointers.",
    },
    {
      name: "Linear Probing",
      diagram: "linear-probing",
      description:
        "When a slot is already taken, check the next slot (index + 1), then the next, wrapping around the table, until an empty one is found. 17 collides with 10 at index 3, so it's placed at index 4 instead.",
      tradeoff:
        "Keeps all keys in one flat array (great cache locality, no extra pointers), but can suffer from \"primary clustering\", long runs of occupied slots that make future probes progressively longer.",
    },
    {
      name: "Quadratic Probing",
      diagram: "quadratic-probing",
      description:
        "Like linear probing, but the probe distance grows quadratically: try index+1², then index+2², then index+3², instead of always moving by exactly 1. This spreads out collisions more than linear probing.",
      tradeoff:
        "Reduces primary clustering, but can still suffer \"secondary clustering\" (keys that collide at the same slot follow the exact same probe sequence), and may not visit every slot for some table sizes.",
    },
    {
      name: "Double Hashing",
      diagram: "double-hashing",
      description:
        "Uses a second hash function h2(key) to determine the probe step size itself, so different keys that collide at the same slot take different-sized jumps rather than following the same path.",
      tradeoff:
        "Best collision spread of the open-addressing techniques shown here (avoids both primary and secondary clustering), at the cost of computing a second hash function on every probe.",
    },
  ],

  arrayLabel: "Hash Table",
  arrayOrientation: "vertical",
};
