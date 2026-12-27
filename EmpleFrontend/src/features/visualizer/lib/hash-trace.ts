import type { Language } from "@/features/visualizer/lib/topics";
import type { ArrayState, PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

const SIZE = 7;

/** Renders a hash table as two-row slots: the key on top, its value underneath (· for an empty slot). */
function tableSnapshot(table: (number | null)[], tvals: number[], opts: Partial<ArrayState> = {}): ArrayState {
  return {
    values: table.map((k) => (k === null ? "·" : k)),
    secondary: table.map((k, i) => (k === null ? null : tvals[i])),
    ...opts,
  };
}

/* ----------------------------- Basic Operations: Insert ----------------------------- */

const INSERT_LINES: Record<Language, { enterMain: number; declare: number; initTable: number; hash: number; probeCond: number; probeMove: number; place: number; print: number; end: number }> = {
  c: { enterMain: 2, declare: 5, initTable: 6, hash: 8, probeCond: 9, probeMove: 10, place: 12, print: 15, end: 17 },
  cpp: { enterMain: 3, declare: 6, initTable: 7, hash: 9, probeCond: 10, probeMove: 11, place: 13, print: 16, end: 18 },
  java: { enterMain: 2, declare: 5, initTable: 7, hash: 9, probeCond: 10, probeMove: 11, place: 13, print: 16, end: 18 },
  python: { enterMain: 13, declare: 4, initTable: 4, hash: 7, probeCond: 8, probeMove: 9, place: 10, print: 12, end: 12 },
};

function insertCodeFor(lang: Language, extraKey: number, extraValue: number): string {
  const n = 4;
  const keysList = `10, 17, 20, ${extraKey}`;
  const valsList = `100, 170, 200, ${extraValue}`;
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int keys[${n}] = {${keysList}};
    int values[${n}] = {${valsList}};
    int table[7], tvals[7];
    for (int i = 0; i < 7; i++) table[i] = -1;
    for (int i = 0; i < ${n}; i++) {
        int idx = keys[i] % 7;
        while (table[idx] != -1) {
            idx = (idx + 1) % 7;
        }
        table[idx] = keys[i];
        tvals[idx] = values[i];
    }
    for (int i = 0; i < 7; i++) printf("%d ", table[i]);
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int keys[${n}] = {${keysList}};
    int values[${n}] = {${valsList}};
    int table[7], tvals[7];
    for (int i = 0; i < 7; i++) table[i] = -1;
    for (int i = 0; i < ${n}; i++) {
        int idx = keys[i] % 7;
        while (table[idx] != -1) {
            idx = (idx + 1) % 7;
        }
        table[idx] = keys[i];
        tvals[idx] = values[i];
    }
    for (int i = 0; i < 7; i++) cout << table[i] << " ";
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] keys = {${keysList}};
        int[] values = {${valsList}};
        int[] table = new int[7];
        int[] tvals = new int[7];
        for (int i = 0; i < 7; i++) table[i] = -1;
        for (int i = 0; i < ${n}; i++) {
            int idx = keys[i] % 7;
            while (table[idx] != -1) {
                idx = (idx + 1) % 7;
            }
            table[idx] = keys[i];
            tvals[idx] = values[i];
        }
        for (int i = 0; i < 7; i++) System.out.print(table[i] + " ");
    }
}`;
  }
  return `def main():
    keys = [${keysList}]
    values = [${valsList}]
    table = [None] * 7
    tvals = [None] * 7
    for i in range(${n}):
        idx = keys[i] % 7
        while table[idx] is not None:
            idx = (idx + 1) % 7
        table[idx] = keys[i]
        tvals[idx] = values[i]
    print(table)
