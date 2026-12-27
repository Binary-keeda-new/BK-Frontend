import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const callByValueContent: TopicContent = {
  fileName: {
    c: "call_by_value.c",
    cpp: "call_by_value.cpp",
    java: "Main.java",
    python: "call_by_value.py",
  },

  code: {
    c: `#include <stdio.h>

void modify(int x) {
    x = x + 10;
}

int main() {
    int num = 5;
    modify(num);
    printf("%d\\n", num);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

void modify(int x) {
    x = x + 10;
}

int main() {
    int num = 5;
    modify(num);
    cout << num << endl;
    return 0;
}`,
    java: `public class Main {
    static void modify(int x) {
        x = x + 10;
    }

    public static void main(String[] args) {
        int num = 5;
        modify(num);
        System.out.println(num);
    }
}`,
    python: `def modify(x):
    x = x + 10

num = 5
modify(num)
print(num)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_value.c is written using <stdio.h>, the C standard library header for input/output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 7,
      },
      {
        stageLabel: "Declare num",
        detail: "num is declared and initialized to 5 inside main()'s own stack frame.",
        line: 8,
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(num)",
        detail: "C copies the VALUE of num (5) into modify's parameter x. x is a brand-new variable living in modify's own stack frame, a separate memory location from num.",
        line: 9,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "5", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Modify x inside the function",
        detail: "x = x + 10 changes only the local copy x (now 15). num in main() is untouched, since x and num are different variables in different stack frames.",
        line: 4,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "15", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "Back in main(), num is still 5, modify() only ever had access to a copy of it, never num itself.",
        line: 10,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 11,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 12,
        output: "5",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_value.cpp is written using <iostream>, which provides cout for console output.",
        line: 1,
      },
      {
        stageLabel: "Enter main()",
        detail: "Execution begins inside main(), everything the program does happens between these braces.",
        line: 8,
      },
      {
        stageLabel: "Declare num",
        detail: "num is declared and initialized to 5 inside main()'s own stack frame.",
        line: 9,
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(num)",
        detail: "Like C, C++ passes int parameters by value by default: the value 5 is copied into x.",
        line: 10,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "5", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Modify x inside the function",
        detail: "x = x + 10 only changes the local copy x (now 15). Because x is a plain int parameter, num back in main() is never touched.",
        line: 5,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "15", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "cout << num still prints 5, this function took its parameter by value, so nothing it did could reach back into main()'s num.",
        line: 11,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 12,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 13,
        output: "5",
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
        line: 6,
      },
      {
        stageLabel: "Declare num",
        detail: "num is declared and initialized to 5 inside main()'s stack frame.",
        line: 7,
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(num)",
        detail: "Java is always pass-by-value, no exceptions. The int value 5 is copied into modify's parameter x.",
        line: 8,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "5", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Modify x inside the function",
        detail: "x = x + 10 only changes the local copy x (now 15). The value copied into x is independent of num.",
        line: 3,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "15", kind: "value", note: "independent copy of num" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "System.out.println(num) still prints 5, modify() could only ever affect its own local copy x.",
        line: 9,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 10,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 11,
        output: "5",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_value.py is written. The modify function is defined first, before any of the script's top-level code runs.",
        line: 1,
      },
      {
        stageLabel: "Declare num",
        detail: "num is bound to the int object 5 at module (script) level.",
        line: 4,
        boxes: [{ id: "main.num", name: "num", scope: "module", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(num)",
        detail: "Python passes the object reference itself by value: x inside modify starts out pointing to the very same int object 5 that num points to.",
        line: 5,
        boxes: [
          { id: "main.num", name: "num", scope: "module", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "5", kind: "value", note: "points at the same int object 5 (for now)" },
        ],
      },
      {
        stageLabel: "Modify x inside the function",
        detail: "x = x + 10 does NOT mutate the int object 5 (ints are immutable in Python), it creates a brand-new int object 15 and rebinds the local name x to it. num, outside the function, still points to the original object 5.",
        line: 2,
        boxes: [
          { id: "main.num", name: "num", scope: "module", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "15", kind: "value", note: "rebound to a brand-new int object" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "print(num) still outputs 5, rebinding the local name x inside modify never touched what num points to.",
        line: 6,
        output: "5",
        boxes: [{ id: "main.num", name: "num", scope: "module", value: "5", kind: "value" }],
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What does C pass by default when you call modify(num) with `void modify(int x)`?",
        options: [
          "A copy of num's value",
          "A reference to num itself",
          "A pointer that auto-updates num",
          "Nothing, C always passes by reference",
        ],
        answerIndex: 0,
        explanation: "C passes arguments by value by default, the function receives an independent copy of the value.",
      },
      {
        question: "After modify(num) runs in the code above, what does printf print for num?",
        options: ["5", "15", "10", "Undefined behavior"],
        answerIndex: 0,
        explanation: "x is a separate copy in modify's stack frame; changing x never propagates back to num.",
      },
      {
        question: "Why doesn't changing x inside modify() affect num in main()?",
        options: [
          "x and num are different variables in different stack frames",
          "C automatically keeps same-valued variables in sync",
          "num was declared const",
          "modify() runs in a separate thread",
        ],
        answerIndex: 0,
        explanation: "Each function call gets its own stack frame; a by-value parameter is a distinct piece of memory from the caller's argument.",
      },
      {
        question: "What is \"call by value\" in C?",
        options: [
          "The function receives an independent copy of the argument, not the argument itself",
          "The function receives the memory address of the argument",
          "The caller's variable is automatically renamed inside the function",
          "The compiler inlines the function body at the call site",
        ],
        answerIndex: 0,
        explanation: "By-value means a copy is made for the parameter, the original argument is never touched.",
      },
      {
        question: "If modify(int x) were instead modify(struct BigData x) with a large struct, what's the cost of calling it by value?",
        options: [
          "The entire struct is copied onto the function's stack frame, which can be expensive for large structs",
          "Nothing, structs are always passed by reference in C",
          "A compile-time error, since structs can't be parameters",
          "Only the first field of the struct is copied",
        ],
        answerIndex: 0,
        explanation: "C copies the full argument for a by-value parameter, struct fields included, large structs make this copy correspondingly expensive.",
      },
      {
        question: "True or false: in C, assigning a new value to a parameter inside a function changes the corresponding argument's value in the caller.",
        options: ["False", "True", "Only for int parameters", "Only if the variable is global"],
        answerIndex: 0,
        explanation: "A by-value parameter is a local copy; reassigning it never reaches back into the caller's variable.",
      },
    ],
    cpp: [
      {
        question: "By default, how does C++ pass an int argument to `void modify(int x)`?",
        options: [
          "By value, a copy is made",
          "By reference automatically",
          "By pointer automatically",
          "It depends on the compiler",
        ],
        answerIndex: 0,
        explanation: "Like C, C++ parameters are passed by value unless explicitly declared otherwise.",
      },
      {
        question: "In the code shown (`void modify(int x)`), what does cout << num print after modify(num) runs?",
        options: ["5", "15", "10", "0"],
        answerIndex: 0,
        explanation: "x is a by-value copy, so changes to it never reach num.",
      },
      {
        question: "Which of these are passed by value by default in C++ when declared as plain parameters (no & or *)?",
        options: [
          "int, char, bool, and struct/class types alike",
          "Only primitive types like int and char, structs are always by reference",
          "Only pointers",
          "Nothing is passed by value in C++; everything requires explicit syntax",
        ],
        answerIndex: 0,
        explanation: "Without & or *, every parameter type in C++, primitives and class/struct types alike, is copied by value.",
      },
      {
        question: "What's a performance downside of passing a large object by value in C++?",
        options: [
          "The object's full copy constructor runs, duplicating all of its data for every call",
          "The compiler refuses to compile it",
          "It silently truncates the object",
          "There is no downside, copies are always free in C++",
        ],
        answerIndex: 0,
        explanation: "Passing a large class/struct by value triggers a full copy, which can be costly compared to passing by reference.",
      },
      {
        question: "True or false: call by value in C++ means the function can see and change the caller's original variable, just through a copy.",
        options: [
          "False, the function can only see a copy; it never has access to the original variable itself",
          "True, that's exactly what call by value means",
          "True, but only for built-in types",
          "False, call by value means the function can't read the value at all",
        ],
        answerIndex: 0,
        explanation: "By-value parameters are entirely independent copies, the function has no way to reach the caller's actual variable.",
      },
      {
        question: "Why might passing a std::string by value to a function that only reads it be considered wasteful?",
        options: [
          "It copies the entire string's contents even though no modification was ever needed",
          "std::string cannot be passed by value in C++",
          "It automatically converts the string to uppercase",
          "It causes a compile-time error",
        ],
        answerIndex: 0,
        explanation: "A by-value std::string parameter duplicates the whole string, which is unnecessary overhead when the function never modifies it.",
      },
    ],
    java: [
      {
        question: "How does Java pass arguments to methods?",
        options: [
          "Always by value, for both primitives and object references",
          "By value for primitives, by reference for objects",
          "Always by reference",
          "It depends on whether the variable is declared final",
        ],
        answerIndex: 0,
        explanation: "Java has no pass-by-reference. For objects, what's copied is the reference value itself (like copying an address), not the object, a common misconception.",
      },
      {
        question: "After modify(num) runs in the code above, what does System.out.println(num) print?",
        options: ["5", "15", "10", "Compilation error"],
        answerIndex: 0,
        explanation: "x is a copy of num's value; reassigning x inside modify never touches num.",
      },
      {
        question: "Why doesn't reassigning a method parameter (e.g. x = x + 10) ever affect the caller's variable?",
        options: [
          "Reassigning a parameter only changes what the local copy of the value points to, not the caller's variable",
          "Because Java variables are all implicitly final",
          "Because Java passes everything by deep copy",
          "It does affect the caller as of recent Java versions",
        ],
        answerIndex: 0,
        explanation: "The parameter is always a local copy, of a primitive value, or of a reference value, so rebinding it is purely local.",
      },
      {
        question: "When you pass an int to a method in Java, what exactly gets copied into the parameter?",
        options: [
          "The int's value itself",
          "A pointer to the int's memory location",
          "Nothing, the method reads the caller's variable directly",
          "A string representation of the int",
        ],
        answerIndex: 0,
        explanation: "Primitives are copied by their raw value, there's no indirection involved.",
      },
      {
        question: "True or false: because Java is \"pass by value\", passing a large array to a method copies the entire array's contents each time.",
        options: [
          "False, only the array's reference value is copied, not its contents",
          "True, the whole array is duplicated on every call",
          "True, but only for arrays larger than 100 elements",
          "False, arrays are never passed to methods in Java",
        ],
        answerIndex: 0,
        explanation: "For arrays (and all objects), Java copies the reference value, a small fixed-size handle, never the underlying data itself.",
      },
      {
        question: "What is copied when an object reference is passed as a method argument in Java?",
        options: [
          "The reference value (conceptually like an address), not the object it points to",
          "A full clone of the object",
          "Nothing is copied",
          "Only the object's class name",
        ],
        answerIndex: 0,
        explanation: "Java always copies a value for its parameters, for object-typed parameters, that value happens to be a reference.",
      },
    ],
    python: [
      {
        question: "What does Python actually pass to a function when you call modify(num)?",
        options: [
          "A reference to the same object num currently points to (the object itself isn't copied)",
          "A full deep copy of num",
          "A C-style memory address that must be dereferenced",
          "Nothing, Python functions can only read global variables",
        ],
        answerIndex: 0,
        explanation: "Python passes object references by value, the function's parameter starts out pointing at the very same object as the caller's variable.",
      },
      {
        question: "After modify(num) runs in the code above (x = x + 10 inside modify), what does print(num) output?",
        options: ["5", "15", "10", "None"],
        answerIndex: 0,
        explanation: "x = x + 10 creates a new int object and rebinds the local name x to it; the name num outside still points to the original object 5.",
      },
      {
        question: "Why does Python's integer passing effectively behave like \"by value\" from the caller's perspective, even though a reference is technically passed?",
        options: [
          "Ints are immutable, so nothing the function does can alter the object the caller's name points to",
          "Python secretly copies every integer before passing it",
          "Integers are stored on the stack, not the heap",
          "It doesn't, Python ints are always mutable",
        ],
        answerIndex: 0,
        explanation: "Since int objects can't be changed in place, the only thing a function can do is rebind its own local name, the caller's binding is unaffected either way.",
      },
      {
        question: "True or false: in Python, every function call deep-copies the full value of every argument, duplicating the object itself.",
        options: [
          "False, only a reference to the existing object is passed, never a copy",
          "True, Python always duplicates arguments",
          "True, but only for numbers",
          "False, Python passes nothing at all, functions read globals",
        ],
        answerIndex: 0,
        explanation: "Python passes the object reference itself; no copying of the object's data happens at the call.",
      },
      {
        question: "If you pass an immutable object (like an int or a string) to a function in Python, can the function make the caller see a different value through reassignment alone?",
        options: [
          "No, reassigning the local parameter name never changes what the caller's name points to",
          "Yes, reassignment inside the function always propagates back",
          "Only if the object is a string, not an int",
          "Only inside a class method",
        ],
        answerIndex: 0,
        explanation: "Reassigning a parameter just points the local name at a (possibly new) object, it never reaches back into the caller's own binding.",
      },
      {
        question: "What happens to the int object 5 in memory when modify(num) executes x = x + 10?",
        options: [
          "A brand-new int object 15 is created; the original object 5 that num references is left untouched",
          "The object 5 is mutated in place to become 15",
          "The object 5 is deleted immediately",
          "Both num and x become 15",
        ],
        answerIndex: 0,
        explanation: "Integers are immutable in Python, \"modifying\" one always means creating a new object rather than changing the existing one.",
      },
    ],
  },

  match: {
    c: [
      { id: "byvalue", term: "Call by value", definition: "The function receives a copy of the argument's value" },
      { id: "localcopy", term: "Local copy", definition: "The independent copy of an argument that a by-value parameter holds" },
      { id: "stackframe", term: "Stack frame", definition: "The memory region holding a function's own local variables, separate from its caller's" },
      { id: "argument", term: "Argument", definition: "The value supplied at the call site, copied into the parameter" },
      { id: "parameter", term: "Parameter", definition: "A function's local variable that receives a copy of the argument's value" },
    ],
    cpp: [
      { id: "byvalue", term: "Call by value", definition: "The function receives a copy of the argument's value" },
      { id: "localcopy", term: "Local copy", definition: "The independent copy of an argument a by-value parameter holds" },
      { id: "argument", term: "Argument", definition: "The value supplied at the call site, copied into the parameter" },
      { id: "parameter", term: "Parameter", definition: "A function's local variable that receives a copy of the argument's value" },
      { id: "copyctor", term: "Copy constructor", definition: "Invoked implicitly when a class-type object is passed by value" },
    ],
    java: [
      { id: "byvalue", term: "Pass by value", definition: "Java's only parameter-passing mode, always copies a value, even for object references" },
      { id: "reassign", term: "Reassigning a parameter", definition: "Only changes what the local copy points to, never affects the caller's variable" },
      { id: "primitive", term: "Primitive type (int, etc.)", definition: "Passed as a direct copy of its value, never shared with the caller" },
      { id: "argument", term: "Argument", definition: "The value supplied at the call site, copied into the parameter" },
      { id: "parameter", term: "Parameter", definition: "A method's local variable that receives a copy of the argument's value" },
    ],
    python: [
      { id: "byvalue", term: "Pass object reference by value", definition: "Python's parameter model, the function gets a reference to the same object, but reassigning it doesn't affect the caller" },
      { id: "immutable", term: "Immutable object (e.g. int, str)", definition: "Cannot be changed in place, any 'modification' creates a new object" },
      { id: "rebind", term: "Rebinding a name", definition: "Pointing a local variable name at a new object, does not affect other names pointing at the old object" },
      { id: "argument", term: "Argument", definition: "The object supplied at the call site, referenced by the parameter" },
      { id: "parameter", term: "Parameter", definition: "A function's local name that starts out referencing the same object as the argument" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "This demo passes a single int to a function and does a constant amount of work: one assignment, one function call, one addition, one print. Copying a value by default doesn't scale with any input, there's no loop and no data structure that grows, so the call runs in constant time and constant extra memory regardless of input.",
    proof: `Let n denote the size of an input, if one existed, this program takes none,
so the argument holds for any n.

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
main() executes a fixed number of steps:
  1 assignment (num = 5)
  1 function call (modify(num))
  1 arithmetic operation inside modify (x = x + 10)
  1 print statement
So T(n) = k for every n, where k is a small constant (k = 4 here) independent
of n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the extra memory used beyond any input.
Calling modify(num) pushes exactly one additional stack frame holding a
single parameter (a copy of the value), a fixed-size frame regardless of n.
No data structure that scales with n is ever allocated.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: copying a value by default costs a fixed, small amount of
work per call, the real cost to watch for is copying a LARGE value (a big
struct, a long string) by value repeatedly, which is still O(1) per call but
with a much larger constant factor than copying a single int.`,
  },
};
