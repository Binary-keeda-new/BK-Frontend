import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";
import {
  lengthCode,
  buildLengthTrace,
  concatCode,
  buildConcatTrace,
  accessCode,
  accessCodeAll,
  buildAccessTrace,
  substringCode,
  buildSubstringTrace,
} from "@/features/visualizer/lib/string-trace";

const FILE_NAME = { c: "strings.c", cpp: "strings.cpp", java: "Main.java", python: "strings.py" };

const lengthVariant: TopicVariant = {
  id: "length",
  label: "Length",
  fileName: FILE_NAME,
  code: lengthCode,
  pipeline: { c: buildLengthTrace("c"), cpp: buildLengthTrace("cpp"), java: buildLengthTrace("java"), python: buildLengthTrace("python") },
  problemStatement:
    "Given a string, count how many characters it contains. Walk the string one character at a time, incrementing a counter for each, until the end of the string is reached.",
};

const concatVariant: TopicVariant = {
  id: "concat",
  label: "Concatenation",
  fileName: FILE_NAME,
  code: concatCode,
  pipeline: { c: buildConcatTrace("c"), cpp: buildConcatTrace("cpp"), java: buildConcatTrace("java"), python: buildConcatTrace("python") },
  problemStatement:
    "Given two strings, join the second one onto the end of the first to produce a single combined string. Append the second string's characters one at a time onto the first, growing it until every character has been copied over.",
};

const accessVariant: TopicVariant = {
  id: "access",
  label: "Character Access",
  fileName: FILE_NAME,
  code: accessCode,
  pipeline: { c: buildAccessTrace("c"), cpp: buildAccessTrace("cpp"), java: buildAccessTrace("java"), python: buildAccessTrace("python") },
  inputs: [{ type: "number", key: "target", label: "Access index", defaultValue: 1, min: 0, max: 4 }],
  rebuild: (lang, values) => ({
    code: accessCodeAll(Number(values.target))[lang],
    pipeline: buildAccessTrace(lang, Number(values.target)),
  }),
  problemStatement:
    "Given a string and a target index, retrieve the single character stored at that position. Since a string's characters sit contiguously in memory, the character at any valid index can be read directly without scanning from the start.",
};

const substringVariant: TopicVariant = {
  id: "substring",
  label: "Substring",
  fileName: FILE_NAME,
  code: substringCode,
  pipeline: { c: buildSubstringTrace("c"), cpp: buildSubstringTrace("cpp"), java: buildSubstringTrace("java"), python: buildSubstringTrace("python") },
  problemStatement:
    "Given a string, a starting index, and a desired length, extract that contiguous run of characters as a new string. Copy characters one at a time from the start index, stopping once the requested number of characters has been collected.",
};

const quizFor = (lang: string) => [
  {
    question: "Why is s.length() (or len(s)) an O(1) operation in most languages, while C's strlen(s) is O(n)?",
    options: [
      "C strings store no length field, strlen has to scan forward until it hits the null terminator '\\0', while std::string/String/str track their length as a stored field",
      "C is simply a slower language",
      "strlen() is O(1) too, this is a myth",
      "It depends on the CPU, not the language",
    ],
    answerIndex: 0,
    explanation: "A C string is just a char array ending in '\\0' with no stored length, so strlen() must walk the whole string to find the end. Higher-level string types store their length alongside the characters.",
  },
  {
    question: "Why does Java require s.toCharArray() (or C++ allow direct s[i] = ...) to modify characters in place, while Python also can't do s[i] = 'x' directly?",
    options: [
      "Java's String and Python's str are immutable, any \"modification\" actually creates a new string, so in-place algorithms need a mutable buffer (char[] in Java, a list of characters in Python) instead",
      "It's an arbitrary design limitation with no real reason",
      "Only C++ supports strings at all",
      "Python strings are mutable, this is incorrect",
    ],
    answerIndex: 0,
    explanation: "Immutable strings (Java's String, Python's str) can't be edited character-by-character, algorithms that need in-place mutation (like reversing) first convert to a mutable sequence of characters.",
  },
  {
    question: "Why must a C char array meant to hold text have a null terminator ('\\0')?",
    options: [
      "C has no separate length field for strings, so every string-handling function (printf, strcat, strlen, ...) relies on '\\0' to know where the string ends",
      "It's optional and only a style convention",
      "It makes the string print faster",
      "Only arrays of size 1 need it",
    ],
    answerIndex: 0,
    explanation: "Without a null terminator, functions like printf(\"%s\", ...) would keep reading memory past the intended string until they happened to find a zero byte, undefined behavior.",
  },
  {
    question: `s = "hello". What does the loop-based length-counting code print?`,
    options: ["5", "4", "6", "hello"],
    answerIndex: 0,
    explanation: "The loop increments len once per character of \"hello\", h, e, l, l, o, five increments in total.",
  },
  {
    question: 'result = "Hello ", s2 = "World". After the append loop runs, what does result contain?',
    options: ['"Hello World"', '"HelloWorld"', '"World Hello"', '"Hello "'],
    answerIndex: 0,
    explanation: '"Hello " already ends with a space, so appending "World" one character at a time produces "Hello World".',
  },
];

