import type { SourceByLanguage } from "@/lib/engine/types";

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `struct Node {
    int value;
    Node* left;
    Node* right;
};

Node* insertNode(Node* root, int value) {
    if (root == nullptr) {
        return new Node{value, nullptr, nullptr};
    }
    if (value == root->value) {
        return root; // duplicate: no-op
    }
    if (value < root->value) {
        root->left = insertNode(root->left, value);
    } else {
        root->right = insertNode(root->right, value);
    }
    return root;
}`,
    lineMap: { start: 7, compare: 11, duplicate: 12, "go-left": 15, "go-right": 17, "attach-left": 15, "attach-right": 17, "insert-root": 9 },
  },
  python: {
    code: `class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert_node(root, value):
    if root is None:
        return Node(value)
    if value == root.value:
        return root  # duplicate: no-op
    if value < root.value:
        root.left = insert_node(root.left, value)
    else:
        root.right = insert_node(root.right, value)
    return root`,
    lineMap: { start: 7, compare: 10, duplicate: 11, "go-left": 13, "go-right": 15, "attach-left": 13, "attach-right": 15, "insert-root": 9 },
  },
  java: {
    code: `class Node {
    int value;
    Node left, right;
    Node(int value) { this.value = value; }
}

Node insertNode(Node root, int value) {
    if (root == null) {
        return new Node(value);
    }
    if (value == root.value) {
        return root; // duplicate: no-op
    }
    if (value < root.value) {
        root.left = insertNode(root.left, value);
    } else {
        root.right = insertNode(root.right, value);
    }
    return root;
}`,
    lineMap: { start: 7, compare: 11, duplicate: 12, "go-left": 15, "go-right": 17, "attach-left": 15, "attach-right": 17, "insert-root": 9 },
  },
  c: {
    code: `typedef struct Node {
    int value;
    struct Node* left;
    struct Node* right;
} Node;

Node* insertNode(Node* root, int value) {
    if (root == NULL) {
        Node* node = (Node*)malloc(sizeof(Node));
        node->value = value;
        node->left = node->right = NULL;
        return node;
    }
    if (value == root->value) {
        return root; // duplicate: no-op
    }
    if (value < root->value) {
        root->left = insertNode(root->left, value);
    } else {
        root->right = insertNode(root->right, value);
    }
    return root;
}`,
    lineMap: { start: 7, compare: 14, duplicate: 15, "go-left": 18, "go-right": 20, "attach-left": 18, "attach-right": 20, "insert-root": 9 },
  },
};

export const searchCode: SourceByLanguage = {
  cpp: {
    code: `bool searchNode(Node* root, int target) {
    if (root == nullptr) {
        return false; // not found
    }
    if (target == root->value) {
        return true; // found
    }
    if (target < root->value) {
        return searchNode(root->left, target);
    }
    return searchNode(root->right, target);
}`,
    lineMap: { start: 1, compare: 5, found: 6, "go-left": 9, "go-right": 11, "not-found": 3 },
  },
  python: {
    code: `def search_node(root, target):
    if root is None:
        return False  # not found
    if target == root.value:
        return True  # found
    if target < root.value:
        return search_node(root.left, target)
    return search_node(root.right, target)`,
    lineMap: { start: 1, compare: 4, found: 5, "go-left": 7, "go-right": 8, "not-found": 3 },
  },
  java: {
    code: `boolean searchNode(Node root, int target) {
    if (root == null) {
        return false; // not found
    }
    if (target == root.value) {
        return true; // found
    }
    if (target < root.value) {
        return searchNode(root.left, target);
    }
    return searchNode(root.right, target);
}`,
    lineMap: { start: 1, compare: 5, found: 6, "go-left": 9, "go-right": 11, "not-found": 3 },
  },
  c: {
    code: `int searchNode(Node* root, int target) {
    if (root == NULL) {
        return 0; // not found
    }
    if (target == root->value) {
        return 1; // found
    }
    if (target < root->value) {
        return searchNode(root->left, target);
    }
    return searchNode(root->right, target);
}`,
    lineMap: { start: 1, compare: 5, found: 6, "go-left": 9, "go-right": 11, "not-found": 3 },
  },
};

