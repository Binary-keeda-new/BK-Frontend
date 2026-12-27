import type { Language } from "@/features/visualizer/lib/topics";
import type { ArrayPointer, ArrayState, PipelineStage } from "@/features/visualizer/lib/content-types";

export const PRINT_VERB: Record<Language, string> = {
  c: "printf prints",
  cpp: "cout streams",
  java: "System.out.println prints",
  python: "print outputs",
};

export const WRITE_SOURCE: Record<Language, string> = {
  c: "The source file is written using <stdio.h>, the C standard library header for input/output.",
  cpp: "The source file is written using <iostream>, which provides cout for console output.",
  java: "The source file is written. The public class name (Main) must match the file name exactly.",
  python: "The source file is written. main() holds all of the program's logic, called once at the bottom of the file.",
};

export const ENTER_MAIN: Record<Language, string> = {
  c: "Execution begins inside main(), everything the program does happens between these braces.",
  cpp: "Execution begins inside main(), everything the program does happens between these braces.",
  java: "Execution begins inside main(), the JVM calls this method first, since it's the program's designated entry point.",
  python: "The main() call at the bottom runs, which jumps execution up into the function body defined above.",
};

/** Text shown when a trace ends by highlighting the program's final closing bracket (omit for Python, no braces). */
export const PROGRAM_END: Partial<Record<Language, string>> = {
  c: "The closing } marks the end of main(), there's no more code left to run.",
  cpp: "The closing } marks the end of main(), there's no more code left to run.",
  java: "The final } closes the Main class itself, the whole file ends here.",
};

export function snapshot(values: (number | string)[], opts: Partial<ArrayState> = {}): ArrayState {
  return { values: [...values], ...opts };
}

export function pointer(label: string, index: number): ArrayPointer {
  return { label, index };
}

export function stage(
  stageLabel: string,
  detail: string,
  line: number,
  array: ArrayState,
  output?: string
): PipelineStage {
  return { stageLabel, detail, line, array, output };
}

export function introStages(lang: Language, enterMainLine: number): PipelineStage[] {
  return [
    stage("Write Source Code", WRITE_SOURCE[lang], 1, snapshot([])),
    stage("Enter main()", ENTER_MAIN[lang], enterMainLine, snapshot([])),
  ];
}
