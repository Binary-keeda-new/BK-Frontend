import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { jobSchedulingCode, buildJobSchedulingTrace } from "@/features/visualizer/lib/job-scheduling-trace";

const quizFor = () => [
  {
    question: "Why is a queue (not a stack) the natural structure for Round Robin job scheduling?",
    options: [
      "A job that doesn't finish its time slice must go to the BACK of the line, behind every job that hasn't had a turn yet, preserving fair FIFO order; a stack would unfairly let it jump ahead of everyone else",
      "A queue is simply faster than a stack",
      "A stack cannot store more than a few jobs",
      "It doesn't matter, a stack would work identically",
    ],
    answerIndex: 0,
    explanation: "Fairness in Round Robin depends on every job waiting its turn in arrival order; re-enqueuing at the back (not the top of a stack) is what guarantees no job is starved.",
  },
  {
    question: "Jobs J1(5), J2(3), J3(8) arrive in that order with quantum = 3. Which job finishes FIRST?",
    options: ["J2", "J1", "J3", "They all finish at the same time"],
    answerIndex: 0,
    explanation: "J2's burst time (3) exactly matches the quantum, so its very first turn finishes it completely, at time 6, before J1 or J3 (both needing multiple turns) can finish.",
  },
  {
    question: "What happens when a job's remaining burst time is LESS than the quantum?",
    options: [
      "It runs for only its remaining time (not the full quantum) and then completes, it is never re-enqueued",
      "It is forced to run for the full quantum anyway, going negative",
      "It is discarded without running",
      "It always gets re-enqueued regardless of remaining time",
    ],
    answerIndex: 0,
    explanation: "The time slice actually used is min(remaining, quantum); once remaining reaches 0 the job is done and leaves the ready queue for good.",
  },
  {
    question: "What determines whether a job is re-enqueued after its time slice?",
    options: [
      "Whether its remaining burst time is still greater than 0 after this turn",
      "Whether it is the first job that arrived",
      "A fixed limit of exactly 2 turns per job",
      "Jobs are always re-enqueued, even after finishing",
    ],
    answerIndex: 0,
    explanation: "If remaining > 0 after running one quantum, the job isn't finished and goes to the back of the queue to wait for its next turn; if remaining == 0, it's complete.",
  },
  {
    question: "Why is this called 'Round Robin'?",
    options: [
      "Every job gets a fixed-size turn (the quantum) in a repeating cycle, like players taking turns around a table, rather than one job monopolizing the CPU",
      "It's named after the Round Robin tournament format, which has nothing to do with CPU scheduling",
      "Jobs are chosen at random each turn",
      "It always processes jobs in reverse order of arrival",
    ],
    answerIndex: 0,
    explanation: "Round Robin cycles through every ready job a fixed slice at a time, preventing any single job from hogging the CPU, a textbook fairness guarantee that a FIFO queue provides for free.",
  },
];

const matchFor = () => [
  { id: "quantum", term: "Quantum / Time Slice", definition: "The fixed maximum amount of CPU time a job gets per turn" },
  { id: "readyqueue", term: "Ready Queue", definition: "The FIFO queue holding every job waiting for its next turn on the CPU" },
  { id: "requeue", term: "Re-enqueue", definition: "Placing an unfinished job at the BACK of the ready queue after its turn ends" },
  { id: "burst", term: "Burst Time", definition: "The total CPU time a job needs to run to completion" },
  { id: "starvation", term: "No starvation", definition: "Because jobs always rejoin at the back, every job is guaranteed to get another turn" },
];

