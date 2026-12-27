import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const operatorsContent: TopicContent = {
  fileName: {
    c: "operators.c",
    cpp: "operators.cpp",
    java: "Main.java",
    python: "operators.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int a = 10, b = 3;
    printf("%d\\n", a + b);
    printf("%d\\n", a - b);
    printf("%d\\n", a * b);
    printf("%d\\n", a / b);
    printf("%d\\n", a % b);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 3;
    cout << a + b << endl;
    cout << a - b << endl;
    cout << a * b << endl;
    cout << a / b << endl;
    cout << a % b << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int a = 10, b = 3;
        System.out.println(a + b);
        System.out.println(a - b);
        System.out.println(a * b);
        System.out.println(a / b);
        System.out.println(a % b);
    }
}`,
    python: `a = 10
b = 3
print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a % b)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "operators.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 3,
      },
      {
        stageLabel: "Declare Variables",
        detail: "Two integer variables are declared: a = 10 and b = 3.",
        line: 4,
      },
      {
        stageLabel: "Addition (+)",
        detail: "+ adds the operands: a + b = 10 + 3 = 13.",
        line: 5,
        output: "13",
      },
      {
        stageLabel: "Subtraction (-)",
        detail: "- subtracts the right operand from the left: a - b = 10 - 3 = 7.",
        line: 6,
        output: "13\n7",
      },
      {
        stageLabel: "Multiplication (*)",
        detail: "* multiplies the operands: a * b = 10 * 3 = 30.",
        line: 7,
        output: "13\n7\n30",
      },
      {
        stageLabel: "Division (/)",
        detail: "/ performs integer division when both operands are int, the fractional part is discarded: a / b = 10 / 3 = 3 (not 3.33).",
        line: 8,
        output: "13\n7\n30\n3",
      },
      {
        stageLabel: "Modulo (%)",
        detail: "% is the modulo operator, it returns the remainder of integer division: 10 % 3 = 1.",
        line: 9,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 10,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 11,
        output: "13\n7\n30\n3\n1",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "operators.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 4,
      },
      {
        stageLabel: "Declare Variables",
        detail: "Two integer variables are declared: a = 10 and b = 3.",
        line: 5,
      },
      {
        stageLabel: "Addition (+)",
        detail: "+ adds the operands: a + b = 10 + 3 = 13.",
        line: 6,
        output: "13",
      },
      {
        stageLabel: "Subtraction (-)",
        detail: "- subtracts the right operand from the left: a - b = 10 - 3 = 7.",
        line: 7,
        output: "13\n7",
      },
      {
        stageLabel: "Multiplication (*)",
        detail: "* multiplies the operands: a * b = 10 * 3 = 30.",
        line: 8,
        output: "13\n7\n30",
      },
      {
        stageLabel: "Division (/)",
        detail: "/ performs integer division when both operands are int, the fractional part is discarded: a / b = 10 / 3 = 3 (not 3.33).",
        line: 9,
        output: "13\n7\n30\n3",
      },
      {
        stageLabel: "Modulo (%)",
        detail: "% is the modulo operator, it returns the remainder of integer division: 10 % 3 = 1.",
        line: 10,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 11,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 12,
        output: "13\n7\n30\n3\n1",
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
        detail: "Two int variables are declared: a = 10 and b = 3.",
        line: 3,
      },
      {
        stageLabel: "Addition (+)",
        detail: "+ adds the operands: a + b = 10 + 3 = 13.",
        line: 4,
        output: "13",
      },
      {
        stageLabel: "Subtraction (-)",
        detail: "- subtracts the right operand from the left: a - b = 10 - 3 = 7.",
        line: 5,
        output: "13\n7",
      },
      {
        stageLabel: "Multiplication (*)",
        detail: "* multiplies the operands: a * b = 10 * 3 = 30.",
        line: 6,
        output: "13\n7\n30",
      },
      {
        stageLabel: "Division (/)",
        detail: "/ performs integer division when both operands are int, the fractional part is discarded: a / b = 10 / 3 = 3 (not 3.33).",
        line: 7,
        output: "13\n7\n30\n3",
      },
      {
        stageLabel: "Modulo (%)",
        detail: "% is the modulo operator, it returns the remainder of integer division: 10 % 3 = 1.",
        line: 8,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 9,
        output: "13\n7\n30\n3\n1",
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 10,
        output: "13\n7\n30\n3\n1",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "operators.py is written. There's no required main() function or build step to get started.",
        line: 1,
      },
      {
        stageLabel: "Declare Variables",
        detail: "Two variables are bound: a = 10 and b = 3. Python has no type declarations, the names simply reference int objects.",
        line: 1,
      },
      {
        stageLabel: "Addition (+)",
        detail: "+ adds the operands: a + b = 10 + 3 = 13.",
        line: 3,
        output: "13",
      },
      {
        stageLabel: "Subtraction (-)",
        detail: "- subtracts the right operand from the left: a - b = 10 - 3 = 7.",
        line: 4,
        output: "13\n7",
      },
      {
        stageLabel: "Multiplication (*)",
        detail: "* multiplies the operands: a * b = 10 * 3 = 30.",
        line: 5,
        output: "13\n7\n30",
      },
      {
        stageLabel: "Division (/)",
        detail: "Unlike C/C++/Java, Python's / always performs true (floating-point) division: a / b = 10 / 3 = 3.3333333333333335. Use // for integer (floor) division.",
        line: 6,
        output: "13\n7\n30\n3.3333333333333335",
      },
      {
        stageLabel: "Modulo (%)",
        detail: "% is the modulo operator, it returns the remainder of division: 10 % 3 = 1.",
        line: 7,
        output: "13\n7\n30\n3.3333333333333335\n1",
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What is the result of `10 % 3` in C?",
        options: ["3", "1", "0", "10"],
        answerIndex: 1,
        explanation: "% returns the remainder of integer division: 10 % 3 = 1.",
      },
      {
        question: "Which operator checks for equality, as opposed to assigning a value?",
        options: ["=", "==", "!=", "<="],
        answerIndex: 1,
        explanation: "== is the equality comparison operator; = is assignment.",
      },
      {
        question: "What does `x += 5;` do?",
        options: [
          "Sets x to 5",
          "Adds 5 to x and stores the result back in x",
          "Compares x to 5",
          "Declares a new variable x",
        ],
        answerIndex: 1,
        explanation: "+= is a compound assignment operator: x += 5 is shorthand for x = x + 5.",
      },
      {
        question: "What does the logical AND operator `&&` require to evaluate to true?",
        options: [
          "Both operands must be true",
          "Either operand must be true",
          "Neither operand may be true",
          "Exactly one operand must be true",
        ],
        answerIndex: 0,
        explanation: "&& is logical AND, the whole expression is true only when both sides are true.",
      },
      {
        question: "(Bit manipulation) What does `x & 1` tell you about an integer x?",
        options: [
          "Whether x is positive",
          "Whether x is even or odd",
          "The sign of x",
          "Nothing useful",
        ],
        answerIndex: 1,
        explanation: "x & 1 isolates the least significant bit, it's 1 when x is odd, 0 when x is even.",
      },
      {
        question:
          "(Bit manipulation) What do the three statements `a ^= b; b ^= a; a ^= b;` accomplish?",
        options: [
          "They add a and b together",
          "They swap the values of a and b without a temporary variable",
          "They compare a and b for equality",
          "They divide a by b",
        ],
        answerIndex: 1,
        explanation: "Three successive XORs swap two variables in place because x ^ x = 0 and XOR is its own inverse.",
      },
      {
        question: "What does the expression `&x` evaluate to in C?",
        options: ["The value of x", "The memory address of x", "A copy of x", "A syntax error"],
        answerIndex: 1,
        explanation: "& is the address-of operator, applied to a variable, it produces a pointer holding that variable's memory address.",
      },
      {
        question: "If `int *p = &x;`, what does `*p` give you?",
        options: [
          "The address of p",
          "The value stored at the address p points to (i.e. x's value)",
          "The address of x",
          "A compile error",
        ],
        answerIndex: 1,
        explanation: "* is the dereference operator, it follows a pointer to read (or write) the value at the address it holds.",
      },
    ],
    cpp: [
      {
        question: "What is the result of `10 / 3` in C++ when both operands are int?",
        options: ["3.33", "3", "4", "1"],
        answerIndex: 1,
        explanation: "Integer division truncates toward zero: 10 / 3 = 3.",
      },
      {
        question: "Which operator is the logical OR in C++?",
        options: ["|", "||", "or", "+"],
        answerIndex: 1,
        explanation: "|| is logical OR; | is the separate bitwise OR operator.",
      },
      {
        question: "What does `!=` test for?",
        options: ["Equality", "Inequality", "Logical NOT", "Assignment"],
        answerIndex: 1,
        explanation: "!= is the 'not equal to' relational operator.",
      },
      {
        question: "What does `x <<= 2;` do?",
        options: [
          "Compares x to 2",
          "Shifts x's bits left by 2 and stores the result back in x (multiplies by 4)",
          "Declares x as a 2-bit integer",
          "Divides x by 2, twice",
        ],
        answerIndex: 1,
        explanation: "<<= is a compound left-shift assignment: x <<= 2 is shorthand for x = x << 2.",
      },
      {
        question: "(Bit manipulation) What does `x | (1 << 3)` do?",
        options: [
          "Clears bit 3 of x",
          "Sets bit 3 of x to 1, leaving other bits unchanged",
          "Toggles bit 3 of x",
          "Reads bit 3 of x",
        ],
        answerIndex: 1,
        explanation: "1 << 3 produces a mask with only bit 3 set; OR-ing it into x forces that bit to 1.",
      },
      {
        question: "(Bit manipulation) What does `x >> 1` compute for a positive integer x?",
        options: [
          "x multiplied by 2",
          "x divided by 2 (integer division)",
          "The bitwise complement of x",
          "x squared",
        ],
        answerIndex: 1,
        explanation: "Right-shifting by 1 discards the least significant bit, halving a positive integer.",
      },
      {
        question: "What makes a C++ reference variable (`int &r = x;`) different from a pointer?",
        options: [
          "It's identical to a pointer in every way",
          "A reference is an alias for an existing variable, it must be initialized and can never be reseated or null",
          "A reference can only refer to functions",
          "References are slower than pointers",
        ],
        answerIndex: 1,
        explanation: "Unlike a pointer, a reference isn't a separate object you can reassign, once bound to x, &r always means x.",
      },
      {
        question: "In C++, what does `*p` do when `p` is declared as `int *p = &x;`?",
        options: [
          "Multiplies p by something",
          "Dereferences p, giving access to the value stored at x's address",
          "Declares a new pointer",
          "Takes the address of p",
        ],
        answerIndex: 1,
        explanation: "* dereferences a pointer, following it to the value it points to.",
      },
    ],
    java: [
      {
        question: "What is `10 % 3` in Java?",
        options: ["1", "3", "0", "3.33"],
        answerIndex: 0,
        explanation: "% returns the remainder of division: 10 % 3 = 1.",
      },
      {
        question: "Which operator performs short-circuit logical AND in Java?",
        options: ["&", "&&", "and", "AND"],
        answerIndex: 1,
        explanation: "&& short-circuits (skips evaluating the right side if the left is false); & is bitwise AND and always evaluates both sides.",
      },
      {
        question: "What does `x -= 4;` do?",
        options: [
          "Sets x to -4",
          "Subtracts 4 from x and reassigns the result to x",
          "Compares x to 4",
          "Negates x",
        ],
        answerIndex: 1,
        explanation: "-= is compound assignment: x -= 4 is shorthand for x = x - 4.",
      },
      {
        question: "Which operator compares two primitive values for equality in Java?",
        options: ["=", "==", "equals()", "==="],
        answerIndex: 1,
        explanation: "== compares primitive values directly; = is assignment, and .equals() is for comparing objects.",
      },
      {
        question: "(Bit manipulation) What does `x & ~(1 << 2)` do?",
        options: [
          "Sets bit 2 of x",
          "Clears bit 2 of x, leaving other bits unchanged",
          "Toggles bit 2 of x",
          "Checks if bit 2 of x is set",
        ],
        answerIndex: 1,
        explanation: "~(1 << 2) is a mask with every bit set except bit 2; AND-ing with it forces bit 2 to 0.",
      },
      {
        question: "(Bit manipulation) How can you count the number of set bits (1s) in an integer's binary form?",
        options: [
          "Integer.bitCount(x), or repeatedly check x & 1 then right-shift x",
          "x / 2",
          "x % 2",
          "There is no way to do this",
        ],
        answerIndex: 0,
        explanation: "Java provides Integer.bitCount(x); manually, you can loop while (x != 0) { count += x & 1; x >>= 1; }.",
      },
      {
        question: "Why does Java have no `&` (address-of) or `*` (dereference) operator like C?",
        options: [
          "Java actually does have them, just with different symbols",
          "Java manages all object access through implicit references, with no raw memory addresses or pointer arithmetic exposed to the programmer",
          "Java doesn't support references at all",
          "They were removed in a recent version",
        ],
        answerIndex: 1,
        explanation: "Java object variables always hold a reference under the hood, but that reference is never exposed as a manipulable address.",
      },
      {
        question: "What does `=` do when assigning one Java object reference to another, e.g. `b = a;`?",
        options: [
          "It deep-copies the object a points to",
          "It copies the reference, a and b now both point to the same underlying object",
          "It compares a and b for equality",
          "It throws a compile error",
        ],
        answerIndex: 1,
        explanation: "Assignment copies the reference value itself, so both variables end up pointing at the same object in memory.",
      },
    ],
    python: [
      {
        question: "What is the result of `10 / 3` in Python?",
        options: ["3", "3.3333333333333335", "1", "Error"],
        answerIndex: 1,
        explanation: "Python's / always performs true (floating-point) division, unlike C/C++/Java's integer division.",
      },
      {
        question: "Which operator does Python use for integer (floor) division?",
        options: ["/", "//", "%", "div"],
        answerIndex: 1,
        explanation: "// floors the result of division to the nearest integer below it: 10 // 3 = 3.",
      },
      {
        question: "Which keyword does Python use instead of `&&` for logical AND?",
        options: ["and", "AND", "&", "band"],
        answerIndex: 0,
        explanation: "Python spells logical operators as words: and, or, not, it has no && or ||.",
      },
      {
        question: "What does `x += 5` do in Python?",
        options: [
          "Sets x to 5",
          "Adds 5 to x and rebinds the name x to the new value",
          "Compares x to 5",
          "Raises a SyntaxError",
        ],
        answerIndex: 1,
        explanation: "+= is compound assignment: x += 5 is shorthand for x = x + 5.",
      },
      {
        question: "(Bit manipulation) What does `x & 1` evaluate to when x is odd?",
        options: ["0", "1", "x", "-1"],
        answerIndex: 1,
        explanation: "The least significant bit of an odd integer is always 1, so x & 1 == 1.",
      },
      {
        question: "(Bit manipulation) Which operator performs bitwise XOR in Python?",
        options: ["^", "**", "xor", "~"],
        answerIndex: 0,
        explanation: "^ is bitwise XOR in Python, same symbol as in C/C++/Java; ** is exponentiation.",
      },
      {
        question: "Does Python have an address-of operator like C's `&`?",
        options: [
          "Yes, it's also `&`",
          "No, Python has no pointers; id(x) returns an object's identity but can't be dereferenced",
          "Yes, it's `*`",
          "Only in Python 2",
        ],
        answerIndex: 1,
        explanation: "Everything in Python is an object reference managed automatically, there's no raw address operator or pointer dereferencing.",
      },
      {
        question: "What does `b = a` do when `a` refers to a list in Python?",
        options: [
          "Creates an independent copy of the list",
          "Makes b refer to the exact same list object as a, mutating one affects the other",
          "Raises a TypeError",
          "Converts the list to a tuple",
        ],
        answerIndex: 1,
        explanation: "Assignment binds a new name to the same object; no copying happens, so both names share one underlying list.",
      },
    ],
  },

  match: {
    c: [
      { id: "plus", term: "+", definition: "Adds two operands (arithmetic)" },
      { id: "percent", term: "%", definition: "Modulo, remainder of integer division" },
      { id: "eqeq", term: "==", definition: "Relational equality comparison" },
      { id: "andand", term: "&&", definition: "Logical AND, true only if both operands are true" },
      { id: "amp", term: "&", definition: "Bitwise AND, compares each bit of two operands" },
      { id: "shiftleft", term: "<<", definition: "Left shift, shifts bits left, multiplying by a power of 2" },
      { id: "pluseq", term: "+=", definition: "Compound assignment, adds and reassigns in one step" },
      { id: "assign", term: "=", definition: "Simple assignment, stores the right-hand value into the left-hand variable" },
      { id: "addrof", term: "&x (address-of)", definition: "Returns the memory address where x is stored, producing a pointer" },
      { id: "deref", term: "*ptr (dereference)", definition: "Accesses the value stored at the address a pointer points to" },
    ],
    cpp: [
      { id: "plus", term: "+", definition: "Adds two operands (arithmetic)" },
      { id: "percent", term: "%", definition: "Modulo, remainder of integer division" },
      { id: "eqeq", term: "==", definition: "Relational equality comparison" },
      { id: "oror", term: "||", definition: "Logical OR, true if either operand is true" },
      { id: "tilde", term: "~", definition: "Bitwise NOT, inverts every bit" },
      { id: "shiftright", term: ">>", definition: "Right shift, shifts bits right, dividing by a power of 2" },
      { id: "pluseq", term: "+=", definition: "Compound assignment, adds and reassigns in one step" },
      { id: "assign", term: "=", definition: "Simple assignment, stores the right-hand value into the left-hand variable" },
      { id: "refparam", term: "int &r = x;", definition: "Reference declaration, r becomes an alias for x; must be initialized, can't be reseated" },
      { id: "deref", term: "*ptr (dereference)", definition: "Accesses the value stored at the address a pointer points to" },
    ],
    java: [
      { id: "plus", term: "+", definition: "Adds two operands (arithmetic)" },
      { id: "percent", term: "%", definition: "Modulo, remainder of integer division" },
      { id: "noteq", term: "!=", definition: "Relational inequality comparison" },
      { id: "oror", term: "||", definition: "Logical OR, true if either operand is true" },
      { id: "caret", term: "^", definition: "Bitwise XOR, 1 in each position where the bits differ" },
      { id: "shiftleft", term: "<<", definition: "Left shift, shifts bits left, multiplying by a power of 2" },
      { id: "minuseq", term: "-=", definition: "Compound assignment, subtracts and reassigns in one step" },
      { id: "assign", term: "=", definition: "Simple assignment, stores the right-hand value into the left-hand variable" },
      { id: "noptr", term: "Object reference", definition: "Java has no & or * operators, object variables always hold an implicit, unmanipulable reference" },
    ],
    python: [
      { id: "plus", term: "+", definition: "Adds two operands (arithmetic)" },
      { id: "percent", term: "%", definition: "Modulo, remainder of division" },
      { id: "eqeq", term: "==", definition: "Relational equality comparison" },
      { id: "andkw", term: "and", definition: "Logical AND keyword, Python has no && operator" },
      { id: "pipe", term: "|", definition: "Bitwise OR, compares each bit of two operands" },
      { id: "shiftleft", term: "<<", definition: "Left shift, shifts bits left, multiplying by a power of 2" },
      { id: "pluseq", term: "+=", definition: "Compound assignment, adds and reassigns in one step" },
      { id: "assign", term: "=", definition: "Simple assignment, binds the right-hand value to the name on the left" },
      { id: "idfn", term: "id(x)", definition: "Returns an object's unique identity (often its memory address in CPython), not a dereferenceable pointer" },
    ],
  },

  referenceTable: {
    c: {
      title: "Operator Precedence (Highest to Lowest)",
      columns: ["Precedence", "Operators", "Description"],
      rows: [
        ["1", "() [] -> .", "Function call, array subscript, member access, left to right"],
        ["2", "! ~ ++ -- (type) * & (unary)", "Logical/bitwise NOT, increment/decrement, cast, dereference, address-of, right to left"],
        ["3", "* / %", "Multiplication, division, modulo, left to right"],
        ["4", "+ -", "Addition, subtraction, left to right"],
        ["5", "<< >>", "Bitwise left/right shift, left to right"],
        ["6", "< <= > >=", "Relational comparison, left to right"],
        ["7", "== !=", "Equality comparison, left to right"],
        ["8", "&", "Bitwise AND, left to right"],
        ["9", "^", "Bitwise XOR, left to right"],
        ["10", "|", "Bitwise OR, left to right"],
        ["11", "&&", "Logical AND, left to right"],
        ["12", "||", "Logical OR, left to right"],
        ["13", "?:", "Ternary conditional, right to left"],
        ["14", "= += -= *= /= %= <<= >>= &= ^= |=", "Assignment operators, right to left"],
      ],
    },
    cpp: {
      title: "Operator Precedence (Highest to Lowest)",
      columns: ["Precedence", "Operators", "Description"],
      rows: [
        ["1", "() [] -> .", "Function call, array subscript, member access, left to right"],
        ["2", "! ~ ++ -- (type) * &", "Logical/bitwise NOT, increment/decrement, cast, dereference, address-of/reference-bind, right to left"],
        ["3", "* / %", "Multiplication, division, modulo, left to right"],
        ["4", "+ -", "Addition, subtraction, left to right"],
        ["5", "<< >>", "Bitwise left/right shift, left to right"],
        ["6", "< <= > >=", "Relational comparison, left to right"],
        ["7", "== !=", "Equality comparison, left to right"],
        ["8", "&", "Bitwise AND, left to right"],
        ["9", "^", "Bitwise XOR, left to right"],
        ["10", "|", "Bitwise OR, left to right"],
        ["11", "&&", "Logical AND, left to right"],
        ["12", "||", "Logical OR, left to right"],
        ["13", "?:", "Ternary conditional, right to left"],
        ["14", "= += -= *= /= %= <<= >>= &= ^= |=", "Assignment operators, right to left"],
      ],
    },
    java: {
      title: "Operator Precedence (Highest to Lowest)",
      columns: ["Precedence", "Operators", "Description"],
      rows: [
        ["1", "() [] .", "Function/method call, array subscript, member access, left to right"],
        ["2", "! ~ ++ -- (type)", "Logical/bitwise NOT, increment/decrement, cast, right to left (Java has no & or * pointer operators)"],
        ["3", "* / %", "Multiplication, division, modulo, left to right"],
        ["4", "+ -", "Addition, subtraction, left to right"],
        ["5", "<< >>", "Bitwise left/right shift, left to right"],
        ["6", "< <= > >= instanceof", "Relational comparison and type test, left to right"],
        ["7", "== !=", "Equality comparison, left to right"],
        ["8", "&", "Bitwise AND, left to right"],
        ["9", "^", "Bitwise XOR, left to right"],
        ["10", "|", "Bitwise OR, left to right"],
        ["11", "&&", "Logical AND, left to right"],
        ["12", "||", "Logical OR, left to right"],
        ["13", "?:", "Ternary conditional, right to left"],
        ["14", "= += -= *= /= %= <<= >>= &= ^= |=", "Assignment operators, right to left"],
      ],
    },
    python: {
      title: "Operator Precedence (Highest to Lowest)",
      columns: ["Precedence", "Operators", "Description"],
      rows: [
        ["1", "() [] {}", "Parentheses, subscription/slicing, function call, attribute reference, left to right"],
        ["2", "**", "Exponentiation, right to left (binds tighter than a unary minus to its right: 2 ** -1 is valid, but -2 ** 2 == -4)"],
        ["3", "+x -x ~x", "Unary plus, minus, bitwise NOT"],
        ["4", "* / // %", "Multiplication, division, floor division, modulo, left to right"],
        ["5", "+ -", "Addition, subtraction, left to right"],
        ["6", "<< >>", "Bitwise shift, left to right"],
        ["7", "&", "Bitwise AND, left to right"],
        ["8", "^", "Bitwise XOR, left to right"],
        ["9", "|", "Bitwise OR, left to right"],
        ["10", "in, not in, is, is not, < <= > >= != ==", "Comparisons, membership and identity tests (chainable), left to right"],
        ["11", "not", "Logical NOT"],
        ["12", "and", "Logical AND, left to right"],
        ["13", "or", "Logical OR, left to right"],
      ],
    },
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "Every operator in this program, arithmetic, relational, logical, bitwise, or assignment, acts on a fixed number of machine words (here, two ints) and completes in one CPU instruction (or a small fixed handful for compound ones). The program evaluates a fixed sequence of five operator expressions regardless of the values of a and b, so neither the time taken nor the memory used grows with any input size.",
    proof: `Let n denote an input size (there is no input here, but the argument holds
for any n since nothing in the program depends on it).

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
The program performs:
  2 variable bindings (a, b)
  5 operator evaluations (+, -, *, /, %), each a single hardware instruction
  5 print calls
So T(n) = k for every n, where k = 12 is a fixed constant independent of n.

By the definition of Big-O (f(n) = O(g(n)) iff there exist c > 0, n0 >= 0 such
that f(n) <= c * g(n) for all n >= n0), choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
Hence T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond any input.
Only two int variables (a, b) and a handful of temporary registers for
intermediate results are ever allocated, none of it scales with n.
So S(n) = c' for a constant c', giving S(n) = O(1) by the same substitution.
QED.

Why this matters: a single operator application is the unit of cost that
every bigger algorithm in this app is built from, an O(n) loop is, by
definition, n repetitions of O(1) work like this.`,
  },
};