main()`;
}

export function insertCodeAll(extraKey: number, extraValue: number): Record<Language, string> {
  return { c: insertCodeFor("c", extraKey, extraValue), cpp: insertCodeFor("cpp", extraKey, extraValue), java: insertCodeFor("java", extraKey, extraValue), python: insertCodeFor("python", extraKey, extraValue) };
}

export const insertCode = insertCodeAll(15, 150);

export function buildInsertTrace(lang: Language, rawExtraKey = 15, rawExtraValue = 150): PipelineStage[] {
  const L = INSERT_LINES[lang];
  const extraKey = Math.round(rawExtraKey);
  const extraValue = Math.round(rawExtraValue);
  const KEYS = [10, 17, 20, extraKey];
  const VALS = [100, 170, 200, extraValue];
  const table: (number | null)[] = new Array(SIZE).fill(null);
  const tvals: number[] = new Array(SIZE).fill(0);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare keys, values, and an empty table", `An empty hash table of size ${SIZE} is ready; keys are inserted one at a time.`, L.declare, tableSnapshot(table, tvals)));
  stages.push(stage("Initialize every slot as empty", "Every slot starts marked empty (·), so the first probe at any index always finds room.", L.initTable, tableSnapshot(table, tvals)));

  for (let k = 0; k < KEYS.length; k++) {
    const key = KEYS[k];
    const val = VALS[k];
    let idx = key % SIZE;
    stages.push(stage(`hash(${key}) = ${key} % ${SIZE} = ${idx}`, `Key ${key} hashes to index ${idx}.`, L.hash, tableSnapshot(table, tvals, { active: [idx] })));

    while (table[idx] !== null) {
      stages.push(
        stage(`Slot ${idx} is occupied`, `Slot ${idx} already holds ${table[idx]}, a collision. The probe moves forward to the next slot.`, L.probeCond, tableSnapshot(table, tvals, { active: [idx] }))
      );
      idx = (idx + 1) % SIZE;
      stages.push(stage(`Probe to slot ${idx}`, `idx advances to ${idx} and is checked next.`, L.probeMove, tableSnapshot(table, tvals, { active: [idx] })));
    }
    stages.push(
      stage(`Slot ${idx} is empty`, `Slot ${idx} is free, so ${key} is placed there.`, L.probeCond, tableSnapshot(table, tvals, { active: [idx] }))
    );

    table[idx] = key;
    tvals[idx] = val;
    stages.push(stage(`table[${idx}] = ${key}:${val}`, `Key ${key} with value ${val} is stored at index ${idx}.`, L.place, tableSnapshot(table, tvals, { done: [idx] })));
  }

  const done = table.map((v, i) => (v !== null ? i : -1)).filter((i) => i >= 0);
  const finalOutput = table.map((v) => (v === null ? "." : v)).join(" ");
  stages.push(stage("Print the table", `${PRINT_VERB[lang]} every slot of the table.`, L.print, tableSnapshot(table, tvals, { done }), finalOutput));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, tableSnapshot(table, tvals, { done }), finalOutput));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Lookup ----------------------------- */

const LOOKUP_LINES: Record<Language, { enterMain: number; declare: number; hash: number; probeCond: number; probeMove: number; foundCheck: number; print: number; notFound: number; end: number }> = {
  c: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, print: 11, notFound: 13, end: 16 },
  cpp: { enterMain: 3, declare: 4, hash: 7, probeCond: 8, probeMove: 9, foundCheck: 11, print: 12, notFound: 14, end: 17 },
  java: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, print: 11, notFound: 13, end: 16 },
  python: { enterMain: 12, declare: 2, hash: 5, probeCond: 6, probeMove: 7, foundCheck: 8, print: 9, notFound: 11, end: 11 },
};

function lookupCodeFor(lang: Language, key: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        printf("%d\\n", tvals[idx]);
    } else {
        printf("not found\\n");
    }
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        cout << tvals[idx] << endl;
    } else {
        cout << "not found" << endl;
    }
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] table = {-1, -1, -1, 10, 17, -1, 20};
        int[] tvals = {0, 0, 0, 100, 170, 0, 200};
        int key = ${key};
        int idx = key % 7;
        while (table[idx] != -1 && table[idx] != key) {
            idx = (idx + 1) % 7;
        }
        if (table[idx] == key) {
            System.out.println(tvals[idx]);
        } else {
            System.out.println("not found");
        }
    }
}`;
  }
  return `def main():
    table = [None, None, None, 10, 17, None, 20]
    tvals = [0, 0, 0, 100, 170, 0, 200]
    key = ${key}
    idx = key % 7
    while table[idx] is not None and table[idx] != key:
        idx = (idx + 1) % 7
    if table[idx] == key:
        print(tvals[idx])
    else:
        print("not found")
main()`;
}

export function lookupCodeAll(key: number): Record<Language, string> {
  return { c: lookupCodeFor("c", key), cpp: lookupCodeFor("cpp", key), java: lookupCodeFor("java", key), python: lookupCodeFor("python", key) };
}

