import type { SourceByLanguage } from "@/lib/engine/types";

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `enum Color { RED, BLACK };

struct Node {
    int value;
    Color color;
    Node* parent;
    Node* left;
    Node* right;
};

void leftRotate(Node*& root, Node* x) {
    Node* y = x->right;
    x->right = y->left;
    if (y->left) y->left->parent = x;
    y->parent = x->parent;
    if (!x->parent) root = y;
    else if (x == x->parent->left) x->parent->left = y;
    else x->parent->right = y;
    y->left = x;
    x->parent = y;
}

void rightRotate(Node*& root, Node* x) {
    Node* y = x->left;
    x->left = y->right;
    if (y->right) y->right->parent = x;
    y->parent = x->parent;
    if (!x->parent) root = y;
    else if (x == x->parent->right) x->parent->right = y;
    else x->parent->left = y;
    y->right = x;
    x->parent = y;
}

Node* insertNode(Node*& root, int value) {
    Node* parent = nullptr;
    Node* curr = root;
    while (curr) {
        if (value == curr->value) return curr; // duplicate: no-op
        parent = curr;
        if (value < curr->value) curr = curr->left;
        else curr = curr->right;
    }

    Node* z = new Node{value, RED, parent, nullptr, nullptr};
    if (!parent) root = z;
    else if (value < parent->value) parent->left = z;
    else parent->right = z;

    while (z->parent && z->parent->color == RED) {
        Node* p = z->parent;
        Node* g = p->parent;
        if (p == g->left) {
            Node* uncle = g->right;
            if (uncle && uncle->color == RED) {
                p->color = BLACK; uncle->color = BLACK; g->color = RED;
                z = g;
            } else {
                if (z == p->right) { z = p; leftRotate(root, z); p = z->parent; }
                p->color = BLACK; g->color = RED;
                rightRotate(root, g);
            }
        } else {
            Node* uncle = g->left;
            if (uncle && uncle->color == RED) {
                p->color = BLACK; uncle->color = BLACK; g->color = RED;
                z = g;
            } else {
                if (z == p->left) { z = p; rightRotate(root, z); p = z->parent; }
                p->color = BLACK; g->color = RED;
                leftRotate(root, g);
            }
        }
    }
    root->color = BLACK;
    return z;
}`,
    lineMap: {
      start: 37,
      compare: 39,
      duplicate: 39,
      "go-left": 41,
      "go-right": 42,
      "attach-left": 47,
      "attach-right": 48,
      "insert-root": 46,
      violation: 50,
      recolor: 56,
      "rotate-left": 59,
      "rotate-right": 61,
      "fixup-done": 50,
      "root-black": 75,
      done: 76,
    },
  },
  python: {
    code: `RED, BLACK = "red", "black"

class Node:
    def __init__(self, value, color=RED):
        self.value = value
        self.color = color
        self.parent = None
        self.left = None
        self.right = None

def left_rotate(root, x):
    y = x.right
    x.right = y.left
    if y.left: y.left.parent = x
    y.parent = x.parent
    if x.parent is None: root = y
    elif x is x.parent.left: x.parent.left = y
    else: x.parent.right = y
    y.left = x
    x.parent = y
    return root

def right_rotate(root, x):
    y = x.left
    x.left = y.right
    if y.right: y.right.parent = x
    y.parent = x.parent
    if x.parent is None: root = y
    elif x is x.parent.right: x.parent.right = y
    else: x.parent.left = y
    y.right = x
    x.parent = y
    return root

def insert_node(root, value):
    parent = None
    curr = root
    while curr:
        if value == curr.value:
            return root  # duplicate: no-op
        parent = curr
        curr = curr.left if value < curr.value else curr.right

    z = Node(value, RED)
    z.parent = parent
    if parent is None:
        root = z
    elif value < parent.value:
        parent.left = z
    else:
        parent.right = z

    while z.parent and z.parent.color == RED:
        p = z.parent
        g = p.parent
        if p is g.left:
            uncle = g.right
            if uncle and uncle.color == RED:
                p.color = BLACK; uncle.color = BLACK; g.color = RED
                z = g
            else:
                if z is p.right:
                    z = p
                    root = left_rotate(root, z)
                    p = z.parent
                p.color = BLACK; g.color = RED
                root = right_rotate(root, g)
        else:
            uncle = g.left
            if uncle and uncle.color == RED:
                p.color = BLACK; uncle.color = BLACK; g.color = RED
                z = g
            else:
                if z is p.left:
                    z = p
                    root = right_rotate(root, z)
                    p = z.parent
                p.color = BLACK; g.color = RED
                root = left_rotate(root, g)

    root.color = BLACK
    return root`,
    lineMap: {
      start: 37,
      compare: 39,
      duplicate: 40,
      "go-left": 42,
      "go-right": 42,
      "attach-left": 49,
      "attach-right": 51,
      "insert-root": 47,
      violation: 53,
      recolor: 59,
      "rotate-left": 64,
      "rotate-right": 67,
      "fixup-done": 53,
      "root-black": 81,
      done: 82,
    },
  },
  java: {
    code: `class Node {
    int value;
    boolean red;
    Node parent, left, right;
    Node(int value) { this.value = value; this.red = true; }
}

class RedBlackTree {
    Node root;

    void leftRotate(Node x) {
        Node y = x.right;
        x.right = y.left;
        if (y.left != null) y.left.parent = x;
        y.parent = x.parent;
        if (x.parent == null) root = y;
        else if (x == x.parent.left) x.parent.left = y;
        else x.parent.right = y;
        y.left = x;
        x.parent = y;
    }

    void rightRotate(Node x) {
        Node y = x.left;
        x.left = y.right;
        if (y.right != null) y.right.parent = x;
        y.parent = x.parent;
        if (x.parent == null) root = y;
        else if (x == x.parent.right) x.parent.right = y;
        else x.parent.left = y;
        y.right = x;
        x.parent = y;
    }

    Node insertNode(int value) {
        Node parent = null;
        Node curr = root;
        while (curr != null) {
            if (value == curr.value) return curr; // duplicate: no-op
            parent = curr;
            if (value < curr.value) curr = curr.left;
            else curr = curr.right;
        }

        Node z = new Node(value);
        z.parent = parent;
        if (parent == null) root = z;
        else if (value < parent.value) parent.left = z;
        else parent.right = z;

        while (z.parent != null && z.parent.red) {
            Node p = z.parent;
            Node g = p.parent;
            if (p == g.left) {
                Node uncle = g.right;
                if (uncle != null && uncle.red) {
                    p.red = false; uncle.red = false; g.red = true;
                    z = g;
                } else {
                    if (z == p.right) { z = p; leftRotate(z); p = z.parent; }
                    p.red = false; g.red = true;
                    rightRotate(g);
                }
            } else {
                Node uncle = g.left;
                if (uncle != null && uncle.red) {
                    p.red = false; uncle.red = false; g.red = true;
                    z = g;
                } else {
                    if (z == p.left) { z = p; rightRotate(z); p = z.parent; }
                    p.red = false; g.red = true;
                    leftRotate(g);
                }
            }
        }
        root.red = false;
        return z;
    }
}`,
    lineMap: {
      start: 37,
      compare: 39,
      duplicate: 39,
      "go-left": 41,
      "go-right": 42,
      "attach-left": 48,
      "attach-right": 49,
      "insert-root": 47,
      violation: 51,
      recolor: 57,
      "rotate-left": 60,
      "rotate-right": 62,
      "fixup-done": 51,
      "root-black": 76,
      done: 77,
    },
  },
  c: {
    code: `typedef enum { RED, BLACK } Color;

typedef struct Node {
    int value;
    Color color;
    struct Node* parent;
    struct Node* left;
    struct Node* right;
} Node;

void leftRotate(Node** root, Node* x) {
    Node* y = x->right;
    x->right = y->left;
    if (y->left) y->left->parent = x;
    y->parent = x->parent;
    if (!x->parent) *root = y;
    else if (x == x->parent->left) x->parent->left = y;
    else x->parent->right = y;
    y->left = x;
    x->parent = y;
}

void rightRotate(Node** root, Node* x) {
    Node* y = x->left;
    x->left = y->right;
    if (y->right) y->right->parent = x;
    y->parent = x->parent;
    if (!x->parent) *root = y;
    else if (x == x->parent->right) x->parent->right = y;
    else x->parent->left = y;
    y->right = x;
    x->parent = y;
}

Node* insertNode(Node** root, int value) {
    Node* parent = NULL;
    Node* curr = *root;
    while (curr) {
        if (value == curr->value) return curr; /* duplicate: no-op */
        parent = curr;
        if (value < curr->value) curr = curr->left;
        else curr = curr->right;
    }

    Node* z = (Node*)malloc(sizeof(Node));
    z->value = value; z->color = RED; z->parent = parent; z->left = NULL; z->right = NULL;
    if (!parent) *root = z;
    else if (value < parent->value) parent->left = z;
    else parent->right = z;

    while (z->parent && z->parent->color == RED) {
        Node* p = z->parent;
        Node* g = p->parent;
        if (p == g->left) {
            Node* uncle = g->right;
            if (uncle && uncle->color == RED) {
                p->color = BLACK; uncle->color = BLACK; g->color = RED;
                z = g;
            } else {
                if (z == p->right) { z = p; leftRotate(root, z); p = z->parent; }
                p->color = BLACK; g->color = RED;
                rightRotate(root, g);
            }
        } else {
            Node* uncle = g->left;
            if (uncle && uncle->color == RED) {
                p->color = BLACK; uncle->color = BLACK; g->color = RED;
                z = g;
            } else {
                if (z == p->left) { z = p; rightRotate(root, z); p = z->parent; }
                p->color = BLACK; g->color = RED;
                leftRotate(root, g);
            }
        }
    }
    (*root)->color = BLACK;
    return z;
}`,
    lineMap: {
      start: 37,
      compare: 39,
      duplicate: 39,
      "go-left": 41,
      "go-right": 42,
      "attach-left": 48,
      "attach-right": 49,
      "insert-root": 47,
      violation: 51,
      recolor: 57,
      "rotate-left": 60,
      "rotate-right": 62,
      "fixup-done": 51,
      "root-black": 76,
      done: 77,
    },
  },
};