export const jobSchedulingContent: TopicContent = {
  fileName: { c: "scheduler.c", cpp: "scheduler.cpp", java: "Main.java", python: "scheduler.py" },
  code: jobSchedulingCode,
  pipeline: {
    c: buildJobSchedulingTrace("c"),
    cpp: buildJobSchedulingTrace("cpp"),
    java: buildJobSchedulingTrace("java"),
    python: buildJobSchedulingTrace("python"),
  },

  problemStatement:
    "Three jobs arrive in order: J1 (burst time 5), J2 (burst time 3), J3 (burst time 8). Using Round Robin scheduling with a time quantum of 3, repeatedly dequeue the front job, run it for up to one quantum, and re-enqueue it at the back of the ready queue if it isn't finished, until every job has completed.",

  quiz: { c: quizFor(), cpp: quizFor(), java: quizFor(), python: quizFor() },
  match: { c: matchFor(), cpp: matchFor(), java: matchFor(), python: matchFor() },

  complexity: {
    time: "O(n * ceil(burst / quantum))",
    space: "O(n)",
    explanation:
      "Each job is dequeued and re-enqueued once per quantum's worth of its remaining burst time, so a job with burst time B needs ceil(B / quantum) turns before it completes. Every turn is O(1) work (one dequeue, one decrement, at most one enqueue), so total time is proportional to the sum of turns taken across all n jobs. Space is O(n), the ready queue never holds more than the n jobs currently in the system.",
    proof:
      "For a single job with burst time B and quantum Q, it needs exactly ceil(B / Q) turns to reach 0 remaining burst (each turn reduces it by at most Q, and the last turn may use less).\n\n" +
      "Summed across n jobs with burst times B1..Bn, total turns = sum(ceil(Bi / Q)) for i = 1..n.\n\n" +
      "Each turn does O(1) work: one dequeue (O(1) from the front), a comparison and subtraction, and at most one enqueue (O(1) at the back), so total time is O(sum(ceil(Bi / Q))), linear in the total work, not the number of jobs squared.\n\n" +
      "Space: the ready queue holds at most n job records at any instant (nothing is ever duplicated, a job is either waiting in the queue or currently running, never both), so O(n) space.",
  },

  referenceTable: {
    c: {
      title: "Round Robin Trace (quantum = 3)",
      columns: ["Time", "Job Run", "Remaining After", "Queue After"],
      rows: [
        ["0 -> 3", "J1 runs 3", "J1: 2", "[J2(3), J3(8), J1(2)]"],
        ["3 -> 6", "J2 runs 3", "J2: 0 (done)", "[J3(8), J1(2)]"],
        ["6 -> 9", "J3 runs 3", "J3: 5", "[J1(2), J3(5)]"],
        ["9 -> 11", "J1 runs 2", "J1: 0 (done)", "[J3(5)]"],
        ["11 -> 14", "J3 runs 3", "J3: 2", "[J3(2)]"],
        ["14 -> 16", "J3 runs 2", "J3: 0 (done)", "[]"],
      ],
    },
    cpp: {
      title: "Round Robin Trace (quantum = 3)",
      columns: ["Time", "Job Run", "Remaining After", "Queue After"],
      rows: [
        ["0 -> 3", "J1 runs 3", "J1: 2", "[J2(3), J3(8), J1(2)]"],
        ["3 -> 6", "J2 runs 3", "J2: 0 (done)", "[J3(8), J1(2)]"],
        ["6 -> 9", "J3 runs 3", "J3: 5", "[J1(2), J3(5)]"],
        ["9 -> 11", "J1 runs 2", "J1: 0 (done)", "[J3(5)]"],
        ["11 -> 14", "J3 runs 3", "J3: 2", "[J3(2)]"],
        ["14 -> 16", "J3 runs 2", "J3: 0 (done)", "[]"],
      ],
    },
    java: {
      title: "Round Robin Trace (quantum = 3)",
      columns: ["Time", "Job Run", "Remaining After", "Queue After"],
      rows: [
        ["0 -> 3", "J1 runs 3", "J1: 2", "[J2(3), J3(8), J1(2)]"],
        ["3 -> 6", "J2 runs 3", "J2: 0 (done)", "[J3(8), J1(2)]"],
        ["6 -> 9", "J3 runs 3", "J3: 5", "[J1(2), J3(5)]"],
        ["9 -> 11", "J1 runs 2", "J1: 0 (done)", "[J3(5)]"],
        ["11 -> 14", "J3 runs 3", "J3: 2", "[J3(2)]"],
        ["14 -> 16", "J3 runs 2", "J3: 0 (done)", "[]"],
      ],
    },
    python: {
      title: "Round Robin Trace (quantum = 3)",
      columns: ["Time", "Job Run", "Remaining After", "Queue After"],
      rows: [
        ["0 -> 3", "J1 runs 3", "J1: 2", "[J2(3), J3(8), J1(2)]"],
        ["3 -> 6", "J2 runs 3", "J2: 0 (done)", "[J3(8), J1(2)]"],
        ["6 -> 9", "J3 runs 3", "J3: 5", "[J1(2), J3(5)]"],
        ["9 -> 11", "J1 runs 2", "J1: 0 (done)", "[J3(5)]"],
        ["11 -> 14", "J3 runs 3", "J3: 2", "[J3(2)]"],
        ["14 -> 16", "J3 runs 2", "J3: 0 (done)", "[]"],
      ],
    },
  },

  arrayLabel: "Ready Queue",
};