export const deleteCode: SourceByLanguage = {
  cpp: {
    code: `Node* deleteNode(Node* root, int value) {
    if (root == nullptr) {
        return nullptr; // not found
    }
    if (value < root->value) {
        root->left = deleteNode(root->left, value);
        return root;
    }
    if (value > root->value) {
        root->right = deleteNode(root->right, value);
        return root;
    }
    // found the node to delete
    if (root->left == nullptr && root->right == nullptr) {
        delete root;
        return nullptr; // leaf
    }
    if (root->left == nullptr || root->right == nullptr) {
        Node* child = (root->left != nullptr) ? root->left : root->right;
        delete root;
        return child; // one child
    }
    Node* successor = root->right;
    while (successor->left != nullptr) {
        successor = successor->left;
    }
    root->value = successor->value; // copy successor value
    root->right = deleteNode(root->right, successor->value); // remove successor
    return root;
}`,
    lineMap: {
      start: 1,
      compare: 5,
      "not-found": 3,
      "found-target": 13,
      "delete-leaf": 16,
      "delete-one-child": 21,
      "find-successor": 23,
      "traverse-successor": 25,
      "copy-successor": 27,
      "remove-successor": 28,
    },
  },
  python: {
    code: `def delete_node(root, value):
    if root is None:
        return None  # not found
    if value < root.value:
        root.left = delete_node(root.left, value)
        return root
    if value > root.value:
        root.right = delete_node(root.right, value)
        return root
    # found the node to delete
    if root.left is None and root.right is None:
        return None  # leaf
    if root.left is None or root.right is None:
        return root.left if root.left is not None else root.right  # one child
    successor = root.right
    while successor.left is not None:
        successor = successor.left
    root.value = successor.value  # copy successor value
    root.right = delete_node(root.right, successor.value)  # remove successor
    return root`,
    lineMap: {
      start: 1,
      compare: 4,
      "not-found": 3,
      "found-target": 10,
      "delete-leaf": 12,
      "delete-one-child": 14,
      "find-successor": 15,
      "traverse-successor": 17,
      "copy-successor": 18,
      "remove-successor": 19,
    },
  },
  java: {
    code: `Node deleteNode(Node root, int value) {
    if (root == null) {
        return null; // not found
    }
    if (value < root.value) {
        root.left = deleteNode(root.left, value);
        return root;
    }
    if (value > root.value) {
        root.right = deleteNode(root.right, value);
        return root;
    }
    // found the node to delete
    if (root.left == null && root.right == null) {
        return null; // leaf
    }
    if (root.left == null || root.right == null) {
        return (root.left != null) ? root.left : root.right; // one child
    }
    Node successor = root.right;
    while (successor.left != null) {
        successor = successor.left;
    }
    root.value = successor.value; // copy successor value
    root.right = deleteNode(root.right, successor.value); // remove successor
    return root;
}`,
    lineMap: {
      start: 1,
      compare: 5,
      "not-found": 3,
      "found-target": 13,
      "delete-leaf": 15,
      "delete-one-child": 18,
      "find-successor": 20,
      "traverse-successor": 22,
      "copy-successor": 24,
      "remove-successor": 25,
    },
  },
  c: {
    code: `Node* deleteNode(Node* root, int value) {
    if (root == NULL) {
        return NULL; // not found
    }
    if (value < root->value) {
        root->left = deleteNode(root->left, value);
        return root;
    }
    if (value > root->value) {
        root->right = deleteNode(root->right, value);
        return root;
    }
    // found the node to delete
    if (root->left == NULL && root->right == NULL) {
        free(root);
        return NULL; // leaf
    }
    if (root->left == NULL || root->right == NULL) {
        Node* child = (root->left != NULL) ? root->left : root->right;
        free(root);
        return child; // one child
    }
    Node* successor = root->right;
    while (successor->left != NULL) {
        successor = successor->left;
    }
    root->value = successor->value; // copy successor value
    root->right = deleteNode(root->right, successor->value); // remove successor
    return root;
}`,
    lineMap: {
      start: 1,
      compare: 5,
      "not-found": 3,
      "found-target": 13,
      "delete-leaf": 16,
      "delete-one-child": 21,
      "find-successor": 23,
      "traverse-successor": 25,
      "copy-successor": 27,
      "remove-successor": 28,
    },
  },
};

