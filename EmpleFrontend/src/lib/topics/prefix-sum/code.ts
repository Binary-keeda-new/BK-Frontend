import type { SourceByLanguage } from "@/lib/engine/types";

export const buildCode: SourceByLanguage = {
  cpp: {
    code: `vector<int> buildPrefixSum(vector<int>& arr) {
    int n = arr.size();
    vector<int> prefix(n);
    prefix[0] = arr[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + arr[i];
    }
    return prefix;
}`,
    lineMap: { init: 4, accumulate: 6, done: 8 },
  },
  python: {
    code: `def build_prefix_sum(arr):
    prefix = [0] * len(arr)
    prefix[0] = arr[0]
    for i in range(1, len(arr)):
        prefix[i] = prefix[i - 1] + arr[i]
    return prefix`,
    lineMap: { init: 3, accumulate: 5, done: 6 },
  },
  java: {
    code: `int[] buildPrefixSum(int[] arr) {
    int n = arr.length;
    int[] prefix = new int[n];
    prefix[0] = arr[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + arr[i];
    }
    return prefix;
}`,
    lineMap: { init: 4, accumulate: 6, done: 8 },
  },
  c: {
    code: `void buildPrefixSum(int arr[], int n, int* prefix) {
    prefix[0] = arr[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + arr[i];
    }
}`,
    lineMap: { init: 2, accumulate: 4, done: 6 },
  },
};

export const queryCode: SourceByLanguage = {
  cpp: {
    code: `int rangeQuery(vector<int>& prefix, int left, int right) {
    if (left == 0) {
        return prefix[right];
    }
    return prefix[right] - prefix[left - 1];
}`,
    lineMap: { start: 1, formula: 5 },
  },
  python: {
    code: `def range_query(prefix, left, right):
    if left == 0:
        return prefix[right]
    return prefix[right] - prefix[left - 1]`,
    lineMap: { start: 1, formula: 4 },
  },
  java: {
    code: `int rangeQuery(int[] prefix, int left, int right) {
    if (left == 0) {
        return prefix[right];
    }
    return prefix[right] - prefix[left - 1];
}`,
    lineMap: { start: 1, formula: 5 },
  },
  c: {
    code: `int rangeQuery(int* prefix, int left, int right) {
    if (left == 0) {
        return prefix[right];
    }
    return prefix[right] - prefix[left - 1];
}`,
    lineMap: { start: 1, formula: 5 },
  },
};
