import type { LearnInfo } from "@/lib/engine/types";

export const arrayLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a dynamic array that starts at a fixed capacity, implement Insert(index, value), Delete(index), and Update(index, value) so the array stays contiguous after every operation. Insert and Delete must shift the affected elements by one slot to open or close the gap, and the array must transparently reallocate to double its capacity whenever an insertion would exceed the current one. This visualizer steps through each shift and each reallocation individually.",
    constraints: [
      "0 <= array.length <= 20",
      "-1000 <= arr[i], value <= 1000",
      "0 <= index <= array.length for Insert",
      "0 <= index < array.length for Delete and Update",
      "Capacity starts at 8 and doubles automatically the moment a full array needs one more slot.",
    ],
    example: {
      input: "array = [12, 45, 3, 27, 8], capacity = 8; Insert(index = 2, value = 99)",
      output: "[12, 45, 99, 3, 27, 8]",
      explanation:
        "Elements at indices 2, 3, and 4 (3, 27, 8) each shift one slot right, then 99 is placed at index 2; the new length (6) still fits within capacity 8, so no reallocation happens.",
    },
  },
  whatIsIt:
    "An array stores elements in contiguous memory so any index can be read or written in constant time. This visualizer models a dynamic array (like C++ vector, Python list, or Java ArrayList): a fixed-capacity block that reallocates and doubles when it fills up.",
  whyUseful:
    "Arrays give O(1) random access and are the building block for strings, matrices, hash tables, and most other data structures.",
  howItWorks: [
    "Elements live in a contiguous block of memory of size `capacity`, with `size` tracking how many slots are actually used.",
    "Reading or writing arr[i] is O(1) because the address is computed directly from the index.",
    "Inserting or deleting in the middle requires shifting every element after that position by one slot.",
    "When size would exceed capacity, a new, larger block (here, double the size) is allocated and every element is copied over.",
  ],
  limitations: [
    "Insertion or deletion at the beginning or middle is O(n) due to shifting.",
    "Growth is amortized O(1) per append, but any single growing append costs O(n) to copy.",
  ],
  diagram:
    '<svg viewBox="0 0 640 210" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-array" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Before: Insert(index=2, value=99)</text><g font-family="system-ui, sans-serif"><rect x="10" y="28" width="58" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="39" y="53" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">12</text><rect x="78" y="28" width="58" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="107" y="53" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">45</text><rect x="146" y="28" width="58" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="175" y="53" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">3</text><rect x="214" y="28" width="58" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="243" y="53" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">27</text><rect x="282" y="28" width="58" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="311" y="53" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">8</text></g><text x="175" y="82" font-size="11" fill="var(--text-muted)" text-anchor="middle">idx 2</text><path d="M 175 95 L 243 95" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-array)"/><path d="M 243 105 L 311 105" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-array)"/><path d="M 311 115 L 379 115" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-array)"/><text x="340" y="130" font-size="12" fill="var(--text-secondary)">shift right to open a gap</text><text x="10" y="155" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">After: 99 placed at index 2</text><g font-family="system-ui, sans-serif"><rect x="10" y="165" width="50" height="38" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="35" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">12</text><rect x="64" y="165" width="50" height="38" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="89" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">45</text><rect x="118" y="165" width="50" height="38" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="143" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">99</text><rect x="172" y="165" width="50" height="38" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="197" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">3</text><rect x="226" y="165" width="50" height="38" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="251" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">27</text><rect x="280" y="165" width="50" height="38" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="305" y="189" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">8</text></g></svg>',
};
