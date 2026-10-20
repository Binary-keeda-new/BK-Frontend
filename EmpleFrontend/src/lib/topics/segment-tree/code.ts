import type { SourceByLanguage } from "@/lib/engine/types";

export const buildCode: SourceByLanguage = {
  cpp: {
    code: `void build(int tree[], int arr[], int node, int lo, int hi) {
    if (lo == hi) {
        tree[node] = arr[lo];
        return;
    }
    int mid = (lo + hi) / 2;
    build(tree, arr, 2 * node, lo, mid);
    build(tree, arr, 2 * node + 1, mid + 1, hi);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, leaf: 3, visit: 6, combine: 9, done: 10 },
  },
  python: {
    code: `def build(tree, arr, node, lo, hi):
    if lo == hi:
        tree[node] = arr[lo]
        return
    mid = (lo + hi) // 2
    build(tree, arr, 2 * node, lo, mid)
    build(tree, arr, 2 * node + 1, mid + 1, hi)
    tree[node] = tree[2 * node] + tree[2 * node + 1]`,
    lineMap: { start: 1, leaf: 3, visit: 5, combine: 8, done: 8 },
  },
  java: {
    code: `void build(int[] tree, int[] arr, int node, int lo, int hi) {
    if (lo == hi) {
        tree[node] = arr[lo];
        return;
    }
    int mid = (lo + hi) / 2;
    build(tree, arr, 2 * node, lo, mid);
    build(tree, arr, 2 * node + 1, mid + 1, hi);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, leaf: 3, visit: 6, combine: 9, done: 10 },
  },
  c: {
    code: `void build(int tree[], int arr[], int node, int lo, int hi) {
    if (lo == hi) {
        tree[node] = arr[lo];
        return;
    }
    int mid = (lo + hi) / 2;
    build(tree, arr, 2 * node, lo, mid);
    build(tree, arr, 2 * node + 1, mid + 1, hi);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, leaf: 3, visit: 6, combine: 9, done: 10 },
  },
};

export const queryCode: SourceByLanguage = {
  cpp: {
    code: `int query(int tree[], int node, int lo, int hi, int l, int r) {
    if (r < lo || hi < l) {
        return 0; // completely outside
    }
    if (l <= lo && hi <= r) {
        return tree[node]; // completely inside
    }
    int mid = (lo + hi) / 2;
    int leftSum = query(tree, 2 * node, lo, mid, l, r);
    int rightSum = query(tree, 2 * node + 1, mid + 1, hi, l, r);
    return leftSum + rightSum;
}`,
    lineMap: { start: 1, skip: 3, "full-match": 6, partial: 8, "combine-query": 11, done: 11 },
  },
  python: {
    code: `def query(tree, node, lo, hi, l, r):
    if r < lo or hi < l:
        return 0  # completely outside
    if l <= lo and hi <= r:
        return tree[node]  # completely inside
    mid = (lo + hi) // 2
    left_sum = query(tree, 2 * node, lo, mid, l, r)
    right_sum = query(tree, 2 * node + 1, mid + 1, hi, l, r)
    return left_sum + right_sum`,
    lineMap: { start: 1, skip: 3, "full-match": 5, partial: 6, "combine-query": 9, done: 9 },
  },
  java: {
    code: `int query(int[] tree, int node, int lo, int hi, int l, int r) {
    if (r < lo || hi < l) {
        return 0; // completely outside
    }
    if (l <= lo && hi <= r) {
        return tree[node]; // completely inside
    }
    int mid = (lo + hi) / 2;
    int leftSum = query(tree, 2 * node, lo, mid, l, r);
    int rightSum = query(tree, 2 * node + 1, mid + 1, hi, l, r);
    return leftSum + rightSum;
}`,
    lineMap: { start: 1, skip: 3, "full-match": 6, partial: 8, "combine-query": 11, done: 11 },
  },
  c: {
    code: `int query(int tree[], int node, int lo, int hi, int l, int r) {
    if (r < lo || hi < l) {
        return 0; // completely outside
    }
    if (l <= lo && hi <= r) {
        return tree[node]; // completely inside
    }
    int mid = (lo + hi) / 2;
    int leftSum = query(tree, 2 * node, lo, mid, l, r);
    int rightSum = query(tree, 2 * node + 1, mid + 1, hi, l, r);
    return leftSum + rightSum;
}`,
    lineMap: { start: 1, skip: 3, "full-match": 6, partial: 8, "combine-query": 11, done: 11 },
  },
};

export const updateCode: SourceByLanguage = {
  cpp: {
    code: `void update(int tree[], int node, int lo, int hi, int index, int value) {
    if (lo == hi) {
        tree[node] = value;
        return;
    }
    int mid = (lo + hi) / 2;
    if (index <= mid) {
        update(tree, 2 * node, lo, mid, index, value);
    } else {
        update(tree, 2 * node + 1, mid + 1, hi, index, value);
    }
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, "update-leaf": 3, recompute: 12, done: 13 },
  },
  python: {
    code: `def update(tree, node, lo, hi, index, value):
    if lo == hi:
        tree[node] = value
        return
    mid = (lo + hi) // 2
    if index <= mid:
        update(tree, 2 * node, lo, mid, index, value)
    else:
        update(tree, 2 * node + 1, mid + 1, hi, index, value)
    tree[node] = tree[2 * node] + tree[2 * node + 1]`,
    lineMap: { start: 1, "update-leaf": 3, recompute: 10, done: 10 },
  },
  java: {
    code: `void update(int[] tree, int node, int lo, int hi, int index, int value) {
    if (lo == hi) {
        tree[node] = value;
        return;
    }
    int mid = (lo + hi) / 2;
    if (index <= mid) {
        update(tree, 2 * node, lo, mid, index, value);
    } else {
        update(tree, 2 * node + 1, mid + 1, hi, index, value);
    }
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, "update-leaf": 3, recompute: 12, done: 13 },
  },
  c: {
    code: `void update(int tree[], int node, int lo, int hi, int index, int value) {
    if (lo == hi) {
        tree[node] = value;
        return;
    }
    int mid = (lo + hi) / 2;
    if (index <= mid) {
        update(tree, 2 * node, lo, mid, index, value);
    } else {
        update(tree, 2 * node + 1, mid + 1, hi, index, value);
    }
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}`,
    lineMap: { start: 1, "update-leaf": 3, recompute: 12, done: 13 },
  },
};
