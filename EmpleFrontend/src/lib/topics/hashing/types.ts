export interface HashEntry {
  key: number;
  value: number;
}

export interface HashState {
  tableSize: number;
  buckets: HashEntry[][];
  activeBucket: number | null;
  activeChainIndex: number | null;
  kind: "none" | "active" | "new" | "removed" | "found";
}

export interface HashInsertInput {
  buckets: HashEntry[][];
  tableSize: number;
  key: number;
  value: number;
}

export interface HashLookupInput {
  buckets: HashEntry[][];
  tableSize: number;
  key: number;
}
