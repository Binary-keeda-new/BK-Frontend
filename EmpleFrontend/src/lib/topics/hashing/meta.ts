import type { LearnInfo } from "@/lib/engine/types";

export const hashingLearnInfo: LearnInfo = {
  whatIsIt:
    "A hash table maps keys to values by computing a bucket index from the key (via a hash function) and storing the entry there, giving average O(1) insert/search/delete — dramatically faster than scanning an array or walking a tree for an exact-match lookup.",
  whyUseful:
    "It's the data structure behind dictionaries, sets, caches, and database indexes — anywhere you need \"look this up by key, fast\" without caring about order.",
  howItWorks: [
    "A hash function (here, simply `key % tableSize`) converts a key into a bucket index.",
    "Two different keys can land in the same bucket — a collision. This visualizer resolves collisions with chaining: each bucket holds a small linked list of entries.",
    "Insert, search, and delete all hash to a bucket first, then walk that bucket's short chain.",
  ],
  limitations: [
    "Average O(1) assumes a good hash function spreading keys evenly. A poor hash function (or an adversarial set of keys) can bunch everything into one bucket, degrading every operation to O(n).",
    "This simple modulo hash is for teaching — real hash tables use more sophisticated hash functions and often resize the table as it fills up to keep chains short.",
  ],
};
