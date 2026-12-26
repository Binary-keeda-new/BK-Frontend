// Saves answers to the server while the quiz runs: one request at a time per question,
// always the latest selection, numbered so the server can refuse an older one.

export type SaveOutcome =
  | { kind: "saved" }
  | { kind: "stale"; selected: string[]; seq: number } // a newer answer is already on the server
  | { kind: "closed" } // submitted or out of time
  | { kind: "rejected" } // the server will never accept this value
  | { kind: "retry" };

export type SaveStatus = "saved" | "saving" | "error";

type Entry = {
  selected: string[];
  seq: number;
  dirty: boolean;
  timer?: ReturnType<typeof setTimeout>;
  sending?: Promise<void>;
};

type Options = {
  save: (questionId: string, selected: string[], seq: number) => Promise<SaveOutcome>;
  onStatus?: (status: SaveStatus) => void;
  onStale?: (questionId: string, selected: string[]) => void;
  onClosed?: () => void;
  onChange?: () => void;
  retryMs?: number;
};

export class AnswerAutosaver {
  private entries = new Map<string, Entry>();
  private closed = false;
  private failed = new Set<string>();

  constructor(private readonly options: Options) {}

  /** Records what the server already holds. */
  seed(questionId: string, selected: string[], seq = 0) {
    this.entries.set(questionId, { selected, seq, dirty: false });
  }

  set(questionId: string, selected: string[], delayMs = 400, seq?: number) {
    const entry = this.entries.get(questionId) ?? { selected: [], seq: 0, dirty: false };
    entry.selected = selected;
    entry.seq = seq ?? entry.seq + 1;
    entry.dirty = true;
    this.entries.set(questionId, entry);
    this.failed.delete(questionId);
    this.changed();
    this.report(); // not saved until the server says so, including while waiting to be sent
    this.schedule(questionId, entry, delayMs);
  }

  seqOf(questionId: string) {
    return this.entries.get(questionId)?.seq;
  }

  /** Selections the server has not confirmed yet. */
  pending(): Record<string, { selected: string[]; seq: number }> {
    const out: Record<string, { selected: string[]; seq: number }> = {};
    for (const [id, entry] of this.entries) {
      if (entry.dirty) out[id] = { selected: entry.selected, seq: entry.seq };
    }
    return out;
  }

  /** Sends everything outstanding now and waits for the replies (one attempt each). */
  async flush(): Promise<void> {
    await Promise.all(
      [...this.entries].map(async ([id, entry]) => {
        if (entry.timer) clearTimeout(entry.timer);
        entry.timer = undefined;
        if (entry.sending) await entry.sending;
        if (entry.dirty) await this.send(id, entry);
      })
    );
  }

  stop() {
    this.closed = true;
    for (const entry of this.entries.values()) {
      if (entry.timer) clearTimeout(entry.timer);
    }
  }

  private schedule(id: string, entry: Entry, delayMs: number) {
    if (entry.timer) clearTimeout(entry.timer);
    if (this.closed) return;
    entry.timer = setTimeout(() => {
      entry.timer = undefined;
      // A request in flight reschedules the newer value when it returns.
      if (!entry.sending) void this.send(id, entry);
    }, delayMs);
  }

  private send(id: string, entry: Entry): Promise<void> {
    if (this.closed || !entry.dirty) return Promise.resolve();
    if (entry.sending) return entry.sending;

    const { selected, seq } = entry;
    this.options.onStatus?.("saving");

    entry.sending = this.options
      .save(id, selected, seq)
      .catch((): SaveOutcome => ({ kind: "retry" }))
      .then((outcome) => {
        entry.sending = undefined;
        const latest = entry.seq === seq;

        if (outcome.kind === "closed") {
          this.stop();
          this.options.onClosed?.();
          return;
        }
        if (outcome.kind === "retry") {
          this.failed.add(id);
          this.report();
          this.schedule(id, entry, this.options.retryMs ?? 3000);
          return;
        }
        if (outcome.kind === "stale") {
          entry.seq = Math.max(entry.seq, outcome.seq);
          entry.selected = outcome.selected;
          entry.dirty = false;
          this.options.onStale?.(id, outcome.selected);
        } else if (latest) {
          entry.dirty = false;
          if (outcome.kind === "rejected") this.failed.add(id);
          else this.failed.delete(id);
        }
        this.changed();
        this.report();
        if (entry.dirty) this.schedule(id, entry, 0);
      });

    return entry.sending;
  }

  private report() {
    if (this.failed.size) this.options.onStatus?.("error");
    else if ([...this.entries.values()].some((entry) => entry.dirty)) this.options.onStatus?.("saving");
    else this.options.onStatus?.("saved");
  }

  private changed() {
    this.options.onChange?.();
  }
}

/** Returns the running call if there is one, so two triggers cannot submit twice. */
export function singleFlight<T>(run: () => Promise<T>): () => Promise<T> {
  let active: Promise<T> | null = null;
  return () => {
    if (!active) {
      active = run().catch((error) => {
        active = null; // a failed submission may be tried again
        throw error;
      });
    }
    return active;
  };
}
