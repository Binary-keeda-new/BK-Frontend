import type { LearnInfo } from "@/lib/engine/types";

export const stringLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Treat a string as a fixed character array and implement Access(index), Insert(index, char), Update(index, char), and Delete(index). Access must return the character at a position in O(1); Insert and Delete must shift every character after the target position by one slot to keep the characters contiguous, exactly the way a C string or a dynamic array of characters is implemented under the hood.",
    constraints: [
      "1 <= string.length <= 20",
      "Characters are single printable ASCII characters.",
      "0 <= index <= string.length for Insert",
      "0 <= index < string.length for Access, Update, and Delete",
      "Each call edits exactly one character — there is no bulk/substring operation.",
    ],
    example: {
      input: "chars = ['H','E','L','L','O']; Insert(index = 2, char = 'X')",
      output: "\"HEXLLO\"",
      explanation:
        "Characters from index 2 onward ('L','L','O') each shift one slot to the right, then 'X' is written at index 2, growing the string from length 5 to 6.",
    },
  },
  whatIsIt:
    "A string is a sequence of characters. This visualizer treats it as a character array, which is exactly how C represents strings and how most languages implement them internally.",
  whyUseful:
    "Strings represent text everywhere — names, messages, file contents — and many classic algorithms (searching, parsing, hashing) operate directly on character arrays.",
  howItWorks: [
    "Reading or writing a specific character by index is O(1), just like an array.",
    "Inserting a character makes room by copying the last character forward one slot, then shifting everything from the end back down to the insertion point before writing the new character.",
    "Deleting a character shifts every character after it one slot to the left, then shrinks the length by one.",
    "C strings are null-terminated ('\\0' marks the end); C++ std::string, Java String, and Python str manage their own length internally instead of relying on a terminator.",
  ],
  limitations: [
    "In Java and Python, strings are immutable — 'mutating' one actually builds a new string.",
    "Insertion and deletion are O(n) due to shifting, same as an array.",
  ],
  diagram:
    '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px"><defs><marker id="arrow-string" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Before: Insert(index=2, char="X") on "HELLO"</text><g font-family="system-ui, sans-serif">\n<rect x="10" y="28" width="46" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="33" y="53" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">H</text><rect x="66" y="28" width="46" height="40" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="89" y="53" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">E</text><rect x="122" y="28" width="46" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="145" y="53" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">L</text><rect x="178" y="28" width="46" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="201" y="53" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">L</text><rect x="234" y="28" width="46" height="40" rx="6" ry="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="257" y="53" font-size="14" fill="var(--text-primary)" font-weight="600" text-anchor="middle">O</text></g><text x="145" y="82" font-size="11" fill="var(--text-muted)" text-anchor="middle">idx 2</text><path d="M 145 95 L 201 95" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-string)"/><path d="M 201 105 L 257 105" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-string)"/><path d="M 257 115 L 313 115" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-string)"/><text x="300" y="132" font-size="12" fill="var(--text-secondary)">shift right to open a gap</text><text x="10" y="155" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">After: "HEXLLO"</text><g font-family="system-ui, sans-serif"><rect x="10" y="165" width="42" height="34" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="31" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">H</text><rect x="60" y="165" width="42" height="34" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="81" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">E</text><rect x="110" y="165" width="42" height="34" rx="6" ry="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="131" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">X</text><rect x="160" y="165" width="42" height="34" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="181" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">L</text><rect x="210" y="165" width="42" height="34" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="231" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">L</text><rect x="260" y="165" width="42" height="34" rx="6" ry="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="281" y="188" font-size="13" fill="var(--text-primary)" font-weight="600" text-anchor="middle">O</text></g></svg>',
};
