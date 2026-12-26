import type { SourceByLanguage } from "@/lib/engine/types";

export const buildCode: SourceByLanguage = {
  cpp: {
    code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> buildPrefixSum(vector<int>& arr);

int main() {
    vector<int> arr = {3, 1, 4, 1, 5, 9, 2};
    vector<int> prefix = buildPrefixSum(arr);
    for (int p : prefix) cout << p << " ";
    cout << endl;
    return 0;
}

vector<int> buildPrefixSum(vector<int>& arr) {
    int n = arr.size();
    vector<int> prefix(n);
    prefix[0] = arr[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + arr[i];
    }
    return prefix;
}`,
    lineMap: { init: 18, accumulate: 20, done: 22 },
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
    code: `public class Main {
    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5, 9, 2};
        int[] prefix = buildPrefixSum(arr);
        for (int p : prefix) System.out.print(p + " ");
        System.out.println();
    }

    static int[] buildPrefixSum(int[] arr) {
        int n = arr.length;
        int[] prefix = new int[n];
        prefix[0] = arr[0];
        for (int i = 1; i < n; i++) {
            prefix[i] = prefix[i - 1] + arr[i];
        }
        return prefix;
    }
}`,
    lineMap: { init: 12, accumulate: 14, done: 16 },
  },
  c: {
    code: `#include <stdio.h>

void buildPrefixSum(int arr[], int n, int* prefix);

int main() {
    int arr[] = {3, 1, 4, 1, 5, 9, 2};
    int n = 7;
    int prefix[7];
    buildPrefixSum(arr, n, prefix);
    for (int i = 0; i < n; i++) printf("%d ", prefix[i]);
    printf("\\n");
    return 0;
}

void buildPrefixSum(int arr[], int n, int* prefix) {
    prefix[0] = arr[0];
    for (int i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] + arr[i];
    }
}`,
    lineMap: { init: 16, accumulate: 18, done: 20 },
  },
};

export const queryCode: SourceByLanguage = {
  cpp: {
    code: `#include <iostream>
#include <vector>
using namespace std;

int rangeQuery(vector<int>& prefix, int left, int right);

int main() {
    vector<int> prefix = {3, 4, 8, 9, 14, 23, 25};
    int left = 2, right = 5;
    cout << rangeQuery(prefix, left, right) << endl;
    return 0;
}

int rangeQuery(vector<int>& prefix, int left, int right) {
    if (left == 0) {
        return prefix[right];
    }
    return prefix[right] - prefix[left - 1];
}`,
    lineMap: { start: 7, formula: 18 },
  },
  python: {
    code: `def range_query(prefix, left, right):
    if left == 0:
        return prefix[right]
    return prefix[right] - prefix[left - 1]`,
    lineMap: { start: 1, formula: 4 },
  },
  java: {
    code: `public class Main {
    public static void main(String[] args) {
        int[] prefix = {3, 4, 8, 9, 14, 23, 25};
        int left = 2, right = 5;
        System.out.println(rangeQuery(prefix, left, right));
    }

    static int rangeQuery(int[] prefix, int left, int right) {
        if (left == 0) {
            return prefix[right];
        }
        return prefix[right] - prefix[left - 1];
    }
}`,
    lineMap: { start: 2, formula: 12 },
  },
  c: {
    code: `#include <stdio.h>

int rangeQuery(int* prefix, int left, int right);

int main() {
    int prefix[] = {3, 4, 8, 9, 14, 23, 25};
    int left = 2, right = 5;
    printf("%d\\n", rangeQuery(prefix, left, right));
    return 0;
}

int rangeQuery(int* prefix, int left, int right) {
    if (left == 0) {
        return prefix[right];
    }
    return prefix[right] - prefix[left - 1];
}`,
    lineMap: { start: 5, formula: 16 },
  },
};
