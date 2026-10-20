import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { RottenOrangesState, RottenOrangesInput, Cell } from "./types";

function push(
  steps: ExecutionStep<RottenOrangesState>[],
  grid: Cell[][],
  minute: number,
  freshRemaining: number,
  justRotted: [number, number][],
  tag: string,
  explanation: string,
  result: number | null = null,
  isFinal = false
) {
  steps.push({
    state: { grid: grid.map((row) => [...row]), minute, freshRemaining, justRotted, result },
    tag,
    explanation,
    isFinal,
  });
}

export function runRottenOranges(input: RottenOrangesInput): ExecutionTrace<RottenOrangesState> {
  const grid = input.grid.map((row) => [...row]);
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const steps: ExecutionStep<RottenOrangesState>[] = [];

  let freshRemaining = 0;
  let queue: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === "fresh") freshRemaining++;
      else if (grid[r][c] === "rotten") queue.push([r, c]);
    }
  }

  push(steps, grid, 0, freshRemaining, [...queue], "start", `Minute 0: ${queue.length} initially-rotten orange(s), ${freshRemaining} fresh orange(s) to go.`);

  let minute = 0;
  const deltas = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  while (queue.length > 0 && freshRemaining > 0) {
    minute++;
    const next: [number, number][] = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === "fresh") {
          grid[nr][nc] = "rotten";
          freshRemaining--;
          next.push([nr, nc]);
        }
      }
    }
    if (next.length === 0) break;
    push(
      steps,
      grid,
      minute,
      freshRemaining,
      next,
      "spread",
      `Minute ${minute}: ${next.length} orange(s) rot. ${freshRemaining} fresh orange(s) remain.`
    );
    queue = next;
  }

  if (freshRemaining > 0) {
    push(steps, grid, minute, freshRemaining, [], "unreachable", `${freshRemaining} fresh orange(s) can never be reached — result is -1.`, -1, true);
  } else {
    push(steps, grid, minute, freshRemaining, [], "done", `Every orange rotted. It took ${minute} minute(s).`, minute, true);
  }

  return { operationLabel: "Rotten Oranges", steps };
}

export const rottenOrangesOperation: OperationDef<RottenOrangesInput, RottenOrangesState> = {
  id: "rotten-oranges",
  label: "Simulate",
  description:
    "Every minute, each rotten orange rots its orthogonally-adjacent fresh neighbors. Find the minimum minutes until no fresh orange remains, or -1 if some fresh orange is unreachable.",
  run: runRottenOranges,
  complexity: {
    time: { single: "O(rows × cols) — each cell is enqueued and processed at most once" },
    space: "O(rows × cols) for the BFS queue",
    notes: ["This is multi-source BFS: every initially-rotten cell starts in the queue at once, so each BFS 'level' corresponds to exactly one minute."],
  },
  sourceByLanguage: {
    cpp: {
      code: `int orangesRotting(vector<vector<int>>& grid) {
    int rows = grid.size(), cols = grid[0].size();
    queue<pair<int,int>> q;
    int fresh = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 1) fresh++;
            else if (grid[r][c] == 2) q.push({r, c});
        }
    int minutes = 0;
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    while (!q.empty() && fresh > 0) {
        int size = q.size();
        bool rottedAny = false;
        for (int i = 0; i < size; i++) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    q.push({nr, nc});
                    rottedAny = true;
                }
            }
        }
        if (rottedAny) minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
      lineMap: { start: 9, spread: 21, unreachable: 27, done: 27 },
    },
    python: {
      code: `def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                fresh += 1
            elif grid[r][c] == 2:
                queue.append((r, c))
    minutes = 0
    deltas = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    while queue and fresh > 0:
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for dr, dc in deltas:
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`,
      lineMap: { start: 10, spread: 21, unreachable: 23, done: 23 },
    },
    java: {
      code: `int orangesRotting(int[][] grid) {
    int rows = grid.length, cols = grid[0].length;
    Queue<int[]> queue = new LinkedList<>();
    int fresh = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 1) fresh++;
            else if (grid[r][c] == 2) queue.add(new int[]{r, c});
        }
    int minutes = 0;
    int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!queue.isEmpty() && fresh > 0) {
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            int[] cell = queue.poll();
            for (int d = 0; d < 4; d++) {
                int nr = cell[0] + dr[d], nc = cell[1] + dc[d];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    queue.add(new int[]{nr, nc});
                }
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
      lineMap: { start: 9, spread: 23, unreachable: 25, done: 25 },
    },
    c: {
      code: `int orangesRotting(int grid[][MAX_C], int rows, int cols) {
    int qr[MAX_C * MAX_C][2];
    int head = 0, tail = 0;
    int fresh = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 1) fresh++;
            else if (grid[r][c] == 2) { qr[tail][0] = r; qr[tail][1] = c; tail++; }
        }
    int minutes = 0;
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    while (head < tail && fresh > 0) {
        int size = tail - head;
        for (int i = 0; i < size; i++) {
            int r = qr[head][0], c = qr[head][1]; head++;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    qr[tail][0] = nr; qr[tail][1] = nc; tail++;
                }
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
      lineMap: { start: 9, spread: 23, unreachable: 25, done: 25 },
    },
  },
};
