import type { Language, SourceByLanguage } from "@/lib/engine/types";
import type { ErrorKind } from "./types";

export const syntaxErrorCode: SourceByLanguage = {
  cpp: {
    code: `#include <iostream>
using namespace std;

int add(int a, int b);

int main() {
    cout << add(2, 3) << endl;
    return 0;
}

int add(int a, int b) {
    int sum = a + b
    return sum;
}`,
    lineMap: { start: 6, "compile-attempt": 12, error: 12 },
  },
  python: {
    code: `def add(a, b)
    return a + b`,
    lineMap: { start: 1, "compile-attempt": 1, error: 1 },
  },
  java: {
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }

    static int add(int a, int b) {
        int sum = a + b
        return sum;
    }
}`,
    lineMap: { start: 2, "compile-attempt": 7, error: 7 },
  },
  c: {
    code: `#include <stdio.h>

int add(int a, int b);

int main() {
    printf("%d\\n", add(2, 3));
    return 0;
}

int add(int a, int b) {
    int sum = a + b
    return sum;
}`,
    lineMap: { start: 5, "compile-attempt": 11, error: 11 },
  },
};

export const runtimeErrorCode: SourceByLanguage = {
  cpp: {
    code: `#include <iostream>
using namespace std;

int main() {
    cout << "Starting calculation..." << endl;
    int a = 10;
    int b = 0;
    int result = a / b;
    cout << "Result: " << result << endl;
    return 0;
}`,
    lineMap: { start: 4, execute: 5, crash: 8 },
  },
  python: {
    code: `print("Starting calculation...")
a = 10
b = 0
result = a / b
print("Result:", result)`,
    lineMap: { start: 1, execute: 1, crash: 4 },
  },
  java: {
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Starting calculation...");
        int a = 10;
        int b = 0;
        int result = a / b;
        System.out.println("Result: " + result);
    }
}`,
    lineMap: { start: 2, execute: 3, crash: 6 },
  },
  c: {
    code: `#include <stdio.h>

int main() {
    printf("Starting calculation...\\n");
    int a = 10;
    int b = 0;
    int result = a / b;
    printf("Result: %d\\n", result);
    return 0;
}`,
    lineMap: { start: 3, execute: 4, crash: 7 },
  },
};

export const logicalErrorCode: SourceByLanguage = {
  cpp: {
    code: `#include <iostream>
using namespace std;

bool isEven(int n);

int main() {
    cout << "isEven(4) = " << isEven(4) << endl;
    return 0;
}

bool isEven(int n) {
    return n % 2 == 1;
}`,
    lineMap: { start: 6, execute: 12, "wrong-result": 7 },
  },
  python: {
    code: `def is_even(n):
    return n % 2 == 1

print("is_even(4) =", is_even(4))`,
    lineMap: { start: 1, execute: 2, "wrong-result": 4 },
  },
  java: {
    code: `public class Main {
    public static void main(String[] args) {
        System.out.println("isEven(4) = " + isEven(4));
    }

    static boolean isEven(int n) {
        return n % 2 == 1;
    }
}`,
    lineMap: { start: 2, execute: 7, "wrong-result": 3 },
  },
  c: {
    code: `#include <stdio.h>

int isEven(int n);

int main() {
    printf("isEven(4) = %d\\n", isEven(4));
    return 0;
}

int isEven(int n) {
    return n % 2 == 1;
}`,
    lineMap: { start: 5, execute: 11, "wrong-result": 6 },
  },
};

/** The actual simulated terminal text is language-specific (a Python
 * traceback looks nothing like a Java exception), so it's kept separate
 * from the language-independent execution trace and looked up by the page
 * once the final step is reached. */
export const ERROR_OUTPUT_BY_LANGUAGE: Record<ErrorKind, Record<Language, string[]>> = {
  syntax: {
    cpp: ["main.cpp:3:5: error: expected ';' before 'return'", "compilation terminated due to -Wfatal-errors."],
    python: ['File "main.py", line 1', "    def add(a, b)", "                 ^", "SyntaxError: expected ':'"],
    java: ["Main.java:2: error: ';' expected", "        int sum = a + b", "                       ^", "1 error"],
    c: ["main.c:3:5: error: expected ';' before 'return'", "compilation terminated due to -Wfatal-errors."],
  },
  runtime: {
    cpp: ["Floating point exception (core dumped)"],
    python: ["Traceback (most recent call last):", '  File "main.py", line 4, in <module>', "    result = a / b", "ZeroDivisionError: division by zero"],
    java: ['Exception in thread "main" java.lang.ArithmeticException: / by zero', "\tat Main.main(Main.java:6)"],
    c: ["Floating point exception (core dumped)"],
  },
  logical: {
    cpp: ["isEven(4) = 0"],
    python: ["is_even(4) = False"],
    java: ["isEven(4) = false"],
    c: ["isEven(4) = 0"],
  },
};