export const lookupCode = lookupCodeAll(17);

function prefilledTable(): { table: (number | null)[]; tvals: number[] } {
  const table: (number | null)[] = [null, null, null, 10, 17, null, 20];
  const tvals: number[] = [0, 0, 0, 100, 170, 0, 200];
  return { table, tvals };
}

/** Probes from key's home slot until it finds the key or an empty slot, narrating every step. */
function probeForKey(
  table: (number | null)[],
  tvals: number[],
  key: number,
  lines: { probeCond: number; probeMove: number },
  stages: PipelineStage[]
): number {
  let idx = ((key % SIZE) + SIZE) % SIZE;
  while (table[idx] !== null && table[idx] !== key) {
    stages.push(stage(`Slot ${idx} holds ${table[idx]}, not ${key}`, "Different key occupying this slot, so the probe moves forward.", lines.probeCond, tableSnapshot(table, tvals, { active: [idx] })));
    idx = (idx + 1) % SIZE;
    stages.push(stage(`Probe to slot ${idx}`, `idx advances to ${idx} and is checked next.`, lines.probeMove, tableSnapshot(table, tvals, { active: [idx] })));
  }
  return idx;
}

export function buildLookupTrace(lang: Language, rawKey = 17): PipelineStage[] {
  const L = LOOKUP_LINES[lang];
  const { table, tvals } = prefilledTable();
  const key = Math.round(rawKey);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the table and the key to find", `Looking up key ${key} in the pre-filled table.`, L.declare, tableSnapshot(table, tvals)));

  let idx = ((key % SIZE) + SIZE) % SIZE;
  stages.push(stage(`hash(${key}) = ${key} % ${SIZE} = ${idx}`, `Key ${key} hashes to index ${idx}; the probe starts there.`, L.hash, tableSnapshot(table, tvals, { active: [idx] })));

  idx = probeForKey(table, tvals, key, L, stages);
  const found = table[idx] === key;

  stages.push(
    stage(found ? `Slot ${idx} holds ${key}` : `Slot ${idx} is empty`, found ? "Match found, the search stops here." : "The probe reached an empty slot without ever finding the key, it isn't in the table.", L.foundCheck, tableSnapshot(table, tvals, { active: [idx] }))
  );

  if (found) {
    stages.push(stage("Print the value", `${PRINT_VERB[lang]} the stored value: ${tvals[idx]}.`, L.print, tableSnapshot(table, tvals, { active: [idx] }), String(tvals[idx])));
  } else {
    stages.push(stage("Print not found", `${PRINT_VERB[lang]} "not found".`, L.notFound, tableSnapshot(table, tvals), "not found"));
  }
  if (PROGRAM_END[lang]) {
    const finalOutput = found ? String(tvals[idx]) : "not found";
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, tableSnapshot(table, tvals, { active: [idx] }), finalOutput));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Update ----------------------------- */

const UPDATE_LINES: Record<Language, { enterMain: number; declare: number; hash: number; probeCond: number; probeMove: number; foundCheck: number; update: number; print: number; notFound: number; end: number }> = {
  c: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, update: 11, print: 12, notFound: 14, end: 17 },
  cpp: { enterMain: 3, declare: 4, hash: 7, probeCond: 8, probeMove: 9, foundCheck: 11, update: 12, print: 13, notFound: 15, end: 18 },
  java: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, update: 11, print: 12, notFound: 14, end: 17 },
  python: { enterMain: 13, declare: 2, hash: 5, probeCond: 6, probeMove: 7, foundCheck: 8, update: 9, print: 10, notFound: 12, end: 12 },
};

function updateCodeFor(lang: Language, key: number, newValue: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key}, newValue = ${newValue};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        tvals[idx] = newValue;
        printf("%d\\n", tvals[idx]);
    } else {
        printf("not found\\n");
    }
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key}, newValue = ${newValue};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        tvals[idx] = newValue;
        cout << tvals[idx] << endl;
    } else {
        cout << "not found" << endl;
    }
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] table = {-1, -1, -1, 10, 17, -1, 20};
        int[] tvals = {0, 0, 0, 100, 170, 0, 200};
        int key = ${key}, newValue = ${newValue};
        int idx = key % 7;
        while (table[idx] != -1 && table[idx] != key) {
            idx = (idx + 1) % 7;
        }
        if (table[idx] == key) {
            tvals[idx] = newValue;
            System.out.println(tvals[idx]);
        } else {
            System.out.println("not found");
        }
    }
}`;
  }
  return `def main():
    table = [None, None, None, 10, 17, None, 20]
    tvals = [0, 0, 0, 100, 170, 0, 200]
    key, new_value = ${key}, ${newValue}
    idx = key % 7
    while table[idx] is not None and table[idx] != key:
        idx = (idx + 1) % 7
    if table[idx] == key:
        tvals[idx] = new_value
        print(tvals[idx])
    else:
        print("not found")
