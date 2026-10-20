import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { HashState, HashEntry, HashInsertInput, HashLookupInput } from "./types";

function cloneBuckets(buckets: HashEntry[][]): HashEntry[][] {
  return buckets.map((b) => b.map((e) => ({ ...e })));
}

function step(
  buckets: HashEntry[][],
  tableSize: number,
  tag: string,
  explanation: string,
  activeBucket: number | null,
  activeChainIndex: number | null,
  kind: HashState["kind"],
  isFinal = false
): ExecutionStep<HashState> {
  return { state: { tableSize, buckets: cloneBuckets(buckets), activeBucket, activeChainIndex, kind }, tag, explanation, isFinal };
}

function hash(key: number, tableSize: number): number {
  return ((key % tableSize) + tableSize) % tableSize;
}

export function runInsert(input: HashInsertInput): ExecutionTrace<HashState> {
  const buckets = cloneBuckets(input.buckets);
  const { tableSize, key, value } = input;
  const steps: ExecutionStep<HashState>[] = [];

  const bucketIndex = hash(key, tableSize);
  steps.push(step(buckets, tableSize, "start", `Inserting key ${key}. Hash: ${key} % ${tableSize} = ${bucketIndex}.`, bucketIndex, null, "active"));

  const bucket = buckets[bucketIndex];
  const existingIndex = bucket.findIndex((e) => e.key === key);
  if (bucket.length > 0) {
    steps.push(step(buckets, tableSize, "collision-check", `Bucket ${bucketIndex} already has ${bucket.length} entr${bucket.length === 1 ? "y" : "ies"} — walking the chain to check for an existing key ${key}.`, bucketIndex, 0, "active"));
  }

  if (existingIndex !== -1) {
    bucket[existingIndex] = { key, value };
    steps.push(step(buckets, tableSize, "update", `Key ${key} already existed — updated its value to ${value}.`, bucketIndex, existingIndex, "new", true));
  } else {
    bucket.push({ key, value });
    steps.push(step(buckets, tableSize, "insert", `Appended (${key}, ${value}) to the end of bucket ${bucketIndex}'s chain.`, bucketIndex, bucket.length - 1, "new", true));
  }

  return { operationLabel: "Insert", steps };
}

export function runSearch(input: HashLookupInput): ExecutionTrace<HashState> {
  const buckets = cloneBuckets(input.buckets);
  const { tableSize, key } = input;
  const steps: ExecutionStep<HashState>[] = [];

  const bucketIndex = hash(key, tableSize);
  steps.push(step(buckets, tableSize, "start", `Searching for key ${key}. Hash: ${key} % ${tableSize} = ${bucketIndex}.`, bucketIndex, null, "active"));

  const bucket = buckets[bucketIndex];
  for (let i = 0; i < bucket.length; i++) {
    steps.push(step(buckets, tableSize, "walk-chain", `Checking chain entry ${i}: key ${bucket[i].key}.`, bucketIndex, i, "active"));
    if (bucket[i].key === key) {
      steps.push(step(buckets, tableSize, "found", `Found! key ${key} → value ${bucket[i].value}.`, bucketIndex, i, "found", true));
      return { operationLabel: "Search", steps };
    }
  }

  steps.push(step(buckets, tableSize, "not-found", `Reached the end of bucket ${bucketIndex}'s chain. Key ${key} is not in the table.`, bucketIndex, null, "none", true));
  return { operationLabel: "Search", steps };
}

export function runDelete(input: HashLookupInput): ExecutionTrace<HashState> {
  const buckets = cloneBuckets(input.buckets);
  const { tableSize, key } = input;
  const steps: ExecutionStep<HashState>[] = [];

  const bucketIndex = hash(key, tableSize);
  steps.push(step(buckets, tableSize, "start", `Deleting key ${key}. Hash: ${key} % ${tableSize} = ${bucketIndex}.`, bucketIndex, null, "active"));

  const bucket = buckets[bucketIndex];
  const idx = bucket.findIndex((e) => e.key === key);
  if (idx === -1) {
    steps.push(step(buckets, tableSize, "not-found", `Key ${key} is not in bucket ${bucketIndex}'s chain — nothing to delete.`, bucketIndex, null, "none", true));
    return { operationLabel: "Delete", steps };
  }

  steps.push(step(buckets, tableSize, "walk-chain", `Found key ${key} at chain position ${idx} in bucket ${bucketIndex}.`, bucketIndex, idx, "active"));
  bucket.splice(idx, 1);
  steps.push(step(buckets, tableSize, "removed", `Removed key ${key} from the chain. Bucket ${bucketIndex} now has ${bucket.length} entr${bucket.length === 1 ? "y" : "ies"}.`, bucketIndex, null, "removed", true));
  return { operationLabel: "Delete", steps };
}

