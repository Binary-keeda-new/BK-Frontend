import { describe, it, expect } from "vitest";
import { runPush, runPop, runPeek, runIsEmpty } from "./engine";

describe("stack", () => {
  it("pushes onto an empty stack", () => {
    const trace = runPush({ stack: [], value: 5 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.stack).toEqual([5]);
  });

  it("pushes onto a non-empty stack (LIFO order)", () => {
    const trace = runPush({ stack: [1, 2], value: 3 });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.stack).toEqual([1, 2, 3]);
  });

  it("pops the most recently pushed value", () => {
    const trace = runPop({ stack: [1, 2, 3] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.stack).toEqual([1, 2]);
  });

  it("rejects popping an empty stack (underflow)", () => {
    const trace = runPop({ stack: [] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.tag).toBe("error");
    expect(last.isFinal).toBe(true);
  });

  it("peek returns the top without modifying the stack", () => {
    const trace = runPeek({ stack: [1, 2, 3] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.state.stack).toEqual([1, 2, 3]);
    expect(last.state.highlight).toBe(2);
  });

  it("rejects peeking an empty stack", () => {
    const trace = runPeek({ stack: [] });
    const last = trace.steps[trace.steps.length - 1];
    expect(last.tag).toBe("error");
  });

  it("reports empty and non-empty correctly", () => {
    expect(runIsEmpty({ stack: [] }).steps[0].explanation).toMatch(/empty/i);
    expect(runIsEmpty({ stack: [1] }).steps[0].explanation).toMatch(/not empty/i);
  });
});
