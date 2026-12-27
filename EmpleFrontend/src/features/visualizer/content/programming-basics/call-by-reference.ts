import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const callByReferenceContent: TopicContent = {
  fileName: {
    c: "call_by_reference.c",
    cpp: "call_by_reference.cpp",
    java: "Main.java",
    python: "call_by_reference.py",
  },

  code: {
    c: `#include <stdio.h>

void modify(int *x) {
    *x = *x + 10;
}

int main() {
    int num = 5;
    modify(&num);
    printf("%d\\n", num);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

void modify(int &x) {
    x = x + 10;
}

int main() {
    int num = 5;
    modify(num);
    cout << num << endl;
    return 0;
}`,
    java: `public class Main {
    static void modify(int[] arr) {
        arr[0] = arr[0] + 10;
    }

    public static void main(String[] args) {
        int[] arr = {5};
        modify(arr);
        System.out.println(arr[0]);
    }
}`,
    python: `def modify(lst):
    lst[0] = lst[0] + 10

my_list = [5]
modify(my_list)
print(my_list[0])`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_reference.c is written using <stdio.h>, the C standard library header for input/output.",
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
        stageLabel: "Call modify(&num)",
        detail: "&num passes the memory ADDRESS of num, not a copy of its value, into modify's pointer parameter x.",
        line: 9,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "&num", kind: "pointer", note: "points to num" },
        ],
      },
      {
        stageLabel: "Mutate through the pointer",
        detail: "*x = *x + 10 dereferences the pointer to write directly into num's own memory. This DOES change num, unlike a plain int parameter, x here holds num's address, not a copy of its value.",
        line: 4,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "15", kind: "value" },
          { id: "modify.x", name: "x", scope: "modify()", value: "&num", kind: "pointer", note: "wrote through to num" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "num is now 15, modify() wrote directly into num's memory through the pointer it was given.",
        line: 10,
        output: "15",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 11,
        output: "15",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 12,
        output: "15",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_reference.cpp is written using <iostream>, which provides cout for console output.",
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
        detail: "No & needed at the call site, modify's parameter type int &x already makes x an alias for num automatically, just by calling modify(num) normally.",
        line: 10,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "5", kind: "alias", note: "same memory as x" },
          { id: "modify.x", name: "x", scope: "modify()", value: "5", kind: "alias", note: "same memory as num" },
        ],
      },
      {
        stageLabel: "Mutate through the reference",
        detail: "x = x + 10 writes through the alias directly into num itself, x and num are the same variable under two different names, so this DOES change num.",
        line: 5,
        boxes: [
          { id: "main.num", name: "num", scope: "main()", value: "15", kind: "alias", note: "same memory as x" },
          { id: "modify.x", name: "x", scope: "modify()", value: "15", kind: "alias", note: "same memory as num" },
        ],
      },
      {
        stageLabel: "Print num",
        detail: "cout << num now prints 15, the reference parameter let modify() reach back into main()'s num directly.",
        line: 11,
        output: "15",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "Return 0 (Success)",
        detail: "return 0; hands control back to the OS, reporting a successful exit code.",
        line: 12,
        output: "15",
        boxes: [{ id: "main.num", name: "num", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The closing } marks the end of main(), there's no more code left to run.",
        line: 13,
        output: "15",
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
        stageLabel: "Declare arr",
        detail: "arr is declared as a 1-element array holding 5.",
        line: 7,
        boxes: [{ id: "main.arr", name: "arr[0]", scope: "main()", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(arr)",
        detail: "Java copies the REFERENCE VALUE stored in arr (the array's address) into modify's parameter, but that copied reference still points at the very same array object in memory.",
        line: 8,
        boxes: [
          { id: "main.arr", name: "arr[0]", scope: "main()", value: "5", kind: "alias", note: "same array object as arr" },
          { id: "modify.arr", name: "arr[0]", scope: "modify()", value: "5", kind: "alias", note: "same array object as main's arr" },
        ],
      },
      {
        stageLabel: "Mutate the shared array",
        detail: "arr[0] = arr[0] + 10 changes the array object itself, which both the caller's arr and modify's parameter point to. This is mutation through a shared reference, not true call-by-reference, reassigning the parameter instead (e.g. arr = new int[5];) would NOT have affected the caller.",
        line: 3,
        boxes: [
          { id: "main.arr", name: "arr[0]", scope: "main()", value: "15", kind: "alias", note: "same array object as arr" },
          { id: "modify.arr", name: "arr[0]", scope: "modify()", value: "15", kind: "alias", note: "same array object as main's arr" },
        ],
      },
      {
        stageLabel: "Print arr[0]",
        detail: "arr[0] is now 15, the caller sees the mutation because both names pointed at the same array object.",
        line: 9,
        output: "15",
        boxes: [{ id: "main.arr", name: "arr[0]", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "End of main()",
        detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.",
        line: 10,
        output: "15",
        boxes: [{ id: "main.arr", name: "arr[0]", scope: "main()", value: "15", kind: "value" }],
      },
      {
        stageLabel: "End of Program",
        detail: "The final } closes the Main class itself, the whole file ends here.",
        line: 11,
        output: "15",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "call_by_reference.py is written. The modify function is defined first, before any of the script's top-level code runs.",
        line: 1,
      },
      {
        stageLabel: "Declare my_list",
        detail: "my_list is bound to a brand-new list object containing [5].",
        line: 4,
        boxes: [{ id: "main.list", name: "my_list[0]", scope: "module", value: "5", kind: "value" }],
      },
      {
        stageLabel: "Call modify(my_list)",
        detail: "Python passes the object reference itself by value: lst inside modify starts out pointing at the exact same list object my_list points to.",
        line: 5,
        boxes: [
          { id: "main.list", name: "my_list[0]", scope: "module", value: "5", kind: "alias", note: "same list object as lst" },
          { id: "modify.list", name: "lst[0]", scope: "modify()", value: "5", kind: "alias", note: "same list object as my_list" },
        ],
      },
      {
        stageLabel: "Mutate the shared list",
        detail: "lst[0] = lst[0] + 10 mutates the list object IN PLACE. Since lst and my_list point to the same object, this change IS visible outside the function, contrast this with an immutable int, where x = x + 10 would just rebind the local name instead of touching anything shared.",
        line: 2,
        boxes: [
          { id: "main.list", name: "my_list[0]", scope: "module", value: "15", kind: "alias", note: "same list object as lst" },
          { id: "modify.list", name: "lst[0]", scope: "modify()", value: "15", kind: "alias", note: "same list object as my_list" },
        ],
      },
      {
        stageLabel: "Print my_list[0]",
        detail: "my_list[0] is now 15, the caller sees the mutation because both names pointed at the same list object.",
        line: 6,
        output: "15",
        boxes: [{ id: "main.list", name: "my_list[0]", scope: "module", value: "15", kind: "value" }],
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "What does &num give you in C?",
        options: [
          "The memory address of num",
          "A copy of num's current value",
          "num's value doubled",
          "A new pointer variable that must be declared separately first",
        ],
        answerIndex: 0,
        explanation: "& is the address-of operator, it produces the memory address where num is stored.",
      },
      {
        question: "In `void modify(int *x)`, what does the parameter x actually hold?",
        options: [
          "A copy of an int value",
          "A memory address (a pointer), not an int value itself",
          "A reference, exactly like in C++",
          "Nothing until it's explicitly initialized",
        ],
        answerIndex: 1,
        explanation: "x is declared as int *, so it stores an address, not a value, here, the address of num.",
      },
      {
        question: "What does *x do inside modify()?",
        options: [
          "Multiplies x by something",
          "Dereferences the pointer, accesses or writes the int value stored at that address",
          "Declares a new pointer named x",
          "Compares x to null",
        ],
        answerIndex: 1,
        explanation: "The unary * operator dereferences a pointer, letting you read or write the value it points to.",
      },
      {
        question: "After modify(&num) runs in this program, what does printf print for num?",
        options: ["5", "15", "10", "An address, since num is now a pointer"],
        answerIndex: 1,
        explanation: "modify wrote through the pointer directly into num's memory, so num becomes 15.",
      },
      {
        question: "Why do you need & at the call site but * inside the function body?",
        options: [
          "& takes a variable's address to pass in; * dereferences that address to read/write the pointed-to value, they're inverse operations",
          "They're interchangeable and either works everywhere",
          "& is only used for arrays, * is only used for integers",
          "It's an arbitrary convention with no underlying reason",
        ],
        answerIndex: 0,
        explanation: "& produces an address from a variable; * goes the other direction, producing a value from an address.",
      },
      {
        question: "What happens if you call modify(num) instead of modify(&num) here?",
        options: [
          "It works exactly the same way",
          "A compile error, modify expects an int*, not a plain int",
          "num is passed by value instead, silently",
          "C automatically inserts the & for you",
        ],
        answerIndex: 1,
        explanation: "The parameter type int* only accepts an address; passing a plain int is a type mismatch.",
      },
    ],
    cpp: [
      {
        question: "What does `void modify(int &x)` make x?",
        options: [
          "A brand-new independent variable",
          "An alias for the caller's variable, not a copy",
          "A pointer that must be dereferenced with *",
          "A constant that can never change",
        ],
        answerIndex: 1,
        explanation: "A reference parameter is another name for the same variable, not a separate copy.",
      },
      {
        question: "Why doesn't the call site need modify(&num) in C++, unlike C's pointer version?",
        options: [
          "C++ ignores the & entirely",
          "The & belongs in the PARAMETER declaration, not the call, calling modify(num) is already enough to bind the reference",
          "C++ requires *num instead",
          "References only work with global variables",
        ],
        answerIndex: 1,
        explanation: "Once a parameter is declared as int &x, an ordinary call like modify(num) automatically binds x to num.",
      },
      {
        question: "After modify(num) runs in the code shown, what does cout print?",
        options: ["5", "15", "10", "A memory address"],
        answerIndex: 1,
        explanation: "x is an alias for num, so x = x + 10 changes num itself to 15.",
      },
      {
        question: "Compared to C's pointer version, what does C++'s reference parameter avoid inside the function body?",
        options: [
          "Nothing, the syntax is identical",
          "The need for * to dereference, you write x directly, as if it were a normal variable",
          "The need to return a value",
          "The need for a function at all",
        ],
        answerIndex: 1,
        explanation: "Inside modify, x is used like a plain variable, no *x, even though it aliases num.",
      },
      {
        question: "What's a common bug category that C++ references eliminate compared to C pointers?",
        options: [
          "Forgetting & at the call site or * inside the function, or accidentally dereferencing a null/dangling pointer",
          "Integer overflow",
          "Missing semicolons",
          "Off-by-one loop errors",
        ],
        answerIndex: 0,
        explanation: "References can't be null and need no explicit address-of/dereference syntax, removing a whole class of pointer mistakes.",
      },
      {
        question: "Once a C++ reference is bound to a variable, can it later be made to refer to a different variable instead?",
        options: [
          "Yes, by simple reassignment",
          "No, a reference is bound to one variable for its entire lifetime",
          "Only with a special `rebind` keyword",
          "Only for reference parameters, not local references",
        ],
        answerIndex: 1,
        explanation: "Unlike a pointer, a C++ reference cannot be reseated after initialization, it's permanently an alias for what it was bound to.",
      },
    ],
    java: [
      {
        question: "What is actually copied into modify's parameter arr?",
        options: [
          "A full copy of the array's elements",
          "The reference VALUE, the array's address, not the array itself",
          "Nothing; Java passes arrays by true reference",
          "A serialized version of the array",
        ],
        answerIndex: 1,
        explanation: "Java always passes by value; for an array/object parameter, the value copied is the reference (address), still pointing at the same array.",
      },
      {
        question: "After modify(arr) runs in the code shown, what does System.out.println(arr[0]) print?",
        options: ["5", "15", "10", "A NullPointerException"],
        answerIndex: 1,
        explanation: "modify mutated the shared array object in place, so arr[0] is 15 for the caller too.",
      },
      {
        question: "Why isn't this true call-by-reference like C++'s &?",
        options: [
          "Because reassigning the parameter itself (e.g. arr = new int[5];) would NOT affect the caller's arr, only mutating the shared object does",
          "It actually is identical to C++ references",
          "Because Java doesn't allow arrays as parameters",
          "Because arrays are primitives in Java",
        ],
        answerIndex: 0,
        explanation: "A true reference parameter would let reassignment propagate too; Java's shared-reference mutation only works for in-place changes.",
      },
      {
        question: "If modify instead did `arr = new int[]{100};` (reassigning, not mutating index 0), what would the caller see?",
        options: [
          "The caller's array becomes {100}",
          "The caller's original array is unchanged, reassigning the local parameter doesn't propagate",
          "A compile-time error",
          "The caller's array becomes empty",
        ],
        answerIndex: 1,
        explanation: "Reassigning arr only changes what the local copy of the reference points to, never the caller's variable.",
      },
      {
        question: "Does Java have any true reference parameters, like C++'s &?",
        options: [
          "Yes, for all object types",
          "No, Java only ever passes by value, for both primitives and object references",
          "Yes, but only for arrays",
          "Yes, if the parameter is marked `ref`",
        ],
        answerIndex: 1,
        explanation: "Java has no reference-parameter syntax at all; what looks like reference behavior is really shared-object mutation.",
      },
      {
        question: "What's the general rule for when a caller sees a change made inside a Java method?",
        options: [
          "Only when an existing shared object is mutated in place, never when a parameter is merely reassigned",
          "Always, for every parameter type",
          "Only for primitive types",
          "Never, Java methods can't affect the caller at all",
        ],
        answerIndex: 0,
        explanation: "In-place mutation of a shared object is visible outside; reassigning the local reference variable never is.",
      },
    ],
    python: [
      {
        question: "What does Python pass when you call modify(my_list)?",
        options: [
          "A reference to the same list object, by value",
          "A full deep copy of the list",
          "A C-style memory address you must dereference",
          "Nothing, Python functions can't receive lists",
        ],
        answerIndex: 0,
        explanation: "Python's parameter passing is 'pass object reference by value', lst and my_list point at the same object.",
      },
      {
        question: "After modify(my_list) runs here, what does print(my_list[0]) output?",
        options: ["5", "15", "10", "None"],
        answerIndex: 1,
        explanation: "lst[0] = lst[0] + 10 mutates the shared list object in place, so my_list[0] becomes 15 too.",
      },
      {
        question: "Why does this behave differently from the int example in the Call by Value topic?",
        options: [
          "Lists are mutable, so they can be changed in place; ints are immutable, so 'changing' one actually creates a new object and rebinds a name",
          "Lists are passed by true reference while ints are passed by value, a special case",
          "There's no real difference; both always change the caller's variable",
          "Python treats numbers and lists identically",
        ],
        answerIndex: 0,
        explanation: "The mutable/immutable distinction, not a different parameter-passing mechanism, is what explains the different outcomes.",
      },
      {
        question: "If modify instead did `lst = [100]` (reassignment, not index mutation), what would happen to my_list?",
        options: [
          "my_list becomes [100] too",
          "my_list is unchanged, reassigning the local name lst doesn't affect my_list",
          "A TypeError is raised",
          "Python raises a NameError",
        ],
        answerIndex: 1,
        explanation: "Reassigning lst just points the local name at a brand-new list; my_list still points at the original object.",
      },
      {
        question: "What's the general rule for when a Python function call affects the caller's variable?",
        options: [
          "Only when a shared MUTABLE object is mutated in place, never when a parameter name is merely rebound",
          "Always, for every type",
          "Only for strings",
          "Never, Python has no way to affect a caller's variable",
        ],
        answerIndex: 0,
        explanation: "Mutation of a shared mutable object is visible to the caller; rebinding a local name is purely local.",
      },
      {
        question: "Is a call to list.append() a mutation or a rebinding?",
        options: [
          "A mutation, it changes the existing list object in place",
          "A rebinding, it creates a new list and points the name at it",
          "Neither, append() has no effect on the object",
          "It depends on the list's length",
        ],
        answerIndex: 0,
        explanation: "append() modifies the list object itself, which is why its effect is visible through every name that shares that object.",
      },
    ],
  },

  match: {
    c: [
      { id: "addressof", term: "& (address-of)", definition: "Gets the memory address of a variable, e.g. &num" },
      { id: "deref", term: "* (dereference)", definition: "Accesses or writes the value a pointer points to" },
      { id: "pointer", term: "Pointer", definition: "A variable that holds a memory address" },
      { id: "pointerparam", term: "Pointer parameter (int *x)", definition: "A function parameter that receives an address, enabling reference-like behavior" },
      { id: "callbyref", term: "Call by reference", definition: "Passing a variable so the function can modify the caller's original copy" },
      { id: "noreftype", term: "No native reference type", definition: "C has no reference type, pointers are the only way to achieve reference-like behavior" },
    ],
    cpp: [
      { id: "refparam", term: "Reference parameter (&)", definition: "An alias for the caller's variable, declared in the parameter list" },
      { id: "nocallsyntax", term: "No special call-site syntax", definition: "Calling a function with a reference parameter looks like an ordinary call, no & needed" },
      { id: "alias", term: "Alias", definition: "Another name for the same variable, not a separate copy" },
      { id: "boundforever", term: "Reference binding", definition: "A C++ reference is bound to one variable for its entire lifetime and cannot be reseated" },
      { id: "callbyref", term: "Call by reference", definition: "Passing a variable so the function can modify the caller's original copy" },
      { id: "pointer", term: "Pointer (*)", definition: "C++ still supports C-style pointers as an alternative to references" },
    ],
    java: [
      { id: "refvalue", term: "Reference value", definition: "The object's address, copied by value into an object-typed parameter" },
      { id: "sharedobj", term: "Shared object", definition: "The one array/object that both the caller's variable and the parameter point to" },
      { id: "mutation", term: "Mutation", definition: "Changing a shared object's contents in place, visible to the caller" },
      { id: "reassign", term: "Reassigning a parameter", definition: "Only changes what the local copy of the reference points to, never affects the caller" },
      { id: "notrueref", term: "No true call-by-reference", definition: "Java always passes by value, even for object references" },
      { id: "arraytype", term: "int[] (array type)", definition: "A mutable object type commonly used to demonstrate shared-reference mutation" },
    ],
    python: [
      { id: "sharedref", term: "Shared object reference", definition: "The function parameter starts out pointing at the exact same object as the caller's variable" },
      { id: "mutable", term: "Mutable object (e.g. list)", definition: "Can be changed in place, mutations are visible to the caller" },
      { id: "rebind", term: "Rebinding", definition: "Pointing a local name at a new object, does not affect the caller's variable" },
      { id: "mutate", term: "Mutating in place", definition: "Changing an existing object's contents, e.g. lst[0] = ... or lst.append(...)" },
      { id: "immutablecontrast", term: "Immutable object (e.g. int)", definition: "Cannot be mutated, any 'change' actually rebinds a name to a new object instead" },
      { id: "noreftype", term: "No reference/pointer syntax", definition: "Python has no & or * operators, all variables are just names bound to objects" },
    ],
  },

  complexity: {
    time: "O(1)",
    space: "O(1)",
    explanation:
      "This demo passes one value or reference into a function and does a constant amount of work: one declaration, one call, one mutation, one print. Whether that mutation reaches back into the caller depends on what was passed, an address, an alias, or a shared object reference, not on how much work happens. There's no loop and no data structure that grows, so the whole program runs in constant time and constant extra memory regardless of input.",
    proof: `Let n denote the size of an input, if one existed, this program takes none,
so the argument holds for any n.

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
main() executes a fixed number of steps: 1 declaration, 1 function call,
1 mutation through a pointer/reference/shared object inside that call, and
1 print statement. So T(n) = k for every n, where k is a small constant
(k = 4 here) independent of n.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = 1, c = k, n0 = 0:
  T(n) = k = k * 1 = c * g(n)  for all n >= 0.
The inequality holds for every n, so T(n) = O(1). QED.

Space complexity
-----------------
Let S(n) be the extra memory used beyond any input.
Calling modify() pushes exactly one additional stack frame holding a single
parameter, a pointer, a reference, or a copied reference value, a
fixed-size frame regardless of n. No data structure that scales with n is
ever allocated.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: passing an address or alias instead of a copy changes
WHAT a function can reach, the caller's own memory instead of a private
copy, not HOW MUCH work scales with input size. Reference semantics are
about correctness and aliasing, not asymptotic complexity.`,
  },
};
