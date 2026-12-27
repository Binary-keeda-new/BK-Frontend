import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const dataTypesContent: TopicContent = {
  fileName: {
    c: "datatypes.c",
    cpp: "datatypes.cpp",
    java: "Main.java",
    python: "datatypes.py",
  },

  code: {
    c: `#include <stdio.h>
#include <stdbool.h>

int main() {
    int age = 21;
    float price = 9.99f;
    char grade = 'A';
    bool passed = true;
    printf("%d\\n", age);
    printf("%.2f\\n", price);
    printf("%c\\n", grade);
    printf("%d\\n", passed);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int age = 21;
    double price = 9.99;
    char grade = 'A';
    bool passed = true;
    cout << age << endl;
    cout << price << endl;
    cout << grade << endl;
    cout << boolalpha << passed << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int age = 21;
        double price = 9.99;
        char grade = 'A';
        boolean passed = true;
        System.out.println(age);
        System.out.println(price);
        System.out.println(grade);
        System.out.println(passed);
    }
}`,
    python: `age = 21
price = 9.99
grade = 'A'
passed = True
print(age)
print(price)
print(grade)
print(passed)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail:
          "datatypes.c is written using <stdio.h> for input/output, plus <stdbool.h> for the bool type.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Declare Variables",
        detail:
          "Four typed variables are declared: int age (4 bytes), float price (4 bytes), char grade (1 byte), and bool passed (needs <stdbool.h> before C99). Each type has a fixed size the compiler reserves ahead of time.",
        line: 5,
      },
      {
        stageLabel: "Print int",
        detail: '%d tells printf to format age as a signed decimal integer.',
        line: 9,
        output: "21",
      },
      {
        stageLabel: "Print float",
        detail: "%.2f formats price as a floating-point number rounded to 2 decimal places.",
        line: 10,
        output: "21\n9.99",
      },
      {
        stageLabel: "Print char",
        detail: "%c prints grade as a single character, internally it's just a 1-byte integer (its ASCII code).",
        line: 11,
        output: "21\n9.99\nA",
      },
      {
        stageLabel: "Print bool",
        detail:
          "C's bool is really just an integer under the hood, so %d prints passed as 1 (true) or 0 (false), there's no built-in \"true\"/\"false\" text form in C.",
        line: 12,
        output: "21\n9.99\nA\n1",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 13,
        output: "21\n9.99\nA\n1",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 14,
        output: "21\n9.99\nA\n1",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "datatypes.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Declare Variables",
        detail:
          "Four typed variables are declared: int age (4 bytes), double price (8 bytes), char grade (1 byte), and bool passed (1 byte, a native C++ type, no extra header needed).",
        line: 5,
      },
      {
        stageLabel: "Print int",
        detail: "cout streams age using its default integer formatting.",
        line: 9,
        output: "21",
      },
      {
        stageLabel: "Print double",
        detail: "cout prints price with its default floating-point formatting.",
        line: 10,
        output: "21\n9.99",
      },
      {
        stageLabel: "Print char",
        detail: "cout prints grade as the character itself, not its underlying numeric code.",
        line: 11,
        output: "21\n9.99\nA",
      },
      {
        stageLabel: "Print bool",
        detail:
          "Without boolalpha, cout would print passed as 1/0 just like C. The boolalpha manipulator switches the stream to print the words \"true\"/\"false\" instead.",
        line: 12,
        output: "21\n9.99\nA\ntrue",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 13,
        output: "21\n9.99\nA\ntrue",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 14,
        output: "21\n9.99\nA\ntrue",
      },
    ],
    java: [
      {
        stageLabel: "Write Source Code",
        detail: "Main.java is written. The public class name (Main) must match the file name exactly.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 2,
      },
      {
        stageLabel: "Declare Variables",
        detail:
          "Four primitive variables are declared: int age (32 bits on every platform), double price (64-bit precision), char grade (a 16-bit Unicode character), and boolean passed.",
        line: 3,
      },
      {
        stageLabel: "Print int",
        detail: "println(age) converts the int to its decimal string form and prints it.",
        line: 7,
        output: "21",
      },
      {
        stageLabel: "Print double",
        detail: "println(price) prints the double using Java's default floating-point formatting.",
        line: 8,
        output: "21\n9.99",
      },
      {
        stageLabel: "Print char",
        detail: "println(grade) prints the character itself.",
        line: 9,
        output: "21\n9.99\nA",
      },
      {
        stageLabel: "Print boolean",
        detail:
          "Java's boolean prints as the literal word \"true\" or \"false\" (lowercase), unlike C, Java treats boolean as a true logical type, not a disguised integer.",
        line: 10,
        output: "21\n9.99\nA\ntrue",
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 11,
        output: "21\n9.99\nA\ntrue",
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 12,
        output: "21\n9.99\nA\ntrue",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail:
          "datatypes.py is written. Python has no type declarations or required main() function, variables are just names bound to values.",
        line: 1,
      },
      {
        stageLabel: "Assign Variables",
        detail:
          "Python has no type declarations, age, price, grade, and passed are just names bound to objects. The interpreter infers each object's type (int, float, str, bool) from the value itself, at runtime. This is dynamic typing.",
        line: 1,
      },
      {
        stageLabel: "Print int",
        detail: "print(age) converts the int object to its string representation.",
        line: 5,
        output: "21",
      },
      {
        stageLabel: "Print float",
        detail: "print(price) prints the float, Python's float is implemented as a C double internally.",
        line: 6,
        output: "21\n9.99",
      },
      {
        stageLabel: "Print string",
        detail: "Python has no separate char type, 'A' is just a string of length 1.",
        line: 7,
        output: "21\n9.99\nA",
      },
      {
        stageLabel: "Print bool",
        detail:
          "Python's boolean literals are True and False, capitalized, unlike Java's lowercase true/false or C's 1/0.",
        line: 8,
        output: "21\n9.99\nA\nTrue",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What is the typical size of an int in C on most modern systems?",
        options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"],
        answerIndex: 2,
        explanation:
          "On most modern 32/64-bit systems, int is 4 bytes (32 bits), giving a range of roughly -2.1 billion to 2.1 billion.",
      },
      {
        question: "Which format specifier prints a float with exactly 2 decimal places in printf?",
        options: ["%d", "%f", "%.2f", "%c"],
        answerIndex: 2,
        explanation: "%.2f tells printf to round the floating-point value to 2 decimal places.",
      },
      {
        question: "What does printf(\"%d\\n\", passed) print for a `bool passed = true;` in C?",
        options: ["true", "True", "1", "TRUE"],
        answerIndex: 2,
        explanation:
          "C's bool (from <stdbool.h>) is really just an integer type under the hood, printing it with %d shows 1 for true and 0 for false.",
      },
      {
        question: "Which header must be included to use the bool keyword in C?",
        options: ["<stdio.h>", "<stdbool.h>", "<stdlib.h>", "<bool.h>"],
        answerIndex: 1,
        explanation:
          "C added bool via <stdbool.h> in the C99 standard; before that, programmers used int with 0/1.",
      },
      {
        question: "Why might `long` be 4 bytes on Windows but 8 bytes on 64-bit Linux/macOS, for the exact same C code?",
        options: [
          "The C standard only guarantees long is at least as big as int, its exact size is left to the compiler/platform, and different platforms chose different conventions",
          "C code is recompiled differently depending on the CPU brand",
          "long is always exactly 4 bytes everywhere; this is a myth",
          "It depends on the variable's name",
        ],
        answerIndex: 0,
        explanation: "The C standard sets only minimum size guarantees (long >= int, at least 32 bits), the exact byte width is platform/ABI-defined, which is why long varies across operating systems.",
      },
    ],
    cpp: [
      {
        question: "What's the key precision difference between float and double in C++?",
        options: [
          "float is signed, double isn't",
          "double has roughly twice the precision of float",
          "float can store negative numbers, double can't",
          "There is no difference",
        ],
        answerIndex: 1,
        explanation:
          "double (64-bit) stores about 15-17 significant decimal digits versus float's (32-bit) about 6-7.",
      },
      {
        question: "What does `cout << passed << endl;` print by default for a bool, without boolalpha?",
        options: ["true", "1", "True", "TRUE"],
        answerIndex: 1,
        explanation:
          "By default cout prints bool values as 1 or 0; the boolalpha manipulator switches it to print \"true\"/\"false\" text instead.",
      },
      {
        question: "What type does a single-quoted literal like 'A' have in C++?",
        options: ["string", "char", "int", "bool"],
        answerIndex: 1,
        explanation: "Single characters in C++ are of type char, a single byte representing one character.",
      },
      {
        question: "Which keyword declares a boolean variable in C++?",
        options: ["bool", "boolean", "Bool", "int"],
        answerIndex: 0,
        explanation: "C++ has bool as a native fundamental type, unlike C which needed <stdbool.h> until C99.",
      },
      {
        question: "What does `sizeof(int)` return in C++, and what guarantee does the standard actually make about it?",
        options: [
          "Typically 4 on modern platforms, but the standard only guarantees int is at least as large as short and at least 16 bits, the exact size is implementation-defined",
          "Always exactly 4, guaranteed by the standard on every platform",
          "Always exactly 2, like short",
          "It's undefined behavior to call sizeof(int)",
        ],
        answerIndex: 0,
        explanation: "C++ (like C) only mandates minimum sizes and relative orderings between integer types, the concrete byte size is left to the implementation, which is why portable code should avoid assuming an exact width.",
      },
    ],
    java: [
      {
        question: "What is the size of Java's int type?",
        options: ["16 bits", "32 bits", "64 bits", "It varies by platform"],
        answerIndex: 1,
        explanation: "Unlike C/C++, Java guarantees int is exactly 32 bits on every platform.",
      },
      {
        question: "What does System.out.println(passed) print for a `boolean passed = true;`?",
        options: ["1", "true", "True", "TRUE"],
        answerIndex: 1,
        explanation: "Java's boolean type prints as the literal word \"true\" or \"false\", in lowercase.",
      },
      {
        question: "Which type would you use to store a single character like 'A' in Java?",
        options: ["char", "String", "byte", "Character only"],
        answerIndex: 0,
        explanation: "char is Java's primitive type for a single 16-bit Unicode character.",
      },
      {
        question: "What's the difference between double and float in Java?",
        options: [
          "float is more precise",
          "double uses twice the storage (64 vs 32 bits) and has more precision",
          "They are identical",
          "double can't store decimals",
        ],
        answerIndex: 1,
        explanation: "double is a 64-bit IEEE 754 floating-point type with more precision than 32-bit float.",
      },
      {
        question: "Why does the Java Language Specification fix int at exactly 32 bits on every platform, unlike C's \"at least 16 bits\" guarantee?",
        options: [
          "Java was designed for \"write once, run anywhere\" portability, fixed primitive sizes mean the same program behaves identically on every JVM, regardless of underlying hardware",
          "32 bits is simply the smallest size any CPU supports",
          "Java has no actual size guarantee either, this is a misconception",
          "It's a historical accident with no real reason",
        ],
        answerIndex: 0,
        explanation: "Because Java programs run on a virtual machine rather than being compiled directly to native code per platform, the JLS can and does fix exact primitive sizes for consistent cross-platform behavior.",
      },
    ],
    python: [
      {
        question: "How does Python know the type of a variable like `age = 21`?",
        options: [
          "You must declare it explicitly",
          "It infers the type at runtime from the assigned value",
          "All variables are strings by default",
          "It asks the user",
        ],
        answerIndex: 1,
        explanation:
          "Python is dynamically typed, a variable's type is determined by the object currently assigned to it, checked at runtime.",
      },
      {
        question: "What does print(passed) output for `passed = True`?",
        options: ["true", "1", "True", "TRUE"],
        answerIndex: 2,
        explanation: "Python's boolean literals are True and False, capitalized.",
      },
      {
        question: "Can a Python variable change type after being created?",
        options: [
          "No, never",
          "Yes, reassigning it to a different kind of value changes its type",
          "Only in Python 2",
          "Only for numbers",
        ],
        answerIndex: 1,
        explanation:
          "Because Python binds names to objects rather than fixed-type storage locations, `x = 5` then `x = \"hello\"` is valid, this is dynamic typing.",
      },
      {
        question: "Which built-in function returns the type of a variable in Python?",
        options: ["typeof()", "type()", "sizeof()", "instanceof()"],
        answerIndex: 1,
        explanation: "type(x) returns the type object of x, e.g. type(21) returns <class 'int'>.",
      },
      {
        question: "Why does Python's int have no fixed size limit, unlike C/C++/Java's fixed-width integer types?",
        options: [
          "Python integers are arbitrary-precision, they automatically grow to hold however many digits are needed, trading some performance for never silently overflowing",
          "Python ints are secretly 32-bit under the hood, just like C",
          "Python doesn't actually support large integers",
          "It's a bug that Python hasn't fixed yet",
        ],
        answerIndex: 0,
        explanation: "CPython implements int as an arbitrary-precision type that allocates more memory as a number grows, so operations like 2 ** 1000 just work without wrapping around or overflowing.",
      },
    ],
  },

  match: {
    c: [
      { id: "int", term: "int", definition: "Whole-number type, typically 4 bytes" },
      { id: "float", term: "float", definition: "Single-precision decimal number, ~6-7 significant digits" },
      { id: "char", term: "char", definition: "A single character, stored as 1 byte" },
      { id: "bool", term: "bool", definition: "True/false value; needs <stdbool.h> before C99" },
      { id: "sizeof", term: "sizeof()", definition: "Operator that returns the size of a type in bytes" },
    ],
    cpp: [
      { id: "int", term: "int", definition: "Whole-number type, typically 4 bytes" },
      { id: "double", term: "double", definition: "Double-precision decimal number, ~15-17 significant digits" },
      { id: "char", term: "char", definition: "A single character, stored as 1 byte" },
      { id: "bool", term: "bool", definition: "Built-in true/false type" },
      {
        id: "boolalpha",
        term: "boolalpha",
        definition: "Stream manipulator that prints bool as \"true\"/\"false\" instead of 1/0",
      },
    ],
    java: [
      { id: "int", term: "int", definition: "32-bit whole-number type, the same size on every platform" },
      { id: "double", term: "double", definition: "64-bit double-precision decimal type" },
      { id: "char", term: "char", definition: "Single 16-bit Unicode character" },
      { id: "boolean", term: "boolean", definition: "true/false type that prints as literal lowercase words" },
      {
        id: "primitive",
        term: "primitive type",
        definition: "A built-in data type that is not an object (int, double, char, boolean, etc.)",
      },
    ],
    python: [
      {
        id: "dynamic",
        term: "dynamic typing",
        definition: "A variable's type is determined by its current value, checked at runtime",
      },
      { id: "typefn", term: "type()", definition: "Built-in function that returns a value's type" },
      { id: "boollit", term: "True / False", definition: "Capitalized boolean literals in Python" },
      { id: "int", term: "int", definition: "Whole-number type with no fixed size limit (grows as needed)" },
      { id: "float", term: "float", definition: "Decimal number type, implemented as a C double under the hood" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Declaring and printing a fixed number of primitive variables does a fixed amount of work no matter what. There's no loop and no data structure whose size depends on an input 'n', the program always does exactly the same number of declarations and print calls.",
    proof: `Let n denote the input size. This program takes no input and declares/prints a
fixed number of primitive variables (4 here: an int, a float/double, a char,
and a bool), so we reason about it as if n were the size of an (empty) input,
the argument holds for any n.

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
The program performs exactly:
  4 variable declarations/assignments (one per primitive)
  4 output calls (one printf/cout/println/print per variable)
So T(n) = k for every n, where k = 8 is a constant that does not depend on n,
declaring more *variables* of fixed types never happens based on input size.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used.
Each primitive occupies a fixed number of bytes regardless of n (e.g. int: 4
bytes, double: 8 bytes, char: 1-2 bytes, bool: 1 byte), these sizes come from
the type system, never from the value stored or from n.
So S(n) = c' for a constant c' (the sum of the fixed primitive sizes plus a
constant-size stack frame), and by the same substitution we get S(n) = O(1).
QED.

Why this matters: declaring fixed-size primitive variables is always O(1) in
time and space. Cost only starts growing with n once you store a *variable
amount* of data, an array, a string of unknown length, a list, which later
topics in this app build up to.`,
  },

  referenceTable: {
    c: {
      title: "Primitive Data Types & Sizes",
      columns: ["Type", "Typical Size", "Range / Notes"],
      rows: [
        ["char", "1 byte", "-128 to 127 (signed) or 0 to 255 (unsigned char)"],
        ["unsigned char", "1 byte", "0 to 255"],
        ["short", "2 bytes", "-32,768 to 32,767"],
        ["int", "4 bytes", "-2,147,483,648 to 2,147,483,647 (typical)"],
        ["unsigned int", "4 bytes", "0 to 4,294,967,295"],
        ["long", "4 or 8 bytes", "Platform-dependent, 4 bytes on Windows, 8 on most 64-bit Linux/macOS"],
        ["long long", "8 bytes", "At least ±9.2 quintillion, guaranteed since C99"],
        ["float", "4 bytes", "~7 significant decimal digits of precision"],
        ["double", "8 bytes", "~15-16 significant decimal digits of precision"],
        ["bool (_Bool)", "1 byte", "true or false, needs <stdbool.h> before C99"],
      ],
    },
    cpp: {
      title: "Primitive Data Types & Sizes",
      columns: ["Type", "Typical Size", "Range / Notes"],
      rows: [
        ["char", "1 byte", "-128 to 127 (signed) or 0 to 255 (unsigned char)"],
        ["unsigned char", "1 byte", "0 to 255"],
        ["short", "2 bytes", "-32,768 to 32,767"],
        ["int", "4 bytes", "-2,147,483,648 to 2,147,483,647 (typical)"],
        ["unsigned int", "4 bytes", "0 to 4,294,967,295"],
        ["long", "4 or 8 bytes", "Platform-dependent, 4 bytes on Windows, 8 on most 64-bit Linux/macOS"],
        ["long long", "8 bytes", "At least ±9.2 quintillion, guaranteed since C++11"],
        ["float", "4 bytes", "~7 significant decimal digits of precision"],
        ["double", "8 bytes", "~15-16 significant decimal digits of precision"],
        ["bool", "1 byte", "true or false, a native C++ type, no header required"],
      ],
    },
    java: {
      title: "Primitive Data Types & Sizes",
      columns: ["Type", "Fixed Size", "Range / Notes"],
      rows: [
        ["byte", "1 byte", "-128 to 127"],
        ["short", "2 bytes", "-32,768 to 32,767"],
        ["int", "4 bytes", "-2,147,483,648 to 2,147,483,647, fixed by the JLS on every platform"],
        ["long", "8 bytes", "-9,223,372,036,854,775,808 to 9,223,372,036,854,775,807"],
        ["float", "4 bytes", "~7 significant decimal digits (single precision)"],
        ["double", "8 bytes", "~15-16 significant decimal digits (double precision)"],
        ["char", "2 bytes", "A single UTF-16 code unit, unlike C's 1-byte char"],
        ["boolean", "JVM-dependent", "true or false, size isn't precisely specified by the JLS, commonly 1 byte"],
      ],
    },
    python: {
      title: "Built-in Numeric & Text Types",
      columns: ["Type", "Size", "Range / Notes"],
      rows: [
        ["int", "Arbitrary precision", "No fixed size, grows as needed, unlike C/C++/Java's fixed-width int"],
        ["float", "8 bytes (64-bit)", "IEEE 754 double-precision, same representation as a C/Java double"],
        ["bool", "Same as int", "A subclass of int, True == 1, False == 0"],
        ["str", "Varies", "A sequence of Unicode code points, Python has no separate char type"],
      ],
    },
  },
};
