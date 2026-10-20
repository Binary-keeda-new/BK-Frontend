import type { LearnInfo } from "@/lib/engine/types";

export const stringLearnInfo: LearnInfo = {
  whatIsIt:
    "A string is a sequence of characters. This visualizer treats it as a character array, which is exactly how C represents strings and how most languages implement them internally.",
  whyUseful:
    "Strings represent text everywhere — names, messages, file contents — and many classic algorithms (searching, parsing, hashing) operate directly on character arrays.",
  howItWorks: [
    "Reading or writing a specific character by index is O(1), just like an array.",
    "Inserting or deleting a character in the middle requires shifting every character after it, exactly like a dynamic array.",
    "C strings are null-terminated ('\\0' marks the end); C++ std::string, Java String, and Python str manage their own length internally.",
  ],
  limitations: [
    "In Java and Python, strings are immutable — 'mutating' one actually builds a new string.",
    "Insertion and deletion are O(n) due to shifting, same as an array.",
  ],
};