export const searchCode: SourceByLanguage = {
  cpp: {
    code: `bool searchNode(Node* root, int target) {
    Node* curr = root;
    while (curr != nullptr) {
        if (target == curr->value) {
            return true; // found (color is irrelevant to search)
        }
        if (target < curr->value) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }
    return false; // not found
}`,
    lineMap: { start: 2, compare: 4, found: 6, "go-left": 9, "go-right": 11, "not-found": 13 },
  },
  python: {
    code: `def search_node(root, target):
    curr = root
    while curr is not None:
        if target == curr.value:
            return True  # found (color is irrelevant to search)
        if target < curr.value:
            curr = curr.left
        else:
            curr = curr.right
    return False  # not found`,
    lineMap: { start: 2, compare: 4, found: 5, "go-left": 7, "go-right": 9, "not-found": 10 },
  },
  java: {
    code: `boolean searchNode(Node root, int target) {
    Node curr = root;
    while (curr != null) {
        if (target == curr.value) {
            return true; // found (color is irrelevant to search)
        }
        if (target < curr.value) {
            curr = curr.left;
        } else {
            curr = curr.right;
        }
    }
    return false; // not found
}`,
    lineMap: { start: 2, compare: 4, found: 5, "go-left": 8, "go-right": 10, "not-found": 13 },
  },
  c: {
    code: `int searchNode(Node* root, int target) {
    Node* curr = root;
    while (curr != NULL) {
        if (target == curr->value) {
            return 1; /* found (color is irrelevant to search) */
        }
        if (target < curr->value) {
            curr = curr->left;
        } else {
            curr = curr->right;
        }
    }
    return 0; /* not found */
}`,
    lineMap: { start: 2, compare: 4, found: 5, "go-left": 8, "go-right": 10, "not-found": 13 },
  },
};