const matchFor = () => [
  { id: "length", term: "Length", definition: "The number of characters in a string" },
  { id: "concat", term: "Concatenation", definition: "Joining two strings end to end into one" },
  { id: "access", term: "Character access", definition: "Reading the character at a specific index, O(1) for random-access string types" },
  { id: "substring", term: "Substring", definition: "Extracting a contiguous run of characters from a string" },
  { id: "nullterm", term: "Null terminator ('\\0')", definition: "The sentinel character marking the end of a C string" },
  { id: "immutable", term: "Immutable string", definition: "A string type (Java's String, Python's str) that can't be changed in place, every \"edit\" makes a new string" },
];

export const stringsAllOperationsContent: TopicContent = {
  fileName: FILE_NAME,
  code: lengthCode,
  pipeline: { c: buildLengthTrace("c"), cpp: buildLengthTrace("cpp"), java: buildLengthTrace("java"), python: buildLengthTrace("python") },
  variants: [lengthVariant, concatVariant, accessVariant, substringVariant],

  quiz: {
    c: quizFor("c"),
    cpp: quizFor("cpp"),
    java: quizFor("java"),
    python: quizFor("python"),
  },

  match: {
    c: matchFor(),
    cpp: matchFor(),
    java: matchFor(),
    python: matchFor(),
  },

  complexity: {
    time: "O(1)–O(n)",
    space: "O(n)",
    explanation:
      "Character access is O(1) in every language shown here, since strings store their characters contiguously. Length is O(1) for types that cache it (C++ string, Java String, Python str) but O(n) for C's strlen, which has to scan for the null terminator. Concatenation and substring extraction are O(n), or O(k) for a substring of length k, because a new string of that size has to be built character by character.",
    proof:
      "Access: s[i] (or s.charAt(i)) resolves to a direct memory offset from the string's start, independent of the string's length, O(1).\n\n" +
      "Length: languages that store a length field alongside the characters return it directly, O(1). C's strlen(s) must scan from index 0 until it finds '\\0', which takes n steps for a string of length n, O(n).\n\n" +
      "Concatenation: building a new string of length n + m requires copying all n + m characters into a fresh buffer, O(n + m).\n\n" +
      "Substring of length k: copying k characters into a new string takes O(k) time and space.\n\n" +
      "Space: the input strings themselves occupy O(n) space; every operation here uses only O(1) extra working variables, except concatenation and substring, which allocate a new string whose size is proportional to its own length.",
  },

  referenceTable: {
    c: {
      title: "Built-in Shortcuts (C)",
      columns: ["Operation", "Built-in Function", "Time Complexity"],
      rows: [
        ["Length", "strlen(s)", "O(n), scans for '\\0', since C strings don't store a length"],
        ["Concatenation", "strcat(dest, src)", "O(n + m), appends every character of src onto dest"],
        ["Character Access", "s[i]", "O(1), direct offset from the array's base address"],
        ["Substring", "strncpy(dest, s + start, len)", "O(len), copies len characters into dest"],
      ],
    },
    cpp: {
      title: "Built-in Shortcuts (C++)",
      columns: ["Operation", "Built-in Function", "Time Complexity"],
      rows: [
        ["Length", "s.length() or s.size()", "O(1), std::string caches its length"],
        ["Concatenation", "s1 + s2", "O(n + m), builds a new string from both operands"],
        ["Character Access", "s[i] or s.at(i)", "O(1), direct offset from the string's buffer"],
        ["Substring", "s.substr(start, len)", "O(len), copies len characters into a new string"],
      ],
    },
    java: {
      title: "Built-in Shortcuts (Java)",
      columns: ["Operation", "Built-in Function", "Time Complexity"],
      rows: [
        ["Length", "s.length()", "O(1), String caches its length"],
        ["Concatenation", "s1 + s2 or s1.concat(s2)", "O(n + m), builds a new String from both operands"],
        ["Character Access", "s.charAt(i)", "O(1), direct offset into the String's backing array"],
        ["Substring", "s.substring(start, end)", "O(len), copies the requested characters into a new String"],
      ],
    },
    python: {
      title: "Built-in Shortcuts (Python)",
      columns: ["Operation", "Built-in Function", "Time Complexity"],
      rows: [
        ["Length", "len(s)", "O(1), str objects cache their length"],
        ["Concatenation", "s1 + s2", "O(n + m), builds a new str from both operands"],
        ["Character Access", "s[i]", "O(1), direct offset into the str's buffer"],
        ["Substring", "s[start:end]", "O(len), slicing copies the requested characters into a new str"],
      ],
    },
  },

  arrayLabel: "String",
};
