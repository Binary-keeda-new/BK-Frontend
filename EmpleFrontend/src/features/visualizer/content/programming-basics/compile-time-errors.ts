import type { TopicContent } from "@/features/visualizer/lib/content-types";

export const compileTimeErrorsContent: TopicContent = {
  fileName: {
    c: "compile_time.c",
    cpp: "compile_time.cpp",
    java: "Main.java",
    python: "compile_time.py",
  },

  code: {
    c: `#include <stdio.h>

int main() {
    int x = 5
    printf("%d\\n", x);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int x = 5
    cout << x << endl;
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int x = 5
        System.out.println(x);
    }
}`,
    python: `x = 5
if x > 0
    print(x)`,
  },

  pipeline: {
    c: [
      {
        stageLabel: "Write Source Code",
        detail: "compile_time.c is written using <stdio.h>. Let's see what gcc makes of it.",
        line: 1,
      },
      {
        stageLabel: "Compile Fails",
        detail:
          "Line 4 is missing the semicolon that ends a declaration. gcc can see this purely by reading the text, it never has to run a single instruction to know the grammar is broken. That's what makes it a compile-time error: it's caught before execution even begins.",
        line: 4,
        output:
          "compile_time.c: In function 'main':\ncompile_time.c:5:5: error: expected ';' before 'printf'\n    5 |     printf(\"%d\\n\", x);\n      |     ^~~~~~",
      },
    ],
    cpp: [
      {
        stageLabel: "Write Source Code",
        detail: "compile_time.cpp is written using <iostream>. Let's see what g++ makes of it.",
        line: 1,
      },
      {
        stageLabel: "Compile Fails",
        detail:
          "Line 5 is missing the semicolon that ends a declaration. Like gcc, g++ parses the file's grammar before generating any code, an invalid statement boundary is rejected immediately, with no part of the program ever executing.",
        line: 5,
        output:
          "compile_time.cpp: In function 'int main()':\ncompile_time.cpp:6:5: error: expected ';' before 'cout'\n    6 |     cout << x << endl;\n      |     ^~~~",
      },
    ],
    java: [
      {
        stageLabel: "Write Source Code",
        detail: "Main.java is written. Let's see what javac makes of it.",
        line: 1,
      },
      {
        stageLabel: "Compile Fails",
        detail:
          "Line 3 is missing its terminating semicolon. javac's parser requires one at the end of every statement as part of Java's grammar, it rejects the file while building the syntax tree, long before Main.class could ever exist, let alone run.",
        line: 3,
        output: "Main.java:3: error: ';' expected\n        int x = 5\n                 ^\n1 error",
      },
    ],
    python: [
      {
        stageLabel: "Write Source Code",
        detail: "compile_time.py is written. Let's see what the Python parser makes of it.",
        line: 1,
      },
      {
        stageLabel: "Parse Fails",
        detail:
          "Python has no semicolons, but it does require a colon to mark the start of an if-block. Line 2 is missing it. The parser detects this purely from the file's structure, before a single line of the script is actually executed, Python's equivalent of a compile-time error.",
        line: 2,
        output: '  File "compile_time.py", line 2\n    if x > 0\n            ^\nSyntaxError: expected \':\'',
      },
    ],
  },

  quiz: {
    c: [
      {
        question: "Why is a missing semicolon a compile-time error rather than a runtime one?",
        options: [
          "gcc can see the grammar is broken just by reading the text, before any code runs",
          "It only matters once x holds a specific value",
          "C doesn't actually require semicolons",
          "It depends on the operating system",
        ],
        answerIndex: 0,
        explanation:
          "Compile-time errors are detected by static analysis of the source text itself, no execution is needed to know a declaration is malformed.",
      },
      {
        question: "Which of these is caught by gcc at compile time?",
        options: [
          "Dividing an int by a variable that happens to be 0",
          "Mismatched braces `{ }`",
          "Reading uninitialized memory",
          "A null pointer dereference",
        ],
        answerIndex: 1,
        explanation:
          "Mismatched braces break the file's structure, gcc cannot even finish parsing it, so this is rejected immediately, unlike the other options which depend on runtime values.",
      },
      {
        question: "Calling a function with the wrong number of arguments, when a prototype is already declared, is:",
        options: [
          "A compile-time error, gcc checks the call against the prototype",
          "A runtime error, discovered only when the function is called",
          "Silently ignored; extra/missing arguments are padded with zero",
          "Only a warning, never an error",
        ],
        answerIndex: 0,
        explanation:
          "With a visible prototype, gcc statically compares every call site's argument count and types against the declaration and rejects a mismatch during compilation.",
      },
      {
        question: "Using a variable that was never declared (or is misspelled) causes:",
        options: [
          "A compile-time error, the compiler has no declaration to resolve the name against",
          "A runtime crash the first time the variable is used",
          "C automatically declares it as an int set to 0",
          "A linker error only",
        ],
        answerIndex: 0,
        explanation:
          "Name resolution happens during compilation; an identifier with no matching declaration in scope is rejected before the file can even finish compiling.",
      },
      {
        question: "What's the modern (C99+) consequence of calling a function like printf() without #include <stdio.h>?",
        options: [
          "It links fine but crashes at runtime",
          "A compile-time error: an implicit declaration of a function is invalid in C99 and later",
          "gcc silently assumes the correct signature",
          "Nothing, headers are optional in C",
        ],
        answerIndex: 1,
        explanation:
          "Older C allowed implicit function declarations, but C99 and later standards make calling an undeclared function a compile-time error.",
      },
      {
        question: "An unmatched opening parenthesis `(` in an expression is:",
        options: [
          "A runtime error",
          "A compile-time syntax error, the expression can't be parsed",
          "Automatically closed by gcc",
          "Ignored, treated as a no-op",
        ],
        answerIndex: 1,
        explanation:
          "Parentheses must balance for an expression to have valid grammar; gcc's parser rejects the file if they don't, before any code generation happens.",
      },
      {
        question: "Trying to assign directly to an array name, e.g. `arr = other_arr;` where `arr` is `int arr[5]`, causes:",
        options: [
          "A silent element-by-element copy",
          "A compile-time error, array names are not assignable lvalues in C",
          "A runtime segmentation fault",
          "It compiles but does nothing",
        ],
        answerIndex: 1,
        explanation:
          "C arrays decay to pointers in most expressions but are not themselves assignable; gcc flags this as a type error during compilation.",
      },
      {
        question: "A function declared `int add(int, int);` but defined nowhere in the program causes:",
        options: [
          "A compile-time error",
          "A linker error, 'undefined reference to add', found after compiling, while building the executable",
          "A runtime error only if add() is called",
          "gcc silently removes the call",
        ],
        answerIndex: 1,
        explanation:
          "The declaration alone satisfies the compiler (it just promises add exists somewhere); the linker is what later fails to find its actual machine code when assembling the final executable, a distinct stage from compilation, but still well before the program runs.",
      },
      {
        question: "Which pairing is correct?",
        options: [
          "Division by zero, compile-time",
          "Missing semicolon, compile-time",
          "Segmentation fault, compile-time",
          "Stack overflow, compile-time",
        ],
        answerIndex: 1,
        explanation:
          "Only a missing semicolon is detectable from the source text alone; the other three all depend on what happens while the program is actually running.",
      },
      {
        question: "What's the defining trait every compile-time error shares?",
        options: [
          "It only happens on Linux",
          "It's detectable from the source code's structure alone, without executing any of it",
          "It always involves a crash",
          "It can be fixed by the user at runtime",
        ],
        answerIndex: 1,
        explanation:
          "Compile-time errors are static: the compiler/parser can prove something is wrong just by analyzing the text, so the program is rejected before execution ever starts.",
      },
    ],
    cpp: [
      {
        question: "Why is a missing semicolon a compile-time error rather than a runtime one?",
        options: [
          "g++ can see the grammar is broken just by reading the text, before any code runs",
          "It only matters once x holds a specific value",
          "C++ doesn't actually require semicolons",
          "It depends on the operating system",
        ],
        answerIndex: 0,
        explanation:
          "Compile-time errors are found by static analysis of the source text, no execution is required to know a declaration is malformed.",
      },
      {
        question: "Passing a std::string where a function parameter expects an int (with no conversion defined) is:",
        options: [
          "A compile-time error, C++'s static type checker rejects the mismatch",
          "A runtime error, thrown as an exception",
          "Automatically converted",
          "Only a warning",
        ],
        answerIndex: 0,
        explanation:
          "C++ is statically typed: incompatible argument types with no valid conversion are rejected during compilation, before the program ever runs.",
      },
      {
        question: "Calling an overloaded function where no overload matches the given argument types causes:",
        options: [
          "A runtime crash when the call executes",
          "A compile-time error, overload resolution happens during compilation",
          "g++ picks the closest overload automatically, silently",
          "A linker error",
        ],
        answerIndex: 1,
        explanation:
          "Overload resolution is a compile-time process; if no candidate matches, g++ rejects the call outright before producing any code.",
      },
      {
        question: "Using std::cout without #include <iostream> causes:",
        options: [
          "A runtime crash the first time cout is used",
          "A compile-time error, the compiler has never seen a declaration for std::cout",
          "g++ automatically includes the right header",
          "Only a warning; the program still builds",
        ],
        answerIndex: 1,
        explanation:
          "Without the header, std::cout is an undeclared name as far as the compiler is concerned, so it rejects the file during compilation.",
      },
      {
        question: "Mismatched braces `{ }` in a C++ file cause:",
        options: [
          "A runtime crash on the first function call",
          "A compile-time (syntax) error, g++ cannot determine the file's structure",
          "A silent logic bug",
          "A linker-only error",
        ],
        answerIndex: 1,
        explanation:
          "Brace matching defines the file's block structure; an imbalance makes the file ungrammatical, which is caught while parsing, not while running.",
      },
      {
        question: "What's the difference between a compile-time error and a linker error, in terms of when each is found?",
        options: [
          "They're the same thing",
          "Compile-time errors are found translating each file; linker errors are found afterward, while combining object files into an executable, but both happen before the program runs",
          "Linker errors happen at runtime",
          "Compile-time errors happen after linking",
        ],
        answerIndex: 1,
        explanation:
          "Compilation translates each source file independently; linking is the subsequent step that resolves references between them into one executable, a declared-but-undefined function fails here, not during compilation, though still pre-execution.",
      },
      {
        question: "Which of these is checked at compile time in C++?",
        options: [
          "Whether a std::vector index is in bounds when using operator[]",
          "Whether a reference is bound to a valid object",
          "Whether the number and types of template arguments satisfy a template's constraints",
          "Whether a dynamically allocated pointer was freed",
        ],
        answerIndex: 2,
        explanation:
          "Template instantiation and constraint checking are compile-time processes; the other three can only be observed once the program is actually executing.",
      },
      {
        question: "A `const` variable that code tries to reassign later causes:",
        options: [
          "A silent no-op, the assignment is ignored",
          "A compile-time error, g++ enforces const-correctness statically",
          "A runtime exception",
          "Undefined behavior only, no error reported",
        ],
        answerIndex: 1,
        explanation:
          "const-correctness is checked entirely at compile time; attempting to modify a const object is rejected by the compiler before the program can be built.",
      },
      {
        question: "Which pairing is correct?",
        options: [
          "A missing #include for a used type, compile-time",
          "std::out_of_range from vector::at(), compile-time",
          "A dangling pointer dereference, compile-time",
          "A stack overflow from recursion, compile-time",
        ],
        answerIndex: 0,
        explanation:
          "A missing include leaves a name undeclared, which the compiler catches immediately; the other three are all runtime phenomena that depend on execution state.",
      },
      {
        question: "What's the defining trait every compile-time error shares?",
        options: [
          "It only happens with optimizations enabled",
          "It's detectable from the source code's structure/types alone, without executing any of it",
          "It always produces a crash dump",
          "It can only be fixed after the program starts running",
        ],
        answerIndex: 1,
        explanation:
          "Compile-time errors are static, the compiler proves something is wrong purely by analyzing the code, so the program never gets a chance to execute.",
      },
    ],
    java: [
      {
        question: "Why is a missing semicolon a compile-time error rather than a runtime one?",
        options: [
          "javac can see the grammar is broken just by reading the text, before any bytecode runs",
          "It only matters once x holds a specific value",
          "Java doesn't actually require semicolons",
          "It depends on the JVM version",
        ],
        answerIndex: 0,
        explanation:
          "Compile-time errors are found by javac's static parsing of the source text, Main.class is never even produced, so nothing runs.",
      },
      {
        question: "Returning a String from a method declared to return int is:",
        options: [
          "A compile-time error, javac's static type checker rejects the mismatch",
          "A runtime ClassCastException",
          "Automatically converted to an int",
          "Only a warning",
        ],
        answerIndex: 0,
        explanation:
          "Java's static type system checks method return types during compilation; a mismatch is rejected before Main.class can be generated.",
      },
      {
        question: "Trying to access a private field from outside its declaring class is:",
        options: [
          "A runtime IllegalAccessException",
          "A compile-time error, javac enforces access modifiers statically",
          "Silently allowed",
          "Only a problem for static fields",
        ],
        answerIndex: 1,
        explanation:
          "Access modifiers (private, protected, public) are enforced entirely at compile time by javac, not discovered later at runtime.",
      },
      {
        question: "A checked exception (like IOException) that is neither caught nor declared with `throws` causes:",
        options: [
          "A runtime crash only if that code path executes",
          "A compile-time error, javac requires checked exceptions to be handled or declared",
          "It's silently ignored",
          "A linker error",
        ],
        answerIndex: 1,
        explanation:
          "Java's checked-exception rule is enforced statically: javac won't compile code that can throw a checked exception without catching it or declaring it.",
      },
      {
        question: "What must the name of a public class match?",
        options: [
          "Nothing in particular",
          "The file name, mismatching them is a compile-time error",
          "The package name",
          "The first method's name",
        ],
        answerIndex: 1,
        explanation:
          "javac requires a public class's name to exactly match its .java file name; a mismatch is rejected during compilation.",
      },
      {
        question: "Calling a method with the wrong number or types of arguments (no matching overload) is:",
        options: [
          "A runtime NoSuchMethodException",
          "A compile-time error, javac resolves overloads statically",
          "Automatically coerced to the closest overload at runtime",
          "Silently allowed",
        ],
        answerIndex: 1,
        explanation:
          "Java resolves which overload a call binds to during compilation; if none match, javac rejects the call outright.",
      },
      {
        question: "Forgetting to initialize a local variable before using it causes:",
        options: [
          "A runtime NullPointerException",
          "A compile-time error, 'variable might not have been initialized'",
          "It defaults to 0/null automatically, like a field",
          "Only a warning",
        ],
        answerIndex: 1,
        explanation:
          "Unlike instance/static fields, Java requires local variables to be definitely assigned before use, and javac statically verifies this, rejecting the code if it can't prove it.",
      },
      {
        question: "A class declared to implement an interface but missing one of its required methods causes:",
        options: [
          "A runtime AbstractMethodError the first time it's called",
          "A compile-time error, javac verifies all interface methods are implemented",
          "The method is silently treated as a no-op",
          "A linker error",
        ],
        answerIndex: 1,
        explanation:
          "Interface contracts are checked statically; javac won't compile a concrete class that fails to implement all of an interface's abstract methods.",
      },
      {
        question: "Which pairing is correct?",
        options: [
          "Mismatched braces, compile-time",
          "NullPointerException, compile-time",
          "ArrayIndexOutOfBoundsException, compile-time",
          "StackOverflowError, compile-time",
        ],
        answerIndex: 0,
        explanation:
          "Mismatched braces break the file's grammar, caught by javac immediately; the other three are all unchecked exceptions/errors that only occur while the JVM is executing.",
      },
      {
        question: "What's the defining trait every compile-time error shares?",
        options: [
          "It only happens with certain JVM versions",
          "It's detectable from the source code's structure/types alone, without running any bytecode",
          "It always produces a stack trace",
          "The JVM reports it after main() starts",
        ],
        answerIndex: 1,
        explanation:
          "Compile-time errors are static, javac proves something is wrong purely from the source, so Main.class is never produced and nothing ever runs.",
      },
    ],
    python: [
      {
        question: "Why is the missing colon on line 2 a parse-time (compile-time) error rather than a runtime one?",
        options: [
          "The parser can see the if-statement's grammar is incomplete just by reading the text, before any line executes",
          "It only matters once x holds a specific value",
          "Python doesn't actually require colons",
          "It depends on the Python version installed",
        ],
        answerIndex: 0,
        explanation:
          "Python's parser builds a syntax tree before running anything; a missing colon makes that tree impossible to build, so the error is raised immediately, pre-execution.",
      },
      {
        question: "Inconsistent indentation (mixing tabs and spaces, or misaligned blocks) causes:",
        options: [
          "A runtime error, once that block executes",
          "An IndentationError, raised while parsing, before the script runs",
          "Python silently guesses the intended structure",
          "Only a warning",
        ],
        answerIndex: 1,
        explanation:
          "Indentation defines Python's block structure; the parser must resolve it to build the syntax tree, so inconsistent indentation is caught before any code executes.",
      },
      {
        question: "Which of these is Python's closest equivalent to a 'compile-time error' in C/Java?",
        options: [
          "A NameError from calling an undefined function",
          "A SyntaxError, raised while the parser reads the file",
          "A TypeError from adding incompatible types",
          "A ZeroDivisionError",
        ],
        answerIndex: 1,
        explanation:
          "SyntaxError is raised purely from the text's structure, before execution starts, the same moment C/Java's compile-time errors are raised. The other options all depend on what actually happens while running.",
      },
      {
        question: "Why doesn't Python catch `undefined_function()` the same way C/Java catch an undeclared variable?",
        options: [
          "Python has no concept of undefined names",
          "Python resolves names lazily, line by line, as the interpreter actually runs the script, not ahead of time",
          "Python always catches this before running",
          "It's a SyntaxError in Python too",
        ],
        answerIndex: 1,
        explanation:
          "Unlike statically-checked languages, Python doesn't verify that every name exists before running, it only discovers a missing name (NameError) the moment execution actually reaches that line.",
      },
      {
        question: "A mismatched/unbalanced parenthesis, e.g. `print('hi'` with no closing `)`, causes:",
        options: [
          "A runtime crash once that line executes",
          "A SyntaxError raised while parsing, often reported as 'unexpected EOF' or similar",
          "Python waits for you to add it interactively",
          "It's silently auto-closed",
        ],
        answerIndex: 1,
        explanation:
          "An unbalanced parenthesis leaves the expression's grammar incomplete, which the parser detects before the script can run at all.",
      },
      {
        question: "What happens if a `return` statement appears outside any function in Python?",
        options: [
          "A runtime error only when that line executes",
          "A SyntaxError: 'return' outside function, raised at parse time",
          "It's treated as exiting the whole script",
          "Nothing, it's ignored",
        ],
        answerIndex: 1,
        explanation:
          "Python's grammar restricts `return` to function bodies; the parser can verify this structurally without running anything, so it's a parse-time error.",
      },
      {
        question: "Using a Python keyword (like `class` or `def`) as a variable name causes:",
        options: [
          "A runtime NameError",
          "A SyntaxError, since keywords aren't valid identifiers in Python's grammar",
          "Python silently renames it",
          "Only a warning",
        ],
        answerIndex: 1,
        explanation:
          "Reserved keywords are excluded from the identifier grammar entirely, so using one as a variable name is rejected while parsing, before the script runs.",
      },
      {
        question: "A duplicate default argument or invalid function signature (e.g. a non-default argument after a default one) causes:",
        options: [
          "A runtime TypeError once the function is called",
          "A SyntaxError, raised when the `def` statement itself is parsed",
          "Python picks the first definition",
          "Nothing; it's valid",
        ],
        answerIndex: 1,
        explanation:
          "Function signature rules are part of Python's grammar; an invalid signature is rejected the moment the `def` line is parsed, not when the function is later called.",
      },
      {
        question: "Which pairing is correct?",
        options: [
          "Missing colon after `if`, parse-time (SyntaxError)",
          "ZeroDivisionError, parse-time",
          "IndexError from list[10], parse-time",
          "FileNotFoundError, parse-time",
        ],
        answerIndex: 0,
        explanation:
          "Only the missing colon is detectable from the text's grammar alone; the other three all depend on values and state that only exist once the script is actually running.",
      },
      {
        question: "What's the defining trait every parse-time (Python's compile-time equivalent) error shares?",
        options: [
          "It only happens in Python 2",
          "It's detectable from the source text's grammar alone, without executing any of it",
          "It always involves indentation",
          "It can be caught with try/except",
        ],
        answerIndex: 1,
        explanation:
          "SyntaxError/IndentationError are raised by the parser analyzing the text's structure, execution never starts, so try/except (a runtime construct) can't catch them either.",
      },
    ],
  },

  match: {
    c: [
      { id: "syntax", term: "Syntax error", definition: "Invalid grammar (e.g. a missing semicolon), caught by gcc before any code runs" },
      { id: "typeerr", term: "Type mismatch", definition: "Assigning or passing an incompatible type, caught by gcc's static checks" },
      { id: "undeclared", term: "Undeclared variable", definition: "A name with no matching declaration in scope, caught during compilation" },
      { id: "implicit", term: "Implicit function declaration", definition: "Calling an undeclared function, a compile-time error in C99 and later" },
      { id: "linker", term: "Linker error", definition: "A declared-but-undefined function/symbol, found while building the executable, after compiling" },
      { id: "staticcheck", term: "Static analysis", definition: "Checking code for errors by reading it, without ever executing it" },
    ],
    cpp: [
      { id: "syntax", term: "Syntax error", definition: "Invalid grammar (e.g. mismatched braces), caught by g++ before any code runs" },
      { id: "overload", term: "Overload resolution failure", definition: "No function overload matches the call's argument types, a compile-time error" },
      { id: "constviol", term: "const violation", definition: "Attempting to modify a const object, enforced statically by the compiler" },
      { id: "templateerr", term: "Template constraint failure", definition: "Template arguments that don't satisfy requirements, checked at compile time" },
      { id: "linker", term: "Linker error", definition: "A declared-but-undefined symbol, found while building the executable, after compiling" },
      { id: "staticcheck", term: "Static type checking", definition: "Verifying types are compatible by reading the code, without running it" },
    ],
    java: [
      { id: "syntax", term: "Syntax error", definition: "Invalid grammar (e.g. a missing semicolon), caught by javac before Main.class exists" },
      { id: "accessmod", term: "Access modifier violation", definition: "Accessing a private member from outside its class, enforced statically by javac" },
      { id: "checkedexc", term: "Unhandled checked exception", definition: "A checked exception neither caught nor declared with throws, a compile-time error" },
      { id: "typeerr", term: "Return type mismatch", definition: "Returning the wrong type from a method, caught by javac's static type checker" },
      { id: "classname", term: "Class/file name mismatch", definition: "A public class name that doesn't match its .java file name" },
      { id: "staticcheck", term: "Static type checking", definition: "Verifying types and contracts are correct by reading the code, without running it" },
    ],
    python: [
      { id: "syntaxerr", term: "SyntaxError", definition: "Invalid grammar (e.g. a missing colon), raised while parsing, before execution" },
      { id: "indenterr", term: "IndentationError", definition: "Inconsistent or invalid indentation, raised while parsing" },
      { id: "parsetime", term: "Parse time", definition: "Python's equivalent of 'compile time', when the interpreter builds the syntax tree" },
      { id: "lazyname", term: "Lazy name resolution", definition: "Python checks whether a name exists only when that line actually runs, not ahead of time" },
      { id: "keywordrule", term: "Reserved keyword", definition: "A word excluded from valid identifier names by the grammar, e.g. def, class, if" },
      { id: "sigrule", term: "Invalid function signature", definition: "e.g. a non-default argument after a default one, rejected when def is parsed" },
    ],
  },

  referenceTable: {
    c: {
      title: "Common Compile-time Errors",
      columns: ["Error Type", "Example", "Why It's Caught at Compile Time"],
      rows: [
        ["Syntax error (missing semicolon)", "int x = 5\\nprintf(\"%d\", x);", "gcc parses the grammar before generating code; a missing statement terminator breaks the parse immediately."],
        ["Mismatched braces { }", "int main() {\\n  if (x) {\\n}", "An unbalanced brace leaves the file's block structure unresolvable, parsing fails before any code is produced."],
        ["Unmatched parenthesis", "printf(\"hi\"", "An incomplete expression has no valid grammar to finish parsing."],
        ["Type mismatch", "int *p = \"text\";  // no cast", "gcc statically compares the types on both sides of an assignment and rejects an incompatible pair."],
        ["Undeclared / misspelled variable", "printf(\"%d\", totla);", "Name resolution happens during compilation; an identifier with no declaration in scope can't be resolved."],
        ["Implicit function declaration", "result = square(5); // no prototype", "C99+ requires a visible declaration before a function is called, calling an unknown one is rejected."],
        ["Wrong argument count/type vs. prototype", "int add(int,int);\\nadd(1);", "gcc checks every call site against the declared prototype and flags a mismatch."],
        ["Assigning directly to an array name", "arr = other_arr;", "Array names are not assignable lvalues in C, this is a type error caught during compilation."],
        ["Linker error (undefined reference)", "int add(int,int); // never defined", "The declaration satisfies the compiler, but the linker can't find the symbol's machine code while building the executable, still before the program runs."],
      ],
    },
    cpp: {
      title: "Common Compile-time Errors",
      columns: ["Error Type", "Example", "Why It's Caught at Compile Time"],
      rows: [
        ["Syntax error (missing semicolon)", "int x = 5\\ncout << x;", "g++ parses the grammar before generating code; a missing statement terminator breaks the parse immediately."],
        ["Mismatched braces { }", "int main() {\\n  if (x) {\\n}", "An unbalanced brace leaves the file's block structure unresolvable."],
        ["Overload resolution failure", "void f(int); void f(string);\\nf(3.14f, 2);", "Overload resolution is a compile-time process; if no candidate matches, the call is rejected outright."],
        ["Type mismatch with no conversion", "int x = std::string(\"5\");", "C++'s static type checker rejects incompatible types with no valid implicit conversion."],
        ["Undeclared name (missing #include)", "cout << \"hi\"; // no <iostream>", "Without the header, the compiler has never seen a declaration for that name."],
        ["const violation", "const int x = 5;\\nx = 6;", "const-correctness is enforced statically, modifying a const object is rejected before the program can be built."],
        ["Template constraint failure", "template<Numeric T> T f(T);\\nf(\"text\");", "Template instantiation and constraint checking happen at compile time, before any code runs."],
        ["Unmatched parenthesis", "cout << (x + 1;", "An incomplete expression has no valid grammar to finish parsing."],
        ["Linker error (undefined reference)", "int add(int,int); // never defined", "The declaration satisfies the compiler, but linking fails to find the symbol's code, still pre-execution."],
      ],
    },
    java: {
      title: "Common Compile-time Errors",
      columns: ["Error Type", "Example", "Why It's Caught at Compile Time"],
      rows: [
        ["Syntax error (missing semicolon)", "int x = 5\\nSystem.out.println(x);", "javac parses the grammar before producing any .class file; a missing terminator breaks the parse."],
        ["Mismatched braces { }", "public void f() {\\n  if (x) {\\n}", "An unbalanced brace leaves the file's structure unresolvable."],
        ["Return type mismatch", "int f() { return \"text\"; }", "Java's static type checker rejects a return value whose type doesn't match the declared return type."],
        ["Access modifier violation", "obj.privateField; // from outside the class", "Access modifiers (private/protected/public) are enforced statically by javac, not discovered at runtime."],
        ["Unhandled checked exception", "FileReader f = new FileReader(\"x\"); // no throws/catch", "javac requires checked exceptions to be caught or declared, this is verified before compilation can finish."],
        ["Class / file name mismatch", "public class Main {} // saved as App.java", "javac requires a public class's name to exactly match its .java file name."],
        ["No matching method overload", "void f(int); \\n f(\"text\");", "Java resolves which overload a call binds to during compilation; if none match, the call is rejected."],
        ["Definite-assignment violation", "int x;\\nSystem.out.println(x); // never assigned", "Local variables must be definitely assigned before use, javac statically verifies this and rejects the code if it can't prove it."],
        ["Missing interface method", "class C implements Shape {} // area() not implemented", "javac verifies all interface methods are implemented before a concrete class can compile."],
      ],
    },
    python: {
      title: "Common Compile-time (Parse-time) Errors",
      columns: ["Error Type", "Example", "Why It's Caught at Parse Time"],
      rows: [
        ["SyntaxError (missing colon)", "if x > 0\\n    print(x)", "The parser builds a syntax tree before running anything; a missing colon makes that tree impossible to build."],
        ["IndentationError", "if x:\\n  print(1)\\n    print(2)", "Indentation defines Python's block structure, so the parser must resolve it before execution can begin."],
        ["Unmatched parenthesis/bracket", "print(\"hi\"", "An incomplete expression has no valid grammar to finish parsing."],
        ["Invalid function signature", "def f(a=1, b):", "Function signature rules are part of the grammar, a non-default argument after a default one is rejected when `def` is parsed."],
        ["Reserved keyword as identifier", "class = 5", "Keywords are excluded from the identifier grammar entirely, so this can never parse."],
        ["`return` outside a function", "return 5  # at module level", "Python's grammar restricts `return` to function bodies, this is a structural check, not a runtime one."],
        ["Mismatched string quotes", "print('hi\")", "An unterminated or mismatched string literal breaks tokenization before the line can be parsed."],
      ],
    },
  },

  complexity: {
    time: "N/A",
    space: "N/A",
    explanation:
      "Time and space complexity describe how a running program's cost scales with input size, but a program that fails to compile or parse never runs at all. There is no execution to measure, so Big-O analysis doesn't apply to this program in the usual sense. (The compiler/parser itself does take time proportional to the size of the source file it's analyzing, but that's a property of the compiler, not of this program, a different kind of complexity question entirely.)",
    proof: `Big-O analysis measures T(n) and S(n) as functions of an input size n for a
program that actually executes. The programs on this page never reach that
point: compilation (or parsing, for Python) fails before the first
instruction runs, so there is no execution trace to define T(n) or S(n) over.

This is not the same as saying "the complexity is 0", the question is
simply undefined for a program that never ran, the same way it would be
meaningless to ask how fast a car travels before its engine starts.

If you fixed the bug and the program went on to execute, you could then
analyze ITS complexity (and for the 1-2 fixed statements shown here, that
would in fact be O(1) time and O(1) space, following the same reasoning as
Hello World), but that is a question about the corrected program, not this
one.

Why this matters: correctness and complexity are separate concerns. A
program must first be valid, and able to run at all, before asking "how
fast is it?" even makes sense.`,
  },
};