export const inorderCode: SourceByLanguage = {
  cpp: {
    code: `void inorder(Node* root, vector<int>& result) {
    if (root == nullptr) {
        return;
    }
    inorder(root->left, result);
    result.push_back(root->value);
    inorder(root->right, result);
}`,
    lineMap: { start: 1, visit: 6, done: 8 },
  },
  python: {
    code: `def inorder(root, result):
    if root is None:
        return
    inorder(root.left, result)
    result.append(root.value)
    inorder(root.right, result)`,
    lineMap: { start: 1, visit: 5, done: 6 },
  },
  java: {
    code: `void inorder(Node root, List<Integer> result) {
    if (root == null) {
        return;
    }
    inorder(root.left, result);
    result.add(root.value);
    inorder(root.right, result);
}`,
    lineMap: { start: 1, visit: 6, done: 8 },
  },
  c: {
    code: `void inorder(Node* root, int* result, int* count) {
    if (root == NULL) {
        return;
    }
    inorder(root->left, result, count);
    result[(*count)++] = root->value;
    inorder(root->right, result, count);
}`,
    lineMap: { start: 1, visit: 6, done: 8 },
  },
};

export const preorderCode: SourceByLanguage = {
  cpp: {
    code: `void preorder(Node* root, vector<int>& result) {
    if (root == nullptr) {
        return;
    }
    result.push_back(root->value);
    preorder(root->left, result);
    preorder(root->right, result);
}`,
    lineMap: { start: 1, visit: 5, done: 8 },
  },
  python: {
    code: `def preorder(root, result):
    if root is None:
        return
    result.append(root.value)
    preorder(root.left, result)
    preorder(root.right, result)`,
    lineMap: { start: 1, visit: 4, done: 6 },
  },
  java: {
    code: `void preorder(Node root, List<Integer> result) {
    if (root == null) {
        return;
    }
    result.add(root.value);
    preorder(root.left, result);
    preorder(root.right, result);
}`,
    lineMap: { start: 1, visit: 5, done: 8 },
  },
  c: {
    code: `void preorder(Node* root, int* result, int* count) {
    if (root == NULL) {
        return;
    }
    result[(*count)++] = root->value;
    preorder(root->left, result, count);
    preorder(root->right, result, count);
}`,
    lineMap: { start: 1, visit: 5, done: 8 },
  },
};

export const postorderCode: SourceByLanguage = {
  cpp: {
    code: `void postorder(Node* root, vector<int>& result) {
    if (root == nullptr) {
        return;
    }
    postorder(root->left, result);
    postorder(root->right, result);
    result.push_back(root->value);
}`,
    lineMap: { start: 1, visit: 7, done: 8 },
  },
  python: {
    code: `def postorder(root, result):
    if root is None:
        return
    postorder(root.left, result)
    postorder(root.right, result)
    result.append(root.value)`,
    lineMap: { start: 1, visit: 6, done: 6 },
  },
  java: {
    code: `void postorder(Node root, List<Integer> result) {
    if (root == null) {
        return;
    }
    postorder(root.left, result);
    postorder(root.right, result);
    result.add(root.value);
}`,
    lineMap: { start: 1, visit: 7, done: 8 },
  },
  c: {
    code: `void postorder(Node* root, int* result, int* count) {
    if (root == NULL) {
        return;
    }
    postorder(root->left, result, count);
    postorder(root->right, result, count);
    result[(*count)++] = root->value;
}`,
    lineMap: { start: 1, visit: 7, done: 8 },
  },
};
