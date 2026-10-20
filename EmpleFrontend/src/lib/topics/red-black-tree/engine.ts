import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { RBColor, RBNode, RedBlackTreeState, InsertInput, SearchInput, DeleteInput } from "./types";

// ---------------------------------------------------------------------------
// NIL handling for RB-DELETE-FIXUP
// ---------------------------------------------------------------------------
// CLRS's pseudocode leans on a real sentinel NIL node whose `.parent` field
// is mutable, so `x.parent` is always readable even when `x` is NIL. This
// engine models NIL as a plain `null` (no sentinel object), so instead of
// introducing a shared mutable sentinel (option a in the spec), we thread
// the fixup's current node as a `{ id, parent }` pair: `xId` is the real
// node id (or null when x is conceptually NIL) and `xParentId` is always
// the correct parent id to use when `xId` is null. Whenever `xId` is a real
// node we read its parent straight from the node; the tracked `xParentId`
// is only load-bearing while `xId === null`. This is the engine's chosen
// option (b) — no mutable shared sentinel needed, and it composes cleanly
// with the immutable-clone-per-step snapshot pattern used everywhere else.

function step(
  nodesById: Record<number, RBNode>,
  rootId: number | null,
  tag: string,
  explanation: string,
  highlightIds: number[] = [],
  highlightKind: RedBlackTreeState["highlightKind"] = "none",
  isFinal = false,
  explanationDetail?: string
): ExecutionStep<RedBlackTreeState> {
  const cloned: Record<number, RBNode> = {};
  for (const id in nodesById) cloned[id] = { ...nodesById[id] };
  return {
    state: { nodesById: cloned, rootId, highlightIds, highlightKind, explanationDetail },
    tag,
    explanation,
    isFinal,
  };
}

function colorOf(nodesById: Record<number, RBNode>, id: number | null): RBColor {
  return id === null ? "black" : nodesById[id].color;
}

/** CLRS LEFT-ROTATE, adapted to a plain id-indexed map. Mutates `nodesById`
 * in place (cloning every node object it touches) and returns the possibly
 * updated root id. */
function leftRotate(nodesById: Record<number, RBNode>, rootId: number | null, xId: number): number | null {
  const x = { ...nodesById[xId] };
  const yId = x.right as number;
  const y = { ...nodesById[yId] };

  x.right = y.left;
  if (y.left !== null) {
    nodesById[y.left] = { ...nodesById[y.left], parent: xId };
  }

  y.parent = x.parent;
  let newRootId = rootId;
  if (x.parent === null) {
    newRootId = yId;
  } else {
    const parent = { ...nodesById[x.parent] };
    if (parent.left === xId) parent.left = yId;
    else parent.right = yId;
    nodesById[x.parent] = parent;
  }

  y.left = xId;
  x.parent = yId;

  nodesById[xId] = x;
  nodesById[yId] = y;
  return newRootId;
}

/** CLRS RIGHT-ROTATE — mirror image of leftRotate. */
function rightRotate(nodesById: Record<number, RBNode>, rootId: number | null, xId: number): number | null {
  const x = { ...nodesById[xId] };
  const yId = x.left as number;
  const y = { ...nodesById[yId] };

  x.left = y.right;
  if (y.right !== null) {
    nodesById[y.right] = { ...nodesById[y.right], parent: xId };
  }

  y.parent = x.parent;
  let newRootId = rootId;
  if (x.parent === null) {
    newRootId = yId;
  } else {
    const parent = { ...nodesById[x.parent] };
    if (parent.left === xId) parent.left = yId;
    else parent.right = yId;
    nodesById[x.parent] = parent;
  }

  y.right = xId;
  x.parent = yId;

  nodesById[xId] = x;
  nodesById[yId] = y;
  return newRootId;
}

/** CLRS RB-TRANSPLANT. Unconditionally conceptually sets v's parent to u's
 * old parent (matching CLRS's unguarded `v.p = u.p`); when v is a real node
 * this mutates its map entry, when v is null the caller must separately
 * track the conceptual parent (see the NIL-handling note above). */
function transplant(
  nodesById: Record<number, RBNode>,
  rootId: number | null,
  uId: number,
  vId: number | null
): number | null {
  const uParentId = nodesById[uId].parent;
  let newRootId = rootId;
  if (uParentId === null) {
    newRootId = vId;
  } else {
    const uParent = { ...nodesById[uParentId] };
    if (uParent.left === uId) uParent.left = vId;
    else uParent.right = vId;
    nodesById[uParentId] = uParent;
  }
  if (vId !== null) {
    nodesById[vId] = { ...nodesById[vId], parent: uParentId };
  }
  return newRootId;
}

