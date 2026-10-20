import type { LearnInfo } from "@/lib/engine/types";

export const pointersLearnInfo: LearnInfo = {
  whatIsIt:
    "A pointer is a variable whose value is a memory address — instead of holding data directly, it holds the location where that data lives.",
  whyUseful:
    "Pointers let a function modify the caller's data (true call-by-reference), let large structures be passed around without copying them, and are the foundation linked lists, trees, and graphs are built on.",
  howItWorks: [
    "Declaring `int* pointer` creates a variable that can hold the address of an int.",
    "The address-of operator `&variable` produces the address where variable lives.",
    "The dereference operator `*pointer` follows the address to read or write the value stored there.",
    "Writing through a pointer (`*pointer = 100`) changes the original variable, because they refer to the same memory.",
  ],
  limitations: [
    "Java and Python deliberately hide raw memory addresses from the programmer — there is no `&`/`*` syntax in either language, and no way to read, print, or write through a real address. The Code panel's Java/Python snippets say so explicitly rather than faking pointer behavior.",
    "A pointer to memory that's been freed or gone out of scope (a 'dangling pointer') is a classic source of bugs in C/C++.",
  ],
};
