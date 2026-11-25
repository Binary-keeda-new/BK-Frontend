import type { LearnInfo } from "@/lib/engine/types";

export const hashingLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a hash table of M buckets that resolves collisions by chaining, implement Insert(key, value), Search(key), and Delete(key) so each operation hashes the key to a bucket index with key % M, then reads or mutates that bucket's chain of entries.",
    constraints: [
      "Table size M is fixed at 5 buckets in this visualizer",
      "key and value are integers (negative keys are hashed with ((key % M) + M) % M so the index stays non-negative)",
      "A bucket may hold zero, one, or several entries — collisions are resolved by appending to that bucket's chain",
      "Search and Delete scan a bucket's chain for an exact key match; Insert updates the value in place if the key already exists",
    ],
    example: {
      input: "buckets (size 5) already hold (12,10), (7,20), (17,30), all hashed to bucket 2; Insert(22, 99)",
      output: "Bucket 2's chain becomes (12,10) → (7,20) → (17,30) → (22,99)",
      explanation: "22 % 5 = 2, so key 22 collides with the existing chain in bucket 2 and is appended to its end.",
    },
  },
  whatIsIt:
    "A hash table maps keys to values by computing a bucket index from the key (via a hash function) and storing the entry there, giving average O(1) insert/search/delete — dramatically faster than scanning an array or walking a tree for an exact-match lookup.",
  whyUseful:
    "It's the data structure behind dictionaries, sets, caches, and database indexes — anywhere you need \"look this up by key, fast\" without caring about order.",
  howItWorks: [
    "A hash function (here, simply `key % tableSize`) converts a key into a bucket index between 0 and tableSize - 1.",
    "Two different keys can land in the same bucket — a collision. This visualizer resolves collisions with chaining: each bucket holds a small list of (key, value) entries.",
    "Insert walks the target bucket's chain first to check whether the key already exists (and updates its value in place) before appending a brand-new entry at the end.",
    "Search and Delete walk the bucket's chain comparing keys one entry at a time until they find a match or run off the end of the chain.",
    "Because only one bucket's short chain is ever touched, every operation costs O(1) on average when keys are spread evenly across buckets.",
  ],
  limitations: [
    "Average O(1) assumes a good hash function spreading keys evenly. A poor hash function (or an adversarial set of keys) can bunch everything into one bucket, degrading every operation to O(n).",
    "This simple modulo hash is for teaching — real hash tables use more sophisticated hash functions and often resize the table as it fills up to keep chains short.",
  ],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-hashing" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-cyan)" />
    </marker>
  </defs>
  <text x="20" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Insert(22, 99): 22 % 5 = 2, so key 22 collides into bucket 2's chain</text>
  <text x="565" y="48" font-family="system-ui, sans-serif" font-size="11" fill="var(--text-muted)" text-anchor="middle">key=22</text>
  <line x1="565" y1="54" x2="286" y2="70" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-hashing)" />
  <rect x="30" y="40" width="52" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="145" y="40" width="52" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="260" y="40" width="52" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" fill-opacity="0.15" />
  <rect x="375" y="40" width="52" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="490" y="40" width="52" height="32" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <g font-size="13" font-family="monospace" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">
    <text x="56" y="57">0</text><text x="171" y="57">1</text><text x="286" y="57">2</text><text x="401" y="57">3</text><text x="516" y="57">4</text>
  </g>
  <g font-size="9" fill="var(--text-muted)" text-anchor="middle">
    <text x="56" y="86">bucket 0</text><text x="171" y="86">bucket 1</text><text x="286" y="86">bucket 2</text><text x="401" y="86">bucket 3</text><text x="516" y="86">bucket 4</text>
  </g>
  <line x1="286" y1="72" x2="236" y2="108" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-hashing)" />
  <rect x="150" y="110" width="72" height="28" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="238" y="110" width="72" height="28" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="326" y="110" width="72" height="28" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <rect x="414" y="110" width="78" height="28" rx="5" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" />
  <g font-size="12" font-family="monospace" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">
    <text x="186" y="124">(12,10)</text><text x="274" y="124">(7,20)</text><text x="362" y="124">(17,30)</text><text x="453" y="124">(22,99)</text>
  </g>
  <line x1="222" y1="124" x2="236" y2="124" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-hashing)" />
  <line x1="310" y1="124" x2="324" y2="124" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-hashing)" />
  <line x1="398" y1="124" x2="412" y2="124" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-hashing)" />
  <text x="453" y="155" font-family="system-ui, sans-serif" font-size="10" fill="var(--accent-cyan)" text-anchor="middle">newly appended</text>
</svg>`,
};