// ---------------------------------------------------------------------------
// Insert
// ---------------------------------------------------------------------------

export function runInsert(input: InsertInput): ExecutionTrace<RedBlackTreeState> {
  const nodesById: Record<number, RBNode> = {};
  for (const id in input.nodesById) nodesById[id] = { ...input.nodesById[id] };
  let rootId = input.rootId;
  const { value, newId } = input;
  const steps: ExecutionStep<RedBlackTreeState>[] = [];

  const push = (
    tag: string,
    explanation: string,
    highlightIds: number[] = [],
    highlightKind: RedBlackTreeState["highlightKind"] = "none",
    isFinal = false,
    explanationDetail?: string
  ) => steps.push(step(nodesById, rootId, tag, explanation, highlightIds, highlightKind, isFinal, explanationDetail));

  if (rootId === null) {
    nodesById[newId] = { id: newId, value, color: "black", parent: null, left: null, right: null };
    rootId = newId;
    push("insert-root", `Tree is empty — ${value} becomes the root and is colored black.`, [newId], "new", true);
    return { operationLabel: "Insert", steps };
  }

  push("start", `Inserting ${value}. Start comparing at the root.`, [rootId], "active");

  let currentId: number = rootId;
  let attached = false;
  while (!attached) {
    const current = nodesById[currentId];
    push("compare", `Comparing ${value} with node ${current.value}.`, [currentId], "compare");

    if (value === current.value) {
      push(
        "duplicate",
        `${value} already exists — Red-Black Tree insert is a no-op for duplicate keys (same policy as BST).`,
        [currentId],
        "new",
        true
      );
      return { operationLabel: "Insert", steps };
    }

    if (value < current.value) {
      if (current.left === null) {
        nodesById[newId] = { id: newId, value, color: "red", parent: currentId, left: null, right: null };
        nodesById[currentId] = { ...current, left: newId };
        push("attach-left", `${value} < ${current.value} — attach as a new red left child.`, [currentId, newId], "new");
        attached = true;
      } else {
        push("go-left", `${value} < ${current.value} — move to the left child.`, [current.left], "active");
        currentId = current.left;
      }
    } else {
      if (current.right === null) {
        nodesById[newId] = { id: newId, value, color: "red", parent: currentId, left: null, right: null };
        nodesById[currentId] = { ...current, right: newId };
        push("attach-right", `${value} > ${current.value} — attach as a new red right child.`, [currentId, newId], "new");
        attached = true;
      } else {
        push("go-right", `${value} > ${current.value} — move to the right child.`, [current.right], "active");
        currentId = current.right;
      }
    }
  }

  // ---- RB-INSERT-FIXUP ----
  let zId: number = newId;
  const parentIsRed = (id: number) => {
    const p = nodesById[id].parent;
    return p !== null && nodesById[p].color === "red";
  };

  while (parentIsRed(zId)) {
    const z = nodesById[zId];
    const zParentId = z.parent as number;
    const zParent = nodesById[zParentId];
    const zGrandId = zParent.parent as number; // zParent is red => zParent isn't the root => has a parent
    const zGrand = nodesById[zGrandId];

    push("violation", `Red-red violation: node ${z.value} and its parent ${zParent.value} are both red.`, [zId, zParentId], "violation");

    if (zGrand.left === zParentId) {
      const uncleId = zGrand.right;
      const uncleIsRed = uncleId !== null && nodesById[uncleId].color === "red";

      if (uncleIsRed) {
        nodesById[zParentId] = { ...zParent, color: "black" };
        nodesById[uncleId as number] = { ...nodesById[uncleId as number], color: "black" };
        nodesById[zGrandId] = { ...zGrand, color: "red" };
        push(
          "recolor",
          `Uncle ${nodesById[uncleId as number].value} is red — recolor parent and uncle black, grandparent ${zGrand.value} red, then continue the fixup from the grandparent.`,
          [zParentId, uncleId as number, zGrandId],
          "recolor"
        );
        zId = zGrandId;
      } else {
        if (zParent.right === zId) {
          const pivot = zParentId;
          zId = pivot;
          push("rotate-left", `Zig-zag shape — left-rotate at ${nodesById[pivot].value} first.`, [pivot], "rotate");
          rootId = leftRotate(nodesById, rootId, pivot);
        }
        const zNow = nodesById[zId];
        const pId = zNow.parent as number;
        const p = nodesById[pId];
        const gId = p.parent as number;
        const g = nodesById[gId];
        nodesById[pId] = { ...p, color: "black" };
        nodesById[gId] = { ...g, color: "red" };
        push(
          "rotate-right",
          `Recolor parent ${p.value} black and grandparent ${g.value} red, then right-rotate at ${g.value}.`,
          [pId, gId],
          "rotate"
        );
        rootId = rightRotate(nodesById, rootId, gId);
      }
    } else {
      // mirror image: zParent is zGrand.right
      const uncleId = zGrand.left;
      const uncleIsRed = uncleId !== null && nodesById[uncleId].color === "red";

      if (uncleIsRed) {
        nodesById[zParentId] = { ...zParent, color: "black" };
        nodesById[uncleId as number] = { ...nodesById[uncleId as number], color: "black" };
        nodesById[zGrandId] = { ...zGrand, color: "red" };
        push(
          "recolor",
          `Uncle ${nodesById[uncleId as number].value} is red — recolor parent and uncle black, grandparent ${zGrand.value} red, then continue the fixup from the grandparent.`,
          [zParentId, uncleId as number, zGrandId],
          "recolor"
        );
        zId = zGrandId;
      } else {
        if (zParent.left === zId) {
          const pivot = zParentId;
          zId = pivot;
          push("rotate-right", `Zig-zag shape — right-rotate at ${nodesById[pivot].value} first.`, [pivot], "rotate");
          rootId = rightRotate(nodesById, rootId, pivot);
        }
        const zNow = nodesById[zId];
        const pId = zNow.parent as number;
        const p = nodesById[pId];
        const gId = p.parent as number;
        const g = nodesById[gId];
        nodesById[pId] = { ...p, color: "black" };
        nodesById[gId] = { ...g, color: "red" };
        push(
          "rotate-left",
          `Recolor parent ${p.value} black and grandparent ${g.value} red, then left-rotate at ${g.value}.`,
          [pId, gId],
          "rotate"
        );
        rootId = leftRotate(nodesById, rootId, gId);
      }
    }
  }

  push("fixup-done", `Fixup loop ends — the current node's parent is black, or the root was reached.`, zId !== null ? [zId] : [], "none");

  if (rootId !== null && nodesById[rootId].color !== "black") {
    nodesById[rootId] = { ...nodesById[rootId], color: "black" };
  }
  push(
    "root-black",
    `The root is always forced black at the end of insertion.`,
    rootId !== null ? [rootId] : [],
    "none",
    false,
    "Property maintained: the root is black."
  );
  push("done", `Insert of ${value} complete — all red-black properties are restored.`, rootId !== null ? [rootId] : [], "none", true);

  return { operationLabel: "Insert", steps };
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export function runSearch(input: SearchInput): ExecutionTrace<RedBlackTreeState> {
  const { nodesById, rootId, target } = input;
  const steps: ExecutionStep<RedBlackTreeState>[] = [];
  const push = (
    tag: string,
    explanation: string,
    highlightIds: number[] = [],
    highlightKind: RedBlackTreeState["highlightKind"] = "none",
    isFinal = false
  ) => steps.push(step(nodesById, rootId, tag, explanation, highlightIds, highlightKind, isFinal));

  if (rootId === null) {
    push("not-found", "The tree is empty.", [], "none", true);
    return { operationLabel: "Search", steps };
  }

  push("start", `Searching for ${target}, starting at the root.`, [rootId], "active");

  let currentId: number | null = rootId;
  while (currentId !== null) {
    const current: RBNode = nodesById[currentId];
    push("compare", `Comparing ${target} with node ${current.value}.`, [currentId], "compare");

    if (target === current.value) {
      push("found", `Found ${target}! (color: ${current.color})`, [currentId], "new", true);
      return { operationLabel: "Search", steps };
    }
    if (target < current.value) {
      push("go-left", `${target} < ${current.value} — move to the left child.`, current.left !== null ? [current.left] : [], "active");
      currentId = current.left;
    } else {
      push("go-right", `${target} > ${current.value} — move to the right child.`, current.right !== null ? [current.right] : [], "active");
      currentId = current.right;
    }
  }

  push("not-found", `${target} is not in the tree.`, [], "none", true);
  return { operationLabel: "Search", steps };
}

// ---------------------------------------------------------------------------
// Delete
// ---------------------------------------------------------------------------

export function runDelete(input: DeleteInput): ExecutionTrace<RedBlackTreeState> {
  const nodesById: Record<number, RBNode> = {};
  for (const id in input.nodesById) nodesById[id] = { ...input.nodesById[id] };
  let rootId = input.rootId;
  const { value } = input;
  const steps: ExecutionStep<RedBlackTreeState>[] = [];

  const push = (
    tag: string,
    explanation: string,
    highlightIds: number[] = [],
    highlightKind: RedBlackTreeState["highlightKind"] = "none",
    isFinal = false,
    explanationDetail?: string
  ) => steps.push(step(nodesById, rootId, tag, explanation, highlightIds, highlightKind, isFinal, explanationDetail));

  if (rootId === null) {
    push("not-found", "The tree is empty. Nothing to delete.", [], "none", true);
    return { operationLabel: "Delete", steps };
  }

  push("start", `Searching for ${value} to delete.`, [rootId], "active");

  let zId: number | null = rootId;
  while (zId !== null && nodesById[zId].value !== value) {
    push("compare", `Comparing ${value} with node ${nodesById[zId].value}.`, [zId], "compare");
    zId = value < nodesById[zId].value ? nodesById[zId].left : nodesById[zId].right;
  }

  if (zId === null) {
    push("not-found", `${value} is not in the tree. Nothing to delete.`, [], "none", true);
    return { operationLabel: "Delete", steps };
  }

  push("found-target", `Found ${value} (color: ${nodesById[zId].color}) — determine the delete case.`, [zId], "active");

  const z = nodesById[zId];
  let yOriginalColor: RBColor;
  let xId: number | null;
  let xParentId: number | null;

  if (z.left === null) {
    xId = z.right;
    xParentId = z.parent;
    yOriginalColor = z.color;
    rootId = transplant(nodesById, rootId, zId, z.right);
    push(
      "splice",
      `${value} has no left child — splice it out, replacing it with its right child${xId !== null ? ` (${nodesById[xId].value})` : " (none)"}.`,
      xId !== null ? [xId] : [],
      "removed"
    );
  } else if (z.right === null) {
    xId = z.left;
    xParentId = z.parent;
    yOriginalColor = z.color;
    rootId = transplant(nodesById, rootId, zId, z.left);
    push("splice", `${value} has no right child — splice it out, replacing it with its left child (${nodesById[xId as number].value}).`, xId !== null ? [xId] : [], "removed");
  } else {
    // Two children: find the inorder successor (minimum of the right subtree).
    push("find-successor", `${value} has two children — find its inorder successor (smallest value in its right subtree).`, [z.right], "active");

    let yId = z.right;
    while (nodesById[yId].left !== null) {
      push("traverse-successor", `Moving left to find the smallest value: now at ${nodesById[yId].value}.`, [yId], "active");
      yId = nodesById[yId].left as number;
    }

    const y = nodesById[yId];
    yOriginalColor = y.color;
    xId = y.right;

    if (y.parent === zId) {
      xParentId = yId;
    } else {
      xParentId = y.parent;
      rootId = transplant(nodesById, rootId, yId, y.right);
      nodesById[yId] = { ...nodesById[yId], right: z.right };
      nodesById[z.right as number] = { ...nodesById[z.right as number], parent: yId };
    }

    rootId = transplant(nodesById, rootId, zId, yId);
    nodesById[yId] = { ...nodesById[yId], left: z.left };
    nodesById[z.left as number] = { ...nodesById[z.left as number], parent: yId };
    nodesById[yId] = { ...nodesById[yId], color: z.color };

    push(
      "splice",
      `Successor ${y.value} moves into ${value}'s place and inherits ${value}'s color and children.`,
      [yId],
      "removed"
    );
  }

  delete nodesById[zId];

  if (yOriginalColor === "black") {
    push(
      "fixup-start",
      `The node physically removed from the tree was black — this may break the black-height property. Running delete-fixup.`,
      xId !== null ? [xId] : [],
      "violation",
      false,
      "Property possibly violated: equal black-height on every root-to-leaf path."
    );

    while (xId !== rootId && colorOf(nodesById, xId) === "black") {
      const parentId = xId !== null ? (nodesById[xId].parent as number) : (xParentId as number);
      const parent = nodesById[parentId];

      if (parent.left === xId) {
        // --------- x is a left child; sibling w is parent.right ---------
        let wId = parent.right as number;
        let w = nodesById[wId];

        if (w.color === "red") {
          nodesById[wId] = { ...w, color: "black" };
          nodesById[parentId] = { ...parent, color: "red" };
          push("sibling-red", `Sibling ${w.value} is red — recolor it black, recolor parent ${parent.value} red, and left-rotate at the parent.`, [wId, parentId], "rotate");
          rootId = leftRotate(nodesById, rootId, parentId);
          wId = nodesById[parentId].right as number;
          w = nodesById[wId];
        }

        const wLeftBlack = w.left === null || nodesById[w.left].color === "black";
        const wRightBlack = w.right === null || nodesById[w.right].color === "black";

        if (wLeftBlack && wRightBlack) {
          nodesById[wId] = { ...w, color: "red" };
          push(
            "sibling-black-both-nephews-black",
            `Sibling ${w.value} is black with two black children — recolor it red and move the deficiency up to the parent.`,
            [wId],
            "recolor"
          );
          xId = parentId;
          xParentId = nodesById[parentId].parent;
        } else {
          if (wRightBlack) {
            const wLeftId = w.left as number;
            nodesById[wLeftId] = { ...nodesById[wLeftId], color: "black" };
            nodesById[wId] = { ...w, color: "red" };
            push(
              "nephew-recolor-rotate",
              `Sibling's near child ${nodesById[wLeftId].value} is red (far child is black) — recolor and right-rotate at the sibling before the final rotation.`,
              [wLeftId, wId],
              "rotate"
            );
            rootId = rightRotate(nodesById, rootId, wId);
            wId = nodesById[parentId].right as number;
            w = nodesById[wId];
          }
          const parentNow = nodesById[parentId];
          nodesById[wId] = { ...nodesById[wId], color: parentNow.color };
          nodesById[parentId] = { ...parentNow, color: "black" };
          if (w.right !== null) nodesById[w.right] = { ...nodesById[w.right], color: "black" };
          push(
            "rotate-left",
            `Recolor sibling ${nodesById[wId].value} to match the parent's old color, blacken the parent and the sibling's far child, then left-rotate at the parent — fixup complete.`,
            [wId, parentId],
            "rotate"
          );
          rootId = leftRotate(nodesById, rootId, parentId);
          xId = rootId;
          xParentId = null;
        }
      } else {
        // --------- mirror image: x is a right child; sibling w is parent.left ---------
        let wId = parent.left as number;
        let w = nodesById[wId];

        if (w.color === "red") {
          nodesById[wId] = { ...w, color: "black" };
          nodesById[parentId] = { ...parent, color: "red" };
          push("sibling-red", `Sibling ${w.value} is red — recolor it black, recolor parent ${parent.value} red, and right-rotate at the parent.`, [wId, parentId], "rotate");
          rootId = rightRotate(nodesById, rootId, parentId);
          wId = nodesById[parentId].left as number;
          w = nodesById[wId];
        }

        const wRightBlack = w.right === null || nodesById[w.right].color === "black";
        const wLeftBlack = w.left === null || nodesById[w.left].color === "black";

        if (wRightBlack && wLeftBlack) {
          nodesById[wId] = { ...w, color: "red" };
          push(
            "sibling-black-both-nephews-black",
            `Sibling ${w.value} is black with two black children — recolor it red and move the deficiency up to the parent.`,
            [wId],
            "recolor"
          );
          xId = parentId;
          xParentId = nodesById[parentId].parent;
        } else {
          if (wLeftBlack) {
            const wRightId = w.right as number;
            nodesById[wRightId] = { ...nodesById[wRightId], color: "black" };
            nodesById[wId] = { ...w, color: "red" };
            push(
              "nephew-recolor-rotate",
              `Sibling's near child ${nodesById[wRightId].value} is red (far child is black) — recolor and left-rotate at the sibling before the final rotation.`,
              [wRightId, wId],
              "rotate"
            );
            rootId = leftRotate(nodesById, rootId, wId);
            wId = nodesById[parentId].left as number;
            w = nodesById[wId];
          }
          const parentNow = nodesById[parentId];
          nodesById[wId] = { ...nodesById[wId], color: parentNow.color };
          nodesById[parentId] = { ...parentNow, color: "black" };
          if (w.left !== null) nodesById[w.left] = { ...nodesById[w.left], color: "black" };
          push(
            "rotate-right",
            `Recolor sibling ${nodesById[wId].value} to match the parent's old color, blacken the parent and the sibling's far child, then right-rotate at the parent — fixup complete.`,
            [wId, parentId],
            "rotate"
          );
          rootId = rightRotate(nodesById, rootId, parentId);
          xId = rootId;
          xParentId = null;
        }
      }
    }

    if (xId !== null) {
      nodesById[xId] = { ...nodesById[xId], color: "black" };
    }
    push(
      "fixup-done",
      `Delete-fixup complete — the current node is forced black. Black-height property restored.`,
      xId !== null ? [xId] : [],
      "none"
    );
  }

  push("done", `Delete of ${value} complete.`, rootId !== null ? [rootId] : [], "none", true);
  return { operationLabel: "Delete", steps };
}
