import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage } from "@/features/visualizer/lib/content-types";
import { PRINT_VERB, PROGRAM_END, snapshot, stage, introStages } from "@/features/visualizer/lib/trace-helpers";

interface JobSchedulingLines {
  enterMain: number;
  declare: number;
  loopEntry: number;
  dequeue: number;
  run: number;
  requeueEntry: number;
  requeueAction: number;
  complete: number;
  end: number;
}

const LINES: Record<Language, JobSchedulingLines> = {
  c: { enterMain: 4, declare: 8, loopEntry: 9, dequeue: 10, run: 14, requeueEntry: 16, requeueAction: 17, complete: 22, end: 26 },
  cpp: { enterMain: 5, declare: 11, loopEntry: 12, dequeue: 14, run: 16, requeueEntry: 18, requeueAction: 19, complete: 21, end: 25 },
  java: { enterMain: 9, declare: 15, loopEntry: 16, dequeue: 17, run: 19, requeueEntry: 21, requeueAction: 22, complete: 24, end: 28 },
  python: { enterMain: 20, declare: 9, loopEntry: 10, dequeue: 11, run: 13, requeueEntry: 15, requeueAction: 16, complete: 18, end: 18 },
};

export const jobSchedulingCode: Record<Language, string> = {
  c: `#include <stdio.h>
#include <string.h>
#define QUANTUM 3
int main() {
    char ids[10][4] = {"J1", "J2", "J3"};
    int remaining[10] = {5, 3, 8};
    int front = 0, rear = 3, count = 3;
    int time = 0;
    while (count > 0) {
        int idx = front;
        front = (front + 1) % 10;
        count--;
        int run = remaining[idx] < QUANTUM ? remaining[idx] : QUANTUM;
        remaining[idx] -= run;
        time += run;
        if (remaining[idx] > 0) {
            strcpy(ids[rear], ids[idx]);
            remaining[rear] = remaining[idx];
            rear = (rear + 1) % 10;
            count++;
        } else {
            printf("%s completed at time %d\\n", ids[idx], time);
        }
    }
    return 0;
}`,
  cpp: `#include <iostream>
#include <queue>
#include <utility>
#include <algorithm>
using namespace std;
int main() {
    queue<pair<string,int>> q;
    q.push({"J1", 5});
    q.push({"J2", 3});
    q.push({"J3", 8});
    int quantum = 3;
    int time = 0;
    while (!q.empty()) {
        auto current = q.front();
        q.pop();
        int run = min(current.second, quantum);
        current.second -= run;
        time += run;
        if (current.second > 0) {
            q.push(current);
        } else {
            cout << current.first << " completed at time " << time << endl;
        }
    }
    return 0;
}`,
  java: `import java.util.LinkedList;
import java.util.Queue;
public class Main {
    static class Job {
        String id;
        int remaining;
        Job(String id, int remaining) { this.id = id; this.remaining = remaining; }
    }
    public static void main(String[] args) {
        Queue<Job> q = new LinkedList<>();
        q.offer(new Job("J1", 5));
        q.offer(new Job("J2", 3));
        q.offer(new Job("J3", 8));
        int quantum = 3;
        int time = 0;
        while (!q.isEmpty()) {
            Job current = q.poll();
            int run = Math.min(current.remaining, quantum);
            current.remaining -= run;
            time += run;
            if (current.remaining > 0) {
                q.offer(current);
            } else {
                System.out.println(current.id + " completed at time " + time);
            }
        }
    }
}`,
  python: `from collections import deque

def main():
    q = deque()
    q.append(("J1", 5))
    q.append(("J2", 3))
    q.append(("J3", 8))
    quantum = 3
    time = 0
    while q:
        job_id, remaining = q.popleft()
        run = min(remaining, quantum)
        remaining -= run
        time += run
        if remaining > 0:
            q.append((job_id, remaining))
        else:
            print(f"{job_id} completed at time {time}")

main()`,
};

interface Job {
  id: string;
  remaining: number;
}

function queueSnapshot(queue: Job[], opts: { active?: number[] } = {}) {
  return snapshot(
    queue.map((j) => j.id),
    { secondary: queue.map((j) => j.remaining), ...opts }
  );
}

export function buildJobSchedulingTrace(lang: Language): PipelineStage[] {
  const L = LINES[lang];
  const QUANTUM = 3;
  let queue: Job[] = [
    { id: "J1", remaining: 5 },
    { id: "J2", remaining: 3 },
    { id: "J3", remaining: 8 },
  ];
  let time = 0;
  let completedLog = "";
  const stages: PipelineStage[] = [...introStages(lang, L.enterMain)];

  stages.push(stage("Set up the ready queue", "Three jobs arrive in order and are enqueued: J1 (burst 5), J2 (burst 3), J3 (burst 8). Quantum = 3 time units.", L.declare, queueSnapshot(queue)));

  let guard = 0;
  while (queue.length > 0 && guard < 20) {
    guard++;
    const job = queue.shift()!;
    stages.push(
      stage(
        `Dequeue the front job: ${job.id}`,
        `${job.id} is removed from the front of the queue (remaining burst: ${job.remaining}). A queue is essential here, FIFO order guarantees every job gets a turn before any job gets a second turn.`,
        L.dequeue,
        queueSnapshot(queue)
      )
    );

    const run = Math.min(job.remaining, QUANTUM);
    job.remaining -= run;
    time += run;
    stages.push(
      stage(
        `Run ${job.id} for ${run} unit(s)`,
        `${job.id} runs for min(remaining, quantum) = min(${job.remaining + run}, ${QUANTUM}) = ${run} time unit(s). Clock advances to t=${time}. Remaining burst for ${job.id} is now ${job.remaining}.`,
        L.run,
        queueSnapshot(queue)
      )
    );

    if (job.remaining > 0) {
      queue.push(job);
      stages.push(
        stage(
          `${job.id} isn't done, re-enqueue it`,
          `${job.id} still has ${job.remaining} unit(s) left, so it goes to the BACK of the queue to wait its turn again, this re-insertion is exactly why Round Robin needs a queue rather than a stack.`,
          L.requeueAction,
          queueSnapshot(queue, { active: [queue.length - 1] })
        )
      );
    } else {
      completedLog += `${job.id} completed at time ${time}\n`;
      stages.push(
        stage(
          `${job.id} is finished`,
          `${job.id}'s remaining burst hit 0 at time ${time}, it leaves the system entirely and is never re-enqueued.`,
          L.complete,
          queueSnapshot(queue),
          completedLog.trim()
        )
      );
    }
  }

  stages.push(stage("All jobs finished", `${PRINT_VERB[lang]} each completion line as it happened. Total time to finish all jobs: ${time}.`, L.end, queueSnapshot(queue), completedLog.trim()));
  if (PROGRAM_END[lang]) {
    stages.push(stage("End of Program", PROGRAM_END[lang]!, L.end, queueSnapshot(queue), completedLog.trim()));
  }

  return stages;
}
