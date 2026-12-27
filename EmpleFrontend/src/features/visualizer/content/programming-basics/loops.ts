import type { TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";

const forVariant: TopicVariant = {
  id: "for",
  label: "For",
  fileName: {
    c: "loops.c",
    cpp: "loops.cpp",
    java: "Main.java",
    python: "loops.py",
  },
  code: {
    c: `#include <stdio.h>

int main() {
    for (int i = 1; i <= 3; i++) {
        printf("%d\\n", i);
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 3; i++) {
        cout << i << endl;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 3; i++) {
            System.out.println(i);
        }
    }
}`,
    python: `for i in range(1, 4):
    print(i)`,
  },
  pipeline: {
    c: [
      { stageLabel: "Write Source Code", detail: "loops.c is written using <stdio.h>, the C standard library header for input/output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 3 },
      { stageLabel: "Initialize i = 1", detail: "The for-loop's initializer runs once, before anything else: i is created and set to 1.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "The condition is tested before every iteration. 1 <= 3 is true, so the loop body runs.", line: 4 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes the current value of i, followed by a newline, into the output buffer.", line: 5, output: "1" },
      { stageLabel: "Increment i → 2", detail: "After the body finishes, the increment expression i++ runs, advancing the counter.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs another iteration.", line: 4 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 2 to the output buffer, appended after the previous line.", line: 5, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 4 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 3 to the output buffer.", line: 5, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 4 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop condition fails and control falls through to the statement after the loop.", line: 7, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 7, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 8, output: "1\n2\n3" },
    ],
    cpp: [
      { stageLabel: "Write Source Code", detail: "loops.cpp is written using <iostream>, which provides cout for console output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 4 },
      { stageLabel: "Initialize i = 1", detail: "The for-loop's initializer runs once, before anything else: i is created and set to 1.", line: 5 },
      { stageLabel: "Check i <= 3 → true", detail: "The condition is tested before every iteration. 1 <= 3 is true, so the loop body runs.", line: 5 },
      { stageLabel: "Run body: cout << i", detail: "cout streams the current value of i, followed by endl, to standard output.", line: 6, output: "1" },
      { stageLabel: "Increment i → 2", detail: "After the body finishes, the increment expression i++ runs, advancing the counter.", line: 5 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs another iteration.", line: 5 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 2, appended after the previous line.", line: 6, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 5 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 5 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 3 to standard output.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 5 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop condition fails and control falls through to the statement after the loop.", line: 8, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 8, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 9, output: "1\n2\n3" },
    ],
    java: [
      { stageLabel: "Write Source Code", detail: "Main.java is written. The public class name (Main) must match the file name exactly.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 2 },
      { stageLabel: "Initialize i = 1", detail: "The for-loop's initializer runs once, before anything else: i is created and set to 1.", line: 3 },
      { stageLabel: "Check i <= 3 → true", detail: "The condition is tested before every iteration. 1 <= 3 is true, so the loop body runs.", line: 3 },
      { stageLabel: "Run body: println(i)", detail: "System.out.println writes the current value of i on its own line.", line: 4, output: "1" },
      { stageLabel: "Increment i → 2", detail: "After the body finishes, the increment expression i++ runs, advancing the counter.", line: 3 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs another iteration.", line: 3 },
      { stageLabel: "Run body: println(i)", detail: "println writes 2, appended after the previous line.", line: 4, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 3 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 3 },
      { stageLabel: "Run body: println(i)", detail: "println writes 3 to standard output.", line: 4, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 3 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop condition fails and control falls through to the closing brace of the for-loop.", line: 5, output: "1\n2\n3" },
      { stageLabel: "End of main()", detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.", line: 6, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The final } closes the Main class itself, the whole file ends here.", line: 7, output: "1\n2\n3" },
    ],
    python: [
      { stageLabel: "Write Source Code", detail: "loops.py is written. There's no required main() function or build step to get started.", line: 1 },
      { stageLabel: "i = 1 (first value from range)", detail: "range(1, 4) produces 1, 2, 3. The loop variable i is bound to the first value, 1.", line: 1 },
      { stageLabel: "range has a value → continue", detail: "Python's for-loop asks the range object for its next value before every iteration. It has one (1), so the body runs.", line: 1 },
      { stageLabel: "Run body: print(i)", detail: "print writes the current value of i on its own line.", line: 2, output: "1" },
      { stageLabel: "i = 2 (next value from range)", detail: "The for-loop advances to the range's next value, 2, there's no separate increment statement to write.", line: 1 },
      { stageLabel: "range has a value → continue", detail: "The range still has a value (2), so the loop runs again.", line: 1 },
      { stageLabel: "Run body: print(i)", detail: "print writes 2, appended after the previous line.", line: 2, output: "1\n2" },
      { stageLabel: "i = 3 (next value from range)", detail: "The for-loop advances to the range's next value, 3.", line: 1 },
      { stageLabel: "range has a value → continue", detail: "The range still has a value (3), so the loop runs once more.", line: 1 },
      { stageLabel: "Run body: print(i)", detail: "print writes 3 to standard output.", line: 2, output: "1\n2\n3" },
      { stageLabel: "range is exhausted after 3", detail: "range(1, 4) has produced its last value. There is nothing left to bind to i.", line: 1 },
      { stageLabel: "No value left → exit loop", detail: "With the range exhausted, the for-loop ends and execution continues after it.", line: 1, output: "1\n2\n3" },
    ],
  },
};

const whileVariant: TopicVariant = {
  id: "while",
  label: "While",
  fileName: {
    c: "loops_while.c",
    cpp: "loops_while.cpp",
    java: "Main.java",
    python: "loops_while.py",
  },
  code: {
    c: `#include <stdio.h>

int main() {
    int i = 1;
    while (i <= 3) {
        printf("%d\\n", i);
        i++;
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int i = 1;
    while (i <= 3) {
        cout << i << endl;
        i++;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int i = 1;
        while (i <= 3) {
            System.out.println(i);
            i++;
        }
    }
}`,
    python: `i = 1
while i <= 3:
    print(i)
    i += 1`,
  },
  pipeline: {
    c: [
      { stageLabel: "Write Source Code", detail: "loops_while.c is written using <stdio.h>, the C standard library header for input/output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 3 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "Unlike for, a while-loop keeps the condition on its own line, it's checked before every iteration.", line: 5 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes the current value of i into the output buffer.", line: 6, output: "1" },
      { stageLabel: "Increment i → 2", detail: "The increment is a normal statement inside the body, while doesn't manage it for you like for does.", line: 7 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs again.", line: 5 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 2, appended after the previous line.", line: 6, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 7 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 5 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 3 to the output buffer.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 7 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop ends and control falls through to the statement after it.", line: 5, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 9, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 10, output: "1\n2\n3" },
    ],
    cpp: [
      { stageLabel: "Write Source Code", detail: "loops_while.cpp is written using <iostream>, which provides cout for console output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 4 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 5 },
      { stageLabel: "Check i <= 3 → true", detail: "The while condition sits on its own line and is checked before every iteration.", line: 6 },
      { stageLabel: "Run body: cout << i", detail: "cout streams the current value of i, followed by endl, to standard output.", line: 7, output: "1" },
      { stageLabel: "Increment i → 2", detail: "The increment is a plain statement inside the body, while doesn't do it automatically.", line: 8 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs again.", line: 6 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 2, appended after the previous line.", line: 7, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 8 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 6 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 3 to standard output.", line: 7, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 8 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop ends.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 10, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 11, output: "1\n2\n3" },
    ],
    java: [
      { stageLabel: "Write Source Code", detail: "Main.java is written. The public class name (Main) must match the file name exactly.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 2 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 3 },
      { stageLabel: "Check i <= 3 → true", detail: "The while condition is checked before every iteration.", line: 4 },
      { stageLabel: "Run body: println(i)", detail: "System.out.println writes the current value of i on its own line.", line: 5, output: "1" },
      { stageLabel: "Increment i → 2", detail: "The increment is a plain statement inside the body.", line: 6 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs again.", line: 4 },
      { stageLabel: "Run body: println(i)", detail: "println writes 2, appended after the previous line.", line: 5, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 6 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 4 },
      { stageLabel: "Run body: println(i)", detail: "println writes 3 to standard output.", line: 5, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 6 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop ends and control falls through to the closing brace of the while-loop.", line: 4, output: "1\n2\n3" },
      { stageLabel: "End of main()", detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.", line: 8, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The final } closes the Main class itself, the whole file ends here.", line: 9, output: "1\n2\n3" },
    ],
    python: [
      { stageLabel: "Write Source Code", detail: "loops_while.py is written. There's no required main() function or build step to get started.", line: 1 },
      { stageLabel: "Initialize i = 1", detail: "i is bound to 1 before the loop is ever reached.", line: 1 },
      { stageLabel: "Check i <= 3 → true", detail: "Python's while checks its condition before every iteration, just like C/C++/Java.", line: 2 },
      { stageLabel: "Run body: print(i)", detail: "print writes the current value of i on its own line.", line: 3, output: "1" },
      { stageLabel: "i += 1 → i = 2", detail: "Python has no i++, the increment is written out explicitly as i += 1.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "2 <= 3 is true, so the loop runs again.", line: 2 },
      { stageLabel: "Run body: print(i)", detail: "print writes 2, appended after the previous line.", line: 3, output: "1\n2" },
      { stageLabel: "i += 1 → i = 3", detail: "i += 1 advances the counter to 3.", line: 4 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 2 },
      { stageLabel: "Run body: print(i)", detail: "print writes 3 to standard output.", line: 3, output: "1\n2\n3" },
      { stageLabel: "i += 1 → i = 4", detail: "i += 1 advances the counter to 4.", line: 4 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop ends and the script finishes.", line: 2, output: "1\n2\n3" },
    ],
  },
};

const doWhileVariant: TopicVariant = {
  id: "do-while",
  label: "Do-while",
  fileName: {
    c: "loops_dowhile.c",
    cpp: "loops_dowhile.cpp",
    java: "Main.java",
    python: "loops_dowhile.py",
  },
  code: {
    c: `#include <stdio.h>

int main() {
    int i = 1;
    do {
        printf("%d\\n", i);
        i++;
    } while (i <= 3);
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int i = 1;
    do {
        cout << i << endl;
        i++;
    } while (i <= 3);
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int i = 1;
        do {
            System.out.println(i);
            i++;
        } while (i <= 3);
    }
}`,
    python: `i = 1
while True:
    print(i)
    i += 1
    if i > 3:
        break`,
  },
  pipeline: {
    c: [
      { stageLabel: "Write Source Code", detail: "loops_dowhile.c is written using <stdio.h>, the C standard library header for input/output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 3 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 4 },
      { stageLabel: "Run body: printf(i)", detail: "do-while runs the body FIRST, before checking any condition at all, that's its whole point.", line: 6, output: "1" },
      { stageLabel: "Increment i → 2", detail: "i++ runs at the end of the body, same as in a while-loop.", line: 7 },
      { stageLabel: "Check i <= 3 → true", detail: "Only now, after the first full pass, is the condition checked for the first time.", line: 8 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 2, appended after the previous line.", line: 6, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 7 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 8 },
      { stageLabel: "Run body: printf(i)", detail: "printf writes 3 to the output buffer.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 7 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop finally ends.", line: 8, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 9, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 10, output: "1\n2\n3" },
    ],
    cpp: [
      { stageLabel: "Write Source Code", detail: "loops_dowhile.cpp is written using <iostream>, which provides cout for console output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 4 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 5 },
      { stageLabel: "Run body: cout << i", detail: "do-while runs the body FIRST, before checking any condition at all.", line: 7, output: "1" },
      { stageLabel: "Increment i → 2", detail: "i++ runs at the end of the body.", line: 8 },
      { stageLabel: "Check i <= 3 → true", detail: "Only now is the condition checked for the first time, after one full pass.", line: 9 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 2, appended after the previous line.", line: 7, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 8 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 9 },
      { stageLabel: "Run body: cout << i", detail: "cout streams 3 to standard output.", line: 7, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 8 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop finally ends.", line: 9, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 10, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 11, output: "1\n2\n3" },
    ],
    java: [
      { stageLabel: "Write Source Code", detail: "Main.java is written. The public class name (Main) must match the file name exactly.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 2 },
      { stageLabel: "Initialize i = 1", detail: "i is declared and set to 1, before the loop is ever reached.", line: 3 },
      { stageLabel: "Run body: println(i)", detail: "do-while runs the body FIRST, before checking any condition at all.", line: 5, output: "1" },
      { stageLabel: "Increment i → 2", detail: "i++ runs at the end of the body.", line: 6 },
      { stageLabel: "Check i <= 3 → true", detail: "Only now is the condition checked for the first time, after one full pass.", line: 7 },
      { stageLabel: "Run body: println(i)", detail: "println writes 2, appended after the previous line.", line: 5, output: "1\n2" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the counter to 3.", line: 6 },
      { stageLabel: "Check i <= 3 → true", detail: "3 <= 3 is true, so the loop runs once more.", line: 7 },
      { stageLabel: "Run body: println(i)", detail: "println writes 3 to standard output.", line: 5, output: "1\n2\n3" },
      { stageLabel: "Increment i → 4", detail: "i++ advances the counter to 4.", line: 6 },
      { stageLabel: "Check i <= 3 → false, exit loop", detail: "4 <= 3 is false, so the loop finally ends.", line: 7, output: "1\n2\n3" },
      { stageLabel: "End of main()", detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.", line: 8, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The final } closes the Main class itself, the whole file ends here.", line: 9, output: "1\n2\n3" },
    ],
    python: [
      { stageLabel: "Write Source Code", detail: "loops_dowhile.py is written. Python has no do-while keyword at all.", line: 1 },
      { stageLabel: "Initialize i = 1", detail: "i is bound to 1 before the loop is ever reached.", line: 1 },
      { stageLabel: "Enter loop unconditionally", detail: "while True: always enters the loop, the exit check happens inside the body instead, simulating do-while's 'run first, check later' behavior.", line: 2 },
      { stageLabel: "Run body: print(i)", detail: "The body runs before any exit condition is ever checked, exactly like a true do-while.", line: 3, output: "1" },
      { stageLabel: "i += 1 → i = 2", detail: "The counter is advanced inside the loop body.", line: 4 },
      { stageLabel: "Check i > 3 → false, continue", detail: "The exit condition is checked at the END of the body, only now, after the first pass.", line: 5, output: "1" },
      { stageLabel: "Run body: print(i)", detail: "print writes 2, appended after the previous line.", line: 3, output: "1\n2" },
      { stageLabel: "i += 1 → i = 3", detail: "The counter advances to 3.", line: 4 },
      { stageLabel: "Check i > 3 → false, continue", detail: "3 is not greater than 3, so the loop continues.", line: 5, output: "1\n2" },
      { stageLabel: "Run body: print(i)", detail: "print writes 3 to standard output.", line: 3, output: "1\n2\n3" },
      { stageLabel: "i += 1 → i = 4", detail: "The counter advances to 4.", line: 4 },
      { stageLabel: "Check i > 3 → true, break", detail: "4 is greater than 3, so break exits the loop immediately.", line: 6, output: "1\n2\n3" },
    ],
  },
};

const foreachVariant: TopicVariant = {
  id: "foreach",
  label: "For-each",
  fileName: {
    c: "loops_foreach.c",
    cpp: "loops_foreach.cpp",
    java: "Main.java",
    python: "loops_foreach.py",
  },
  code: {
    c: `#include <stdio.h>

int main() {
    int nums[] = {1, 2, 3};
    for (int i = 0; i < 3; i++) {
        printf("%d\\n", nums[i]);
    }
    return 0;
}`,
    cpp: `#include <iostream>
using namespace std;

int main() {
    int nums[] = {1, 2, 3};
    for (int n : nums) {
        cout << n << endl;
    }
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        for (int n : nums) {
            System.out.println(n);
        }
    }
}`,
    python: `nums = [1, 2, 3]
for n in nums:
    print(n)`,
  },
  pipeline: {
    c: [
      { stageLabel: "Write Source Code", detail: "loops_foreach.c is written using <stdio.h>. C has no built-in foreach/for-each keyword.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 3 },
      { stageLabel: "Declare nums = {1, 2, 3}", detail: "Since C has no foreach, an index-based for loop is the idiomatic substitute for iterating a collection.", line: 4 },
      { stageLabel: "Initialize i = 0", detail: "A manual index variable is required, there's no way to walk the array without one in C.", line: 5 },
      { stageLabel: "Check i < 3 → true", detail: "The condition is tested before every iteration, same as any for-loop.", line: 5 },
      { stageLabel: "Run body: printf(nums[i])", detail: "nums[0] is 1, the index is used to look up each element by hand.", line: 6, output: "1" },
      { stageLabel: "Increment i → 1", detail: "i++ advances the index.", line: 5 },
      { stageLabel: "Check i < 3 → true", detail: "1 < 3 is true, so the loop runs again.", line: 5 },
      { stageLabel: "Run body: printf(nums[i])", detail: "nums[1] is 2.", line: 6, output: "1\n2" },
      { stageLabel: "Increment i → 2", detail: "i++ advances the index to 2.", line: 5 },
      { stageLabel: "Check i < 3 → true", detail: "2 < 3 is true, so the loop runs once more.", line: 5 },
      { stageLabel: "Run body: printf(nums[i])", detail: "nums[2] is 3.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Increment i → 3", detail: "i++ advances the index to 3.", line: 5 },
      { stageLabel: "Check i < 3 → false, exit loop", detail: "3 < 3 is false, so the loop ends, every element has been visited.", line: 5, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 8, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 9, output: "1\n2\n3" },
    ],
    cpp: [
      { stageLabel: "Write Source Code", detail: "loops_foreach.cpp is written using <iostream>, which provides cout for console output.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 4 },
      { stageLabel: "Declare nums = {1, 2, 3}", detail: "An array of 3 ints is created to iterate over.", line: 5 },
      { stageLabel: "Bind n = 1 (first element)", detail: "Range-based for iterates directly over the array's elements BY VALUE, there's no index variable at all, unlike the plain for-loop.", line: 6 },
      { stageLabel: "Run body: cout << n", detail: "cout streams the current element, 1, to standard output.", line: 7, output: "1" },
      { stageLabel: "Bind n = 2 (next element)", detail: "The range-based for advances to the next element automatically, no increment expression to write.", line: 6 },
      { stageLabel: "Run body: cout << n", detail: "cout streams 2, appended after the previous line.", line: 7, output: "1\n2" },
      { stageLabel: "Bind n = 3 (next element)", detail: "The loop advances to the final element.", line: 6 },
      { stageLabel: "Run body: cout << n", detail: "cout streams 3 to standard output.", line: 7, output: "1\n2\n3" },
      { stageLabel: "No elements left → exit loop", detail: "Every element of nums has been visited, so the range-based for ends.", line: 6, output: "1\n2\n3" },
      { stageLabel: "Return 0 (Success)", detail: "return 0; hands control back to the OS, reporting a successful exit code.", line: 9, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The closing } marks the end of main(), there's no more code left to run.", line: 10, output: "1\n2\n3" },
    ],
    java: [
      { stageLabel: "Write Source Code", detail: "Main.java is written. The public class name (Main) must match the file name exactly.", line: 1 },
      { stageLabel: "Enter main()", detail: "Execution begins inside main(), everything the program does happens between these braces.", line: 2 },
      { stageLabel: "Declare nums = {1, 2, 3}", detail: "An int array of 3 elements is created to iterate over.", line: 3 },
      { stageLabel: "Bind n = 1 (first element)", detail: "The enhanced for-loop iterates directly over the array's elements BY VALUE, there's no index variable at all, unlike a plain for-loop.", line: 4 },
      { stageLabel: "Run body: println(n)", detail: "System.out.println writes the current element, 1.", line: 5, output: "1" },
      { stageLabel: "Bind n = 2 (next element)", detail: "The enhanced for advances to the next element automatically.", line: 4 },
      { stageLabel: "Run body: println(n)", detail: "println writes 2, appended after the previous line.", line: 5, output: "1\n2" },
      { stageLabel: "Bind n = 3 (next element)", detail: "The loop advances to the final element.", line: 4 },
      { stageLabel: "Run body: println(n)", detail: "println writes 3 to standard output.", line: 5, output: "1\n2\n3" },
      { stageLabel: "No elements left → exit loop", detail: "Every element of nums has been visited, so the enhanced for ends.", line: 4, output: "1\n2\n3" },
      { stageLabel: "End of main()", detail: "The closing } here ends the main method, void methods like main() don't use a return statement to finish.", line: 7, output: "1\n2\n3" },
      { stageLabel: "End of Program", detail: "The final } closes the Main class itself, the whole file ends here.", line: 8, output: "1\n2\n3" },
    ],
    python: [
      { stageLabel: "Write Source Code", detail: "loops_foreach.py is written. Python's for-loop is already a for-each style loop by nature.", line: 1 },
      { stageLabel: "Declare nums = [1, 2, 3]", detail: "A list literal is created to iterate over.", line: 1 },
      { stageLabel: "Bind n = 1 (first element)", detail: "for n in nums iterates directly over the list's elements, there's no index and no range() involved here.", line: 2 },
      { stageLabel: "Run body: print(n)", detail: "print writes the current element, 1.", line: 3, output: "1" },
      { stageLabel: "Bind n = 2 (next element)", detail: "The loop advances to the next element automatically.", line: 2 },
      { stageLabel: "Run body: print(n)", detail: "print writes 2, appended after the previous line.", line: 3, output: "1\n2" },
      { stageLabel: "Bind n = 3 (next element)", detail: "The loop advances to the final element.", line: 2 },
      { stageLabel: "Run body: print(n)", detail: "print writes 3 to standard output.", line: 3, output: "1\n2\n3" },
      { stageLabel: "No elements left → exit loop", detail: "Every element of nums has been visited, so the loop ends and the script finishes.", line: 2, output: "1\n2\n3" },
    ],
  },
};

export const loopsContent: TopicContent = {
  fileName: forVariant.fileName,
  code: forVariant.code,
  pipeline: forVariant.pipeline,

  variants: [forVariant, whileVariant, doWhileVariant, foreachVariant],

  quiz: {
    c: [
      {
        question: "In `for (int i = 1; i <= 3; i++)`, what value does i start at?",
        options: ["0", "1", "2", "3"],
        answerIndex: 1,
        explanation: "The initializer `int i = 1` runs exactly once, before the first condition check.",
      },
      {
        question: "Which C loop type guarantees its body runs at least once, even if the condition is false from the start?",
        options: ["for", "while", "do-while", "None of them"],
        answerIndex: 2,
        explanation: "do-while checks its condition after the body, so the body always executes at least once.",
      },
      {
        question: "In a C for-loop header `(init; condition; increment)`, when does the increment run?",
        options: [
          "Before the first iteration",
          "After every iteration, once the body finishes",
          "Only if the condition is false",
          "It never runs automatically",
        ],
        answerIndex: 1,
        explanation: "The increment expression executes after each pass through the loop body, right before the condition is checked again.",
      },
      {
        question: "Does standard C have a dedicated `foreach` keyword for iterating over arrays?",
        options: [
          "Yes, `foreach (x in arr)`",
          "No, you iterate manually with an index or a pointer",
          "Only in C99",
          "Only for strings",
        ],
        answerIndex: 1,
        explanation: "C has no foreach construct; a for or while loop with an explicit index is the idiomatic way to walk an array.",
      },
      {
        question: "Which statement about `while` loops in C is correct?",
        options: [
          "The condition is checked after the body runs",
          "The condition is checked before the body runs",
          "while loops cannot use break",
          "while loops run exactly once",
        ],
        answerIndex: 1,
        explanation: "while checks its condition up front, if it's false immediately, the body never executes.",
      },
    ],
    cpp: [
      {
        question: "In `for (int i = 1; i <= 3; i++)`, what value does i start at?",
        options: ["0", "1", "2", "3"],
        answerIndex: 1,
        explanation: "The initializer `int i = 1` runs exactly once, before the first condition check.",
      },
      {
        question: "Which C++ loop type guarantees its body runs at least once?",
        options: ["for", "while", "do-while", "range-based for"],
        answerIndex: 2,
        explanation: "do-while checks its condition after the body, so the body always executes at least once.",
      },
      {
        question: "In a for-loop header `(init; condition; increment)`, when does the increment run?",
        options: [
          "Before the first iteration",
          "After every iteration, once the body finishes",
          "Only if the condition is false",
          "It never runs automatically",
        ],
        answerIndex: 1,
        explanation: "The increment expression executes after each pass through the loop body.",
      },
      {
        question: "What is `for (int x : arr)` called in C++, and what does it do?",
        options: [
          "A classic counting for loop",
          "A range-based for loop, C++'s equivalent of a foreach, iterating directly over elements",
          "A while loop in disguise",
          "A do-while loop",
        ],
        answerIndex: 1,
        explanation: "Range-based for (introduced in C++11) iterates directly over a container's elements without manual indexing.",
      },
      {
        question: "Which statement about `while` loops in C++ is correct?",
        options: [
          "The condition is checked after the body runs",
          "The condition is checked before the body runs",
          "while loops cannot use break",
          "while loops run exactly once",
        ],
        answerIndex: 1,
        explanation: "while checks its condition up front, if it's false immediately, the body never executes.",
      },
    ],
    java: [
      {
        question: "In `for (int i = 1; i <= 3; i++)`, what value does i start at?",
        options: ["0", "1", "2", "3"],
        answerIndex: 1,
        explanation: "The initializer `int i = 1` runs exactly once, before the first condition check.",
      },
      {
        question: "Which Java loop type guarantees its body runs at least once?",
        options: ["for", "while", "do-while", "enhanced for"],
        answerIndex: 2,
        explanation: "do-while checks its condition after the body, so the body always executes at least once.",
      },
      {
        question: "In a for-loop header `(init; condition; increment)`, when does the increment run?",
        options: [
          "Before the first iteration",
          "After every iteration, once the body finishes",
          "Only if the condition is false",
          "It never runs automatically",
        ],
        answerIndex: 1,
        explanation: "The increment expression executes after each pass through the loop body.",
      },
      {
        question: "What is `for (Type x : collection)` called in Java?",
        options: [
          "A classic counting for loop",
          "The enhanced for loop (also called for-each), it iterates directly over elements",
          "A while loop",
          "A do-while loop",
        ],
        answerIndex: 1,
        explanation: "The enhanced for loop walks a collection or array element by element without a manual index variable.",
      },
      {
        question: "Which statement about `while` loops in Java is correct?",
        options: [
          "The condition is checked after the body runs",
          "The condition is checked before the body runs",
          "while loops cannot use break",
          "while loops run exactly once",
        ],
        answerIndex: 1,
        explanation: "while checks its condition up front, if it's false immediately, the body never executes.",
      },
    ],
    python: [
      {
        question: "What values does `range(1, 4)` produce when iterated?",
        options: ["1, 2, 3, 4", "1, 2, 3", "0, 1, 2, 3", "1, 2"],
        answerIndex: 1,
        explanation: "range(start, stop) includes start but excludes stop, so range(1, 4) yields 1, 2, 3.",
      },
      {
        question: "Does Python have a dedicated do-while loop construct?",
        options: [
          "Yes, `do: ... while(cond)`",
          "No, you simulate it with `while True:` and a `break`",
          "Only in Python 3.10+",
          "Yes, the `repeat` keyword",
        ],
        answerIndex: 1,
        explanation: "Python has no do-while syntax; `while True:` combined with a conditional `break` is the standard workaround.",
      },
      {
        question: "Is Python's `for` loop fundamentally a for-each style loop or a C-style counting loop?",
        options: [
          "A C-style counting loop",
          "A for-each style loop, it iterates directly over the items of an iterable",
          "Neither, it's unique to Python",
          "Only a counting loop when used with range()",
        ],
        answerIndex: 1,
        explanation: "`for i in iterable:` always iterates over items directly; range() is just one common iterable to loop over.",
      },
      {
        question: "Which keyword immediately exits the nearest enclosing loop in Python?",
        options: ["stop", "exit", "break", "return"],
        answerIndex: 2,
        explanation: "break ends the loop immediately, skipping any remaining iterations.",
      },
      {
        question: "What does a `for` loop's optional `else` clause do in Python?",
        options: [
          "It runs only if the loop finishes without hitting a break",
          "It runs only if the loop body never executes",
          "It runs every time, right after the loop",
          "Python for loops don't support an else clause",
        ],
        answerIndex: 0,
        explanation: "The else clause on a for (or while) loop runs when the loop completes normally, it's skipped if a break exits the loop early.",
      },
    ],
  },

  match: {
    c: [
      { id: "for", term: "for", definition: "Loop with an initializer, condition, and increment all declared in one header" },
      { id: "while", term: "while", definition: "Loop that checks its condition before each iteration" },
      { id: "dowhile", term: "do-while", definition: "Loop that checks its condition after running the body once" },
      { id: "increment", term: "i++", definition: "Post-increment operator, commonly used to advance a loop counter" },
      { id: "break", term: "break", definition: "Immediately exits the nearest enclosing loop" },
      { id: "continue", term: "continue", definition: "Skips the rest of the current iteration and moves to the next one" },
    ],
    cpp: [
      { id: "for", term: "for", definition: "Loop with an initializer, condition, and increment all declared in one header" },
      { id: "while", term: "while", definition: "Loop that checks its condition before each iteration" },
      { id: "dowhile", term: "do-while", definition: "Loop that checks its condition after running the body once" },
      { id: "rangefor", term: "range-based for", definition: "C++11 syntax (`for (auto x : container)`) that iterates directly over a container's elements" },
      { id: "break", term: "break", definition: "Immediately exits the nearest enclosing loop" },
    ],
    java: [
      { id: "for", term: "for", definition: "Loop with an initializer, condition, and increment all declared in one header" },
      { id: "while", term: "while", definition: "Loop that checks its condition before each iteration" },
      { id: "dowhile", term: "do-while", definition: "Loop that checks its condition after running the body once" },
      { id: "foreach", term: "enhanced for (for-each)", definition: "`for (Type x : array)` syntax that iterates directly over elements, with no manual index" },
      { id: "break", term: "break", definition: "Immediately exits the nearest enclosing loop" },
    ],
    python: [
      { id: "forin", term: "for ... in", definition: "Iterates directly over the items of an iterable such as a list, range, or string" },
      { id: "range", term: "range()", definition: "Generates a sequence of numbers, commonly used to control how many times a loop runs" },
      { id: "whiletrue", term: "while True: ... break", definition: "The idiomatic Python pattern used to simulate a do-while loop" },
      { id: "break", term: "break", definition: "Immediately exits the nearest enclosing loop" },
      { id: "continue", term: "continue", definition: "Skips the rest of the current iteration and moves to the next one" },
    ],
  },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "The loop body runs once per iteration and does a fixed, constant amount of work each time (one comparison, one print, one increment). The total work therefore scales directly with n, the number of iterations, double the iterations, and the running time roughly doubles too. No extra memory is allocated as the loop runs; it reuses the same counter variable throughout.",
    proof: `Let n be the number of times the loop body executes (here n = 3, but the
argument holds for any bound).

Time complexity
---------------
Let T(n) be the number of elementary operations executed.
Each iteration performs a constant amount of work, one condition check, one
body execution (print), and one increment, call this constant k.
The loop runs exactly n times, plus one final condition check that fails and
exits without running the body again.
So T(n) = k*n + 1.

Definition (Big-O): f(n) = O(g(n)) iff there exist constants c > 0 and n0 >= 0
such that f(n) <= c * g(n) for all n >= n0.

Choose g(n) = n, c = k + 1, n0 = 1:
  T(n) = k*n + 1 <= k*n + n = (k+1)*n = c*g(n)  for all n >= 1.
The inequality holds for every n >= 1, so T(n) = O(n). QED.

Space complexity
-----------------
Let S(n) be the memory used beyond the input.
The loop keeps exactly one counter variable (i) alive, regardless of how many
times it iterates, no array, list, or other structure whose size depends on
n is ever allocated.
So S(n) = c' for a constant c', and by the same substitution (g(n)=1, c=c',
n0=0) we get S(n) = O(1). QED.

Why this matters: O(n) is the first step up from Hello World's O(1), the
cost now scales linearly with how many times the body runs. Nesting a second
loop inside this one would square that cost to O(n²), which is exactly the
kind of growth this complexity model is built to predict.`,
  },
};