main()`;
}

export function updateCodeAll(key: number, newValue: number): Record<Language, string> {
  return { c: updateCodeFor("c", key, newValue), cpp: updateCodeFor("cpp", key, newValue), java: updateCodeFor("java", key, newValue), python: updateCodeFor("python", key, newValue) };
}

export const updateCode = updateCodeAll(17, 999);

export function buildUpdateTrace(lang: Language, rawKey = 17, rawNewValue = 999): PipelineStage[] {
  const L = UPDATE_LINES[lang];
  const { table, tvals } = prefilledTable();
  const key = Math.round(rawKey);
  const newValue = Math.round(rawNewValue);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the table, key, and new value", `Updating key ${key} to ${newValue} in the pre-filled table.`, L.declare, tableSnapshot(table, tvals)));

  let idx = ((key % SIZE) + SIZE) % SIZE;
  stages.push(stage(`hash(${key}) = ${key} % ${SIZE} = ${idx}`, `Key ${key} hashes to index ${idx}; the probe starts there.`, L.hash, tableSnapshot(table, tvals, { active: [idx] })));

  idx = probeForKey(table, tvals, key, L, stages);
  const found = table[idx] === key;

  stages.push(
    stage(found ? `Slot ${idx} holds ${key}` : `Slot ${idx} is empty`, found ? "Match found, this is the slot to update." : "The probe reached an empty slot, this key isn't in the table, so there's nothing to update.", L.foundCheck, tableSnapshot(table, tvals, { active: [idx] }))
  );

  if (found) {
    tvals[idx] = newValue;
    stages.push(stage(`tvals[${idx}] = ${newValue}`, `The value at the matched slot is overwritten in place; the key itself never moves.`, L.update, tableSnapshot(table, tvals, { active: [idx] })));
    stages.push(stage("Print the updated value", `${PRINT_VERB[lang]} the new value: ${newValue}.`, L.print, tableSnapshot(table, tvals, { active: [idx] }), String(newValue)));
  } else {
    stages.push(stage("Print not found", `${PRINT_VERB[lang]} "not found".`, L.notFound, tableSnapshot(table, tvals), "not found"));
  }
  if (PROGRAM_END[lang]) {
    const finalOutput = found ? String(newValue) : "not found";
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, tableSnapshot(table, tvals, { active: [idx] }), finalOutput));
  }

  return stages;
}

/* ----------------------------- Basic Operations: Delete ----------------------------- */

const DELETE_LINES: Record<Language, { enterMain: number; declare: number; hash: number; probeCond: number; probeMove: number; foundCheck: number; remove: number; print: number; notFound: number; end: number }> = {
  c: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, remove: 11, print: 12, notFound: 14, end: 17 },
  cpp: { enterMain: 3, declare: 4, hash: 7, probeCond: 8, probeMove: 9, foundCheck: 11, remove: 12, print: 13, notFound: 15, end: 18 },
  java: { enterMain: 2, declare: 3, hash: 6, probeCond: 7, probeMove: 8, foundCheck: 10, remove: 11, print: 12, notFound: 14, end: 17 },
  python: { enterMain: 13, declare: 2, hash: 5, probeCond: 6, probeMove: 7, foundCheck: 8, remove: 9, print: 10, notFound: 12, end: 12 },
};

function deleteCodeFor(lang: Language, key: number): string {
  if (lang === "c") {
    return `#include <stdio.h>
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        table[idx] = -1;
        printf("deleted\\n");
    } else {
        printf("not found\\n");
    }
    return 0;
}`;
  }
  if (lang === "cpp") {
    return `#include <iostream>