export const deleteCode: SourceByLanguage = {
  cpp: {
    code: `Node* treeMinimum(Node* x) {
    while (x->left != nullptr) x = x->left;
    return x;
}

void transplant(Node*& root, Node* u, Node* v) {
    if (u->parent == nullptr) root = v;
    else if (u == u->parent->left) u->parent->left = v;
    else u->parent->right = v;
    if (v != nullptr) v->parent = u->parent;
}

Node* deleteNode(Node*& root, int value) {
    Node* z = root;
    while (z != nullptr && z->value != value) {
        z = (value < z->value) ? z->left : z->right;
    }
    if (z == nullptr) return nullptr; // not found

    Node* y = z;
    Color yOriginalColor = y->color;
    Node *x, *xParent;

    if (z->left == nullptr) {
        x = z->right;
        xParent = z->parent;
        transplant(root, z, z->right);
    } else if (z->right == nullptr) {
        x = z->left;
        xParent = z->parent;
        transplant(root, z, z->left);
    } else {
        y = treeMinimum(z->right);
        yOriginalColor = y->color;
        x = y->right;
        if (y->parent == z) {
            xParent = y;
        } else {
            xParent = y->parent;
            transplant(root, y, y->right);
            y->right = z->right;
            y->right->parent = y;
        }
        transplant(root, z, y);
        y->left = z->left;
        y->left->parent = y;
        y->color = z->color;
    }
    delete z;

    if (yOriginalColor == BLACK) {
        while (x != root && (x == nullptr || x->color == BLACK)) {
            Node* parent = (x != nullptr) ? x->parent : xParent;
            if (parent->left == x) {
                Node* w = parent->right;
                if (w->color == RED) {
                    w->color = BLACK; parent->color = RED;
                    leftRotate(root, parent);
                    w = parent->right;
                }
                bool wLeftBlack = (w->left == nullptr || w->left->color == BLACK);
                bool wRightBlack = (w->right == nullptr || w->right->color == BLACK);
                if (wLeftBlack && wRightBlack) {
                    w->color = RED;
                    x = parent; xParent = parent->parent;
                } else {
                    if (wRightBlack) {
                        w->left->color = BLACK; w->color = RED;
                        rightRotate(root, w);
                        w = parent->right;
                    }
                    w->color = parent->color; parent->color = BLACK;
                    if (w->right) w->right->color = BLACK;
                    leftRotate(root, parent);
                    x = root; xParent = nullptr;
                }
            } else {
                Node* w = parent->left;
                if (w->color == RED) {
                    w->color = BLACK; parent->color = RED;
                    rightRotate(root, parent);
                    w = parent->left;
                }
                bool wRightBlack = (w->right == nullptr || w->right->color == BLACK);
                bool wLeftBlack = (w->left == nullptr || w->left->color == BLACK);
                if (wRightBlack && wLeftBlack) {
                    w->color = RED;
                    x = parent; xParent = parent->parent;
                } else {
                    if (wLeftBlack) {
                        w->right->color = BLACK; w->color = RED;
                        leftRotate(root, w);
                        w = parent->left;
                    }
                    w->color = parent->color; parent->color = BLACK;
                    if (w->left) w->left->color = BLACK;
                    rightRotate(root, parent);
                    x = root; xParent = nullptr;
                }
            }
        }
        if (x != nullptr) x->color = BLACK;
    }
    return root;
}`,
    lineMap: {
      start: 14,
      compare: 15,
      "not-found": 18,
      "found-target": 20,
      "find-successor": 33,
      "traverse-successor": 2,
      splice: 27,
      "fixup-start": 51,
      "sibling-red": 58,
      "sibling-black-both-nephews-black": 64,
      "nephew-recolor-rotate": 68,
      "rotate-left": 74,
      "rotate-right": 97,
      "fixup-done": 102,
      done: 104,
    },
  },
  python: {
    code: `def tree_minimum(x):
    while x.left is not None:
        x = x.left
    return x

def transplant(root, u, v):
    if u.parent is None:
        root = v
    elif u is u.parent.left:
        u.parent.left = v
    else:
        u.parent.right = v
    if v is not None:
        v.parent = u.parent
    return root

def delete_node(root, value):
    z = root
    while z is not None and z.value != value:
        z = z.left if value < z.value else z.right
    if z is None:
        return root  # not found

    y = z
    y_original_color = y.color

    if z.left is None:
        x = z.right
        x_parent = z.parent
        root = transplant(root, z, z.right)
    elif z.right is None:
        x = z.left
        x_parent = z.parent
        root = transplant(root, z, z.left)
    else:
        y = tree_minimum(z.right)
        y_original_color = y.color
        x = y.right
        if y.parent is z:
            x_parent = y
        else:
            x_parent = y.parent
            root = transplant(root, y, y.right)
            y.right = z.right
            y.right.parent = y
        root = transplant(root, z, y)
        y.left = z.left
        y.left.parent = y
        y.color = z.color

    if y_original_color == BLACK:
        while x is not root and (x is None or x.color == BLACK):
            parent = x.parent if x is not None else x_parent
            if parent.left is x:
                w = parent.right
                if w.color == RED:
                    w.color = BLACK; parent.color = RED
                    root = left_rotate(root, parent)
                    w = parent.right
                w_left_black = w.left is None or w.left.color == BLACK
                w_right_black = w.right is None or w.right.color == BLACK
                if w_left_black and w_right_black:
                    w.color = RED
                    x, x_parent = parent, parent.parent
                else:
                    if w_right_black:
                        w.left.color = BLACK; w.color = RED
                        root = right_rotate(root, w)
                        w = parent.right
                    w.color = parent.color; parent.color = BLACK
                    if w.right: w.right.color = BLACK
                    root = left_rotate(root, parent)
                    x, x_parent = root, None
            else:
                w = parent.left
                if w.color == RED:
                    w.color = BLACK; parent.color = RED
                    root = right_rotate(root, parent)
                    w = parent.left
                w_right_black = w.right is None or w.right.color == BLACK
                w_left_black = w.left is None or w.left.color == BLACK
                if w_right_black and w_left_black:
                    w.color = RED
                    x, x_parent = parent, parent.parent
                else:
                    if w_left_black:
                        w.right.color = BLACK; w.color = RED
                        root = left_rotate(root, w)
                        w = parent.left
                    w.color = parent.color; parent.color = BLACK
                    if w.left: w.left.color = BLACK
                    root = right_rotate(root, parent)
                    x, x_parent = root, None
        if x is not None:
            x.color = BLACK

    return root`,
    lineMap: {
      start: 18,
      compare: 19,
      "not-found": 22,
      "found-target": 24,
      "find-successor": 36,
      "traverse-successor": 3,
      splice: 30,
      "fixup-start": 51,
      "sibling-red": 58,
      "sibling-black-both-nephews-black": 63,
      "nephew-recolor-rotate": 67,
      "rotate-left": 72,
      "rotate-right": 92,
      "fixup-done": 95,
      done: 97,
    },
  },
  java: {
    code: `Node treeMinimum(Node x) {
    while (x.left != null) x = x.left;
    return x;
}

void transplant(Node u, Node v) {
    if (u.parent == null) root = v;
    else if (u == u.parent.left) u.parent.left = v;
    else u.parent.right = v;
    if (v != null) v.parent = u.parent;
}

void deleteNode(int value) {
    Node z = root;
    while (z != null && z.value != value) {
        z = (value < z.value) ? z.left : z.right;
    }
    if (z == null) return; // not found

    Node y = z;
    boolean yOriginalRed = y.red;
    Node x, xParent;

    if (z.left == null) {
        x = z.right;
        xParent = z.parent;
        transplant(z, z.right);
    } else if (z.right == null) {
        x = z.left;
        xParent = z.parent;
        transplant(z, z.left);
    } else {
        y = treeMinimum(z.right);
        yOriginalRed = y.red;
        x = y.right;
        if (y.parent == z) {
            xParent = y;
        } else {
            xParent = y.parent;
            transplant(y, y.right);
            y.right = z.right;
            y.right.parent = y;
        }
        transplant(z, y);
        y.left = z.left;
        y.left.parent = y;
        y.red = z.red;
    }

    if (!yOriginalRed) {
        while (x != root && (x == null || !x.red)) {
            Node parent = (x != null) ? x.parent : xParent;
            if (parent.left == x) {
                Node w = parent.right;
                if (w.red) {
                    w.red = false; parent.red = true;
                    leftRotate(parent);
                    w = parent.right;
                }
                boolean wLeftBlack = (w.left == null || !w.left.red);
                boolean wRightBlack = (w.right == null || !w.right.red);
                if (wLeftBlack && wRightBlack) {
                    w.red = true;
                    x = parent; xParent = parent.parent;
                } else {
                    if (wRightBlack) {
                        w.left.red = false; w.red = true;
                        rightRotate(w);
                        w = parent.right;
                    }
                    w.red = parent.red; parent.red = false;
                    if (w.right != null) w.right.red = false;
                    leftRotate(parent);
                    x = root; xParent = null;
                }
            } else {
                Node w = parent.left;
                if (w.red) {
                    w.red = false; parent.red = true;
                    rightRotate(parent);
                    w = parent.left;
                }
                boolean wRightBlack = (w.right == null || !w.right.red);
                boolean wLeftBlack = (w.left == null || !w.left.red);
                if (wRightBlack && wLeftBlack) {
                    w.red = true;
                    x = parent; xParent = parent.parent;
                } else {
                    if (wLeftBlack) {
                        w.right.red = false; w.red = true;
                        leftRotate(w);
                        w = parent.left;
                    }
                    w.red = parent.red; parent.red = false;
                    if (w.left != null) w.left.red = false;
                    rightRotate(parent);
                    x = root; xParent = null;
                }
            }
        }
        if (x != null) x.red = false;
    }
}`,
    lineMap: {
      start: 14,
      compare: 15,
      "not-found": 18,
      "found-target": 20,
      "find-successor": 33,
      "traverse-successor": 2,
      splice: 27,
      "fixup-start": 50,
      "sibling-red": 57,
      "sibling-black-both-nephews-black": 63,
      "nephew-recolor-rotate": 67,
      "rotate-left": 73,
      "rotate-right": 96,
      "fixup-done": 101,
      done: 103,
    },
  },
  c: {
    code: `Node* treeMinimum(Node* x) {
    while (x->left != NULL) x = x->left;
    return x;
}

void transplant(Node** root, Node* u, Node* v) {
    if (u->parent == NULL) *root = v;
    else if (u == u->parent->left) u->parent->left = v;
    else u->parent->right = v;
    if (v != NULL) v->parent = u->parent;
}

Node* deleteNode(Node** root, int value) {
    Node* z = *root;
    while (z != NULL && z->value != value) {
        z = (value < z->value) ? z->left : z->right;
    }
    if (z == NULL) return *root; /* not found */

    Node* y = z;
    Color yOriginalColor = y->color;
    Node *x, *xParent;

    if (z->left == NULL) {
        x = z->right;
        xParent = z->parent;
        transplant(root, z, z->right);
    } else if (z->right == NULL) {
        x = z->left;
        xParent = z->parent;
        transplant(root, z, z->left);
    } else {
        y = treeMinimum(z->right);
        yOriginalColor = y->color;
        x = y->right;
        if (y->parent == z) {
            xParent = y;
        } else {
            xParent = y->parent;
            transplant(root, y, y->right);
            y->right = z->right;
            y->right->parent = y;
        }
        transplant(root, z, y);
        y->left = z->left;
        y->left->parent = y;
        y->color = z->color;
    }
    free(z);

    if (yOriginalColor == BLACK) {
        while (x != *root && (x == NULL || x->color == BLACK)) {
            Node* parent = (x != NULL) ? x->parent : xParent;
            if (parent->left == x) {
                Node* w = parent->right;
                if (w->color == RED) {
                    w->color = BLACK; parent->color = RED;
                    leftRotate(root, parent);
                    w = parent->right;
                }
                int wLeftBlack = (w->left == NULL || w->left->color == BLACK);
                int wRightBlack = (w->right == NULL || w->right->color == BLACK);
                if (wLeftBlack && wRightBlack) {
                    w->color = RED;
                    x = parent; xParent = parent->parent;
                } else {
                    if (wRightBlack) {
                        w->left->color = BLACK; w->color = RED;
                        rightRotate(root, w);
                        w = parent->right;
                    }
                    w->color = parent->color; parent->color = BLACK;
                    if (w->right) w->right->color = BLACK;
                    leftRotate(root, parent);
                    x = *root; xParent = NULL;
                }
            } else {
                Node* w = parent->left;
                if (w->color == RED) {
                    w->color = BLACK; parent->color = RED;
                    rightRotate(root, parent);
                    w = parent->left;
                }
                int wRightBlack = (w->right == NULL || w->right->color == BLACK);
                int wLeftBlack = (w->left == NULL || w->left->color == BLACK);
                if (wRightBlack && wLeftBlack) {
                    w->color = RED;
                    x = parent; xParent = parent->parent;
                } else {
                    if (wLeftBlack) {
                        w->right->color = BLACK; w->color = RED;
                        leftRotate(root, w);
                        w = parent->left;
                    }
                    w->color = parent->color; parent->color = BLACK;
                    if (w->left) w->left->color = BLACK;
                    rightRotate(root, parent);
                    x = *root; xParent = NULL;
                }
            }
        }
        if (x != NULL) x->color = BLACK;
    }
    return *root;
}`,
    lineMap: {
      start: 14,
      compare: 15,
      "not-found": 18,
      "found-target": 20,
      "find-successor": 33,
      "traverse-successor": 2,
      splice: 27,
      "fixup-start": 51,
      "sibling-red": 58,
      "sibling-black-both-nephews-black": 64,
      "nephew-recolor-rotate": 68,
      "rotate-left": 74,
      "rotate-right": 97,
      "fixup-done": 102,
      done: 104,
    },
  },
};
