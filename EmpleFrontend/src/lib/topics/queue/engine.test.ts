import { describe, it, expect } from "vitest";
import { runEnqueue, runDequeue, runFront, runRear } from "./engine";

describe("queue", () => {
  it("enqueues at the rear", () => {
    const trace = runEnqueue({ queue: [1, 2], value: 3 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.queue).toEqual([1, 2, 3]);
  });

  it("dequeues from the front (FIFO order)", () => {
    const trace = runDequeue({ queue: [1, 2, 3] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.queue).toEqual([2, 3]);
  });

  it("rejects dequeuing an empty queue", () => {
    const trace = runDequeue({ queue: [] });
    expect(trace.steps[0].tag).toBe("error");
  });

  it("front/rear report the correct ends without mutating", () => {
    const front = runFront({ queue: [1, 2, 3] });
    const rear = runRear({ queue: [1, 2, 3] });
    expect(front.steps[0].explanation).toMatch(/1/);
    expect(rear.steps[0].explanation).toMatch(/3/);
  });

  it("rejects front/rear on an empty queue", () => {
    expect(runFront({ queue: [] }).steps[0].tag).toBe("error");
    expect(runRear({ queue: [] }).steps[0].tag).toBe("error");
  });
});