using namespace std;
int main() {
    int table[7] = {-1, -1, -1, 10, 17, -1, 20};
    int tvals[7] = {0, 0, 0, 100, 170, 0, 200};
    int key = ${key};
    int idx = key % 7;
    while (table[idx] != -1 && table[idx] != key) {
        idx = (idx + 1) % 7;
    }
    if (table[idx] == key) {
        table[idx] = -1;
        cout << "deleted" << endl;
    } else {
        cout << "not found" << endl;
    }
    return 0;
}`;
  }
  if (lang === "java") {
    return `public class Main {
    public static void main(String[] args) {
        int[] table = {-1, -1, -1, 10, 17, -1, 20};
        int[] tvals = {0, 0, 0, 100, 170, 0, 200};
        int key = ${key};
        int idx = key % 7;
        while (table[idx] != -1 && table[idx] != key) {
            idx = (idx + 1) % 7;
        }
        if (table[idx] == key) {
            table[idx] = -1;
            System.out.println("deleted");
        } else {
            System.out.println("not found");
        }
    }
}`;
  }
  return `def main():
    table = [None, None, None, 10, 17, None, 20]
    tvals = [0, 0, 0, 100, 170, 0, 200]
    key = ${key}
    idx = key % 7
    while table[idx] is not None and table[idx] != key:
        idx = (idx + 1) % 7
    if table[idx] == key:
        table[idx] = None
        print("deleted")
    else:
        print("not found")
main()`;
}

export function deleteCodeAll(key: number): Record<Language, string> {
  return { c: deleteCodeFor("c", key), cpp: deleteCodeFor("cpp", key), java: deleteCodeFor("java", key), python: deleteCodeFor("python", key) };
}

export const deleteCode = deleteCodeAll(17);

export function buildDeleteTrace(lang: Language, rawKey = 17): PipelineStage[] {
  const L = DELETE_LINES[lang];
  const { table, tvals } = prefilledTable();
  const key = Math.round(rawKey);
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Declare the table and the key to delete", `Deleting key ${key} from the pre-filled table.`, L.declare, tableSnapshot(table, tvals)));

  let idx = ((key % SIZE) + SIZE) % SIZE;
  stages.push(stage(`hash(${key}) = ${key} % ${SIZE} = ${idx}`, `Key ${key} hashes to index ${idx}; the probe starts there.`, L.hash, tableSnapshot(table, tvals, { active: [idx] })));

  idx = probeForKey(table, tvals, key, L, stages);
  const found = table[idx] === key;

  stages.push(
    stage(found ? `Slot ${idx} holds ${key}` : `Slot ${idx} is empty`, found ? "Match found, this is the slot to remove." : "The probe reached an empty slot, this key isn't in the table, so there's nothing to delete.", L.foundCheck, tableSnapshot(table, tvals, { active: [idx] }))
  );

  if (found) {
    table[idx] = null;
    stages.push(
      stage(
        `table[${idx}] = empty`,
        "The slot is marked empty again. (A naive marking like this can break the probe chain for other keys that collided here and probed past it, real implementations use a \"tombstone\" marker instead.)",
        L.remove,
        tableSnapshot(table, tvals, { active: [idx] })
      )
    );
    stages.push(stage("Print confirmation", `${PRINT_VERB[lang]} "deleted".`, L.print, tableSnapshot(table, tvals), "deleted"));
  } else {
    stages.push(stage("Print not found", `${PRINT_VERB[lang]} "not found".`, L.notFound, tableSnapshot(table, tvals), "not found"));
  }
  if (PROGRAM_END[lang]) {
    const finalOutput = found ? "deleted" : "not found";
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, tableSnapshot(table, tvals, { active: [idx] }), finalOutput));
  }

  return stages;
}

/* ----------------------------- 2 Sum Problem ----------------------------- */

const TWOSUM_LINES: Record<Language, { enterMain: number; declare: number; cond: number; complement: number; lookup: number; found: number; insert: number; end: number }> = {
  c: { enterMain: 2, declare: 5, cond: 7, complement: 8, lookup: 10, found: 14, insert: 21, end: 25 },
  cpp: { enterMain: 4, declare: 7, cond: 8, complement: 9, lookup: 10, found: 11, insert: 14, end: 17 },
  java: { enterMain: 3, declare: 6, cond: 7, complement: 8, lookup: 9, found: 10, insert: 13, end: 16 },
  python: { enterMain: 11, declare: 4, cond: 5, complement: 6, lookup: 7, found: 8, insert: 10, end: 10 },
};

export const twoSumCode: Record<Language, string> = {
  c: `#include <stdio.h>