export const hashOperations = {
  insert: {
    id: "insert",
    label: "Insert",
    description: "Hash the key to a bucket index, then insert at the end of that bucket's chain (or update if the key already exists).",
    run: (input: HashInsertInput) => runInsert(input),
    complexity: { time: { average: "O(1)", worst: "O(n) — every key hashing to the same bucket" }, space: "O(1)" },
    sourceByLanguage: {
      cpp: {
        code: `struct HashTable {
    vector<list<pair<int,int>>> buckets;
    int size;
};

void insertKey(HashTable& table, int key, int value) {
    int idx = ((key % table.size) + table.size) % table.size;
    for (auto& entry : table.buckets[idx]) {
        if (entry.first == key) {
            entry.second = value;
            return;
        }
    }
    table.buckets[idx].push_back({key, value});
}`,
        lineMap: { start: 7, "collision-check": 8, update: 10, insert: 14 },
      },
      python: {
        code: `def insert_key(buckets, table_size, key, value):
    idx = key % table_size
    for i, (k, v) in enumerate(buckets[idx]):
        if k == key:
            buckets[idx][i] = (key, value)
            return
    buckets[idx].append((key, value))`,
        lineMap: { start: 2, "collision-check": 3, update: 5, insert: 7 },
      },
      java: {
        code: `void insertKey(List<int[]>[] buckets, int tableSize, int key, int value) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    for (int[] entry : buckets[idx]) {
        if (entry[0] == key) {
            entry[1] = value;
            return;
        }
    }
    buckets[idx].add(new int[]{key, value});
}`,
        lineMap: { start: 2, "collision-check": 3, update: 5, insert: 9 },
      },
      c: {
        code: `typedef struct Node { int key, value; struct Node* next; } Node;

void insertKey(Node* buckets[], int tableSize, int key, int value) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    for (Node* cur = buckets[idx]; cur != NULL; cur = cur->next) {
        if (cur->key == key) { cur->value = value; return; }
    }
    Node* node = (Node*)malloc(sizeof(Node));
    node->key = key; node->value = value;
    node->next = buckets[idx];
    buckets[idx] = node;
}`,
        lineMap: { start: 4, "collision-check": 5, update: 6, insert: 11 },
      },
    },
  },
  search: {
    id: "search",
    label: "Search",
    description: "Hash the key to a bucket index, then walk that bucket's chain comparing keys.",
    run: (input: HashLookupInput) => runSearch(input),
    complexity: { time: { average: "O(1)", worst: "O(n)" }, space: "O(1)" },
    sourceByLanguage: {
      cpp: {
        code: `int searchKey(HashTable& table, int key) {
    int idx = ((key % table.size) + table.size) % table.size;
    for (auto& entry : table.buckets[idx]) {
        if (entry.first == key) {
            return entry.second;
        }
    }
    return -1;
}`,
        lineMap: { start: 2, "walk-chain": 3, found: 5, "not-found": 8 },
      },
      python: {
        code: `def search_key(buckets, table_size, key):
    idx = key % table_size
    for k, v in buckets[idx]:
        if k == key:
            return v
    return None`,
        lineMap: { start: 2, "walk-chain": 3, found: 5, "not-found": 6 },
      },
      java: {
        code: `int searchKey(List<int[]>[] buckets, int tableSize, int key) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    for (int[] entry : buckets[idx]) {
        if (entry[0] == key) {
            return entry[1];
        }
    }
    return -1;
}`,
        lineMap: { start: 2, "walk-chain": 3, found: 5, "not-found": 8 },
      },
      c: {
        code: `int searchKey(Node* buckets[], int tableSize, int key) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    for (Node* cur = buckets[idx]; cur != NULL; cur = cur->next) {
        if (cur->key == key) return cur->value;
    }
    return -1;
}`,
        lineMap: { start: 2, "walk-chain": 3, found: 4, "not-found": 5 },
      },
    },
  },
  delete: {
    id: "delete",
    label: "Delete",
    description: "Hash the key to a bucket index, find it in that bucket's chain, and unlink it.",
    run: (input: HashLookupInput) => runDelete(input),
    complexity: { time: { average: "O(1)", worst: "O(n)" }, space: "O(1)" },
    sourceByLanguage: {
      cpp: {
        code: `void deleteKey(HashTable& table, int key) {
    int idx = ((key % table.size) + table.size) % table.size;
    auto& chain = table.buckets[idx];
    for (auto it = chain.begin(); it != chain.end(); ++it) {
        if (it->first == key) {
            chain.erase(it);
            return;
        }
    }
}`,
        lineMap: { start: 2, "walk-chain": 4, removed: 6, "not-found": 10 },
      },
      python: {
        code: `def delete_key(buckets, table_size, key):
    idx = key % table_size
    for i, (k, v) in enumerate(buckets[idx]):
        if k == key:
            del buckets[idx][i]
            return`,
        lineMap: { start: 2, "walk-chain": 3, removed: 5, "not-found": 1 },
      },
      java: {
        code: `void deleteKey(List<int[]>[] buckets, int tableSize, int key) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    for (int[] entry : buckets[idx]) {
        if (entry[0] == key) {
            buckets[idx].remove(entry);
            return;
        }
    }
}`,
        lineMap: { start: 2, "walk-chain": 3, removed: 5, "not-found": 1 },
      },
      c: {
        code: `void deleteKey(Node* buckets[], int tableSize, int key) {
    int idx = ((key % tableSize) + tableSize) % tableSize;
    Node* cur = buckets[idx];
    Node* prev = NULL;
    while (cur != NULL) {
        if (cur->key == key) {
            if (prev == NULL) buckets[idx] = cur->next;
            else prev->next = cur->next;
            free(cur);
            return;
        }
        prev = cur;
        cur = cur->next;
    }
}`,
        lineMap: { start: 2, "walk-chain": 5, removed: 9, "not-found": 15 },
      },
    },
  },
};

export type HashOpId = keyof typeof hashOperations;