int main() {
    int nums[7] = {4, 9, 2, 13, 7, 1, 6};
    int target = 10;
    int keys[20], vals[20];
    for (int i = 0; i < 20; i++) keys[i] = -1;
    for (int i = 0; i < 7; i++) {
        int complement = target - nums[i];
        int idx = complement % 20;
        while (keys[idx] != -1 && keys[idx] != complement) {
            idx = (idx + 1) % 20;
        }
        if (keys[idx] == complement) {
            printf("%d %d\\n", vals[idx], i);
            return 0;
        }
        int hidx = nums[i] % 20;
        while (keys[hidx] != -1) {
            hidx = (hidx + 1) % 20;
        }
        keys[hidx] = nums[i];
        vals[hidx] = i;
    }
    return 0;
}`,
  cpp: `#include <iostream>
#include <unordered_map>
using namespace std;
int main() {
    int nums[7] = {4, 9, 2, 13, 7, 1, 6};
    int target = 10;
    unordered_map<int, int> seen;
    for (int i = 0; i < 7; i++) {
        int complement = target - nums[i];
        if (seen.find(complement) != seen.end()) {
            cout << seen[complement] << " " << i << endl;
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}`,
  java: `import java.util.HashMap;
public class Main {
    public static void main(String[] args) {
        int[] nums = {4, 9, 2, 13, 7, 1, 6};
        int target = 10;
        HashMap<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                System.out.println(seen.get(complement) + " " + i);
                return;
            }
            seen.put(nums[i], i);
        }
    }
}`,
  python: `def main():
    nums = [4, 9, 2, 13, 7, 1, 6]
    target = 10
    seen = {}
    for i in range(len(nums)):
        complement = target - nums[i]
        if complement in seen:
            print(seen[complement], i)
            return
        seen[nums[i]] = i
main()`,
};

export function buildTwoSumTrace(lang: Language): PipelineStage[] {
  const L = TWOSUM_LINES[lang];
  const nums = [4, 9, 2, 13, 7, 1, 6];
  const target = 10;
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];
  const seen = new Map<number, number>();
  const done: number[] = [];
  const counter = () => ({ label: "target", value: target });

  stages.push(stage("Declare nums, target, and an empty map", `nums = [${nums.join(", ")}]; target = ${target}. The map starts empty.`, L.declare, snapshot(nums, { counter: counter() })));

  for (let i = 0; i < nums.length; i++) {
    stages.push(stage(`Check i < ${nums.length}`, `i = ${i}: within bounds, so the loop body runs.`, L.cond, snapshot(nums, { active: [i], done: [...done], counter: counter() })));
    const complement = target - nums[i];
    stages.push(stage(`complement = ${target} - ${nums[i]} = ${complement}`, `The value that would complete the pair with nums[${i}] = ${nums[i]} is ${complement}.`, L.complement, snapshot(nums, { active: [i], done: [...done], counter: counter() })));

    if (seen.has(complement)) {
      const j = seen.get(complement)!;
      stages.push(
        stage(`${complement} is in the map`, `complement ${complement} was already seen at index ${j}, a matching pair is found.`, L.lookup, snapshot(nums, { active: [j, i], done: [...done], counter: counter() }))
      );
      stages.push(stage("Print the indices and return", `${PRINT_VERB[lang]} "${j} ${i}", then exits immediately.`, L.found, snapshot(nums, { active: [j, i], counter: counter() }), `${j} ${i}`));
      if (PROGRAM_END[lang]) {
        stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(nums, { active: [j, i], counter: counter() }), `${j} ${i}`));
      }
      return stages;
    }
    stages.push(stage(`${complement} is not in the map`, `No earlier value sums with nums[${i}] to ${target}, so the search continues.`, L.lookup, snapshot(nums, { active: [i], done: [...done], counter: counter() })));

    seen.set(nums[i], i);
    done.push(i);
    stages.push(stage(`map[${nums[i]}] = ${i}`, `nums[${i}] = ${nums[i]} is stored in the map, in case a later element needs it as a complement.`, L.insert, snapshot(nums, { done: [...done], counter: counter() })));
  }

  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, snapshot(nums, { done: [...done], counter: counter() })));
  }

  return stages;
}
