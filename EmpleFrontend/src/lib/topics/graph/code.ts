import type { SourceByLanguage } from "@/lib/engine/types";

export const addVertexCode: SourceByLanguage = {
  cpp: {
    code: `bool addVertex(vector<int>& vertices, int v) {
    bool exists = find(vertices.begin(), vertices.end(), v) != vertices.end();
    if (exists) return false; // vertex already exists
    vertices.push_back(v);
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  python: {
    code: `def add_vertex(vertices, v):
    if v in vertices:
        return False  # vertex already exists
    vertices.append(v)
    return True`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `boolean addVertex(List<Integer> vertices, int v) {
    if (vertices.contains(v)) {
        return false; // vertex already exists
    }
    vertices.add(v);
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  c: {
    code: `bool addVertex(int vertices[], int* count, int v) {
    for (int i = 0; i < *count; i++) {
        if (vertices[i] == v) return false; // vertex already exists
    }
    vertices[(*count)++] = v;
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
};

export const addEdgeCode: SourceByLanguage = {
  cpp: {
    code: `bool addEdge(vector<int>& vertices, vector<pair<int,int>>& edges, bool directed, int from, int to) {
    bool hasBoth = count(vertices.begin(), vertices.end(), from) && count(vertices.begin(), vertices.end(), to);
    if (!hasBoth || from == to) return false; // missing vertex or self-loop
    for (auto& e : edges) {
        if ((e.first == from && e.second == to) || (!directed && e.first == to && e.second == from))
            return false; // edge already exists
    }
    edges.push_back({from, to});
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 8 },
  },
  python: {
    code: `def add_edge(vertices, edges, directed, u, v):
    if u not in vertices or v not in vertices or u == v:
        return False  # missing vertex or self-loop
    for a, b in edges:
        if (a, b) == (u, v) or (not directed and (a, b) == (v, u)):
            return False  # edge already exists
    edges.append((u, v))
    return True`,
    lineMap: { start: 1, error: 3, done: 7 },
  },
  java: {
    code: `boolean addEdge(List<Integer> vertices, List<int[]> edges, boolean directed, int from, int to) {
    if (!vertices.contains(from) || !vertices.contains(to) || from == to) {
        return false; // missing vertex or self-loop
    }
    for (int[] e : edges) {
        if ((e[0] == from && e[1] == to) || (!directed && e[0] == to && e[1] == from)) {
            return false; // edge already exists
        }
    }
    edges.add(new int[]{from, to});
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 10 },
  },
  c: {
    code: `bool addEdge(int adj[][MAX_V], int vertexCount, bool directed, int from, int to) {
    if (from >= vertexCount || to >= vertexCount || from == to) {
        return false; // missing vertex or self-loop
    }
    if (adj[from][to] || (!directed && adj[to][from])) {
        return false; // edge already exists
    }
    adj[from][to] = 1;
    if (!directed) adj[to][from] = 1;
    return true;
}`,
    lineMap: { start: 1, error: 3, done: 8 },
  },
};

export const removeEdgeCode: SourceByLanguage = {
  cpp: {
    code: `bool removeEdge(vector<pair<int,int>>& edges, bool directed, int from, int to) {
    for (size_t i = 0; i < edges.size(); i++) {
        bool match = (edges[i].first == from && edges[i].second == to) ||
                     (!directed && edges[i].first == to && edges[i].second == from);
        if (match) {
            edges.erase(edges.begin() + i);
            return true;
        }
    }
    return false; // edge not found
}`,
    lineMap: { start: 1, done: 6, error: 10 },
  },
  python: {
    code: `def remove_edge(edges, directed, u, v):
    for i, (a, b) in enumerate(edges):
        if (a, b) == (u, v) or (not directed and (a, b) == (v, u)):
            del edges[i]
            return True
    return False  # edge not found`,
    lineMap: { start: 1, done: 4, error: 6 },
  },
  java: {
    code: `boolean removeEdge(List<int[]> edges, boolean directed, int from, int to) {
    for (int i = 0; i < edges.size(); i++) {
        int[] e = edges.get(i);
        boolean match = (e[0] == from && e[1] == to) || (!directed && e[0] == to && e[1] == from);
        if (match) {
            edges.remove(i);
            return true;
        }
    }
    return false; // edge not found
}`,
    lineMap: { start: 1, done: 6, error: 10 },
  },
  c: {
    code: `bool removeEdge(int adj[][MAX_V], int vertexCount, bool directed, int from, int to) {
    if (!adj[from][to]) return false; // edge not found
    adj[from][to] = 0;
    if (!directed) adj[to][from] = 0;
    return true;
}`,
    lineMap: { start: 1, error: 2, done: 3 },
  },
};

export const bfsCode: SourceByLanguage = {
  cpp: {
    code: `vector<int> bfs(vector<int>& vertices, vector<vector<int>>& adj, int start) {
    if (find(vertices.begin(), vertices.end(), start) == vertices.end()) return {}; // invalid start vertex
    vector<int> order;
    vector<bool> visited(vertices.size(), false);
    queue<int> q;
    q.push(start);
    visited[start] = true;
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        order.push_back(v);
        for (int neighbor : adj[v]) {
            if (!visited[neighbor]) {
                visited[neighbor] = true;
                q.push(neighbor);
            }
        }
    }
    return order;
}`,
    lineMap: { error: 2, start: 6, visit: 11, enqueue: 15, done: 19 },
  },
  python: {
    code: `from collections import deque

def bfs(adj, vertices, start):
    if start not in vertices:
        return []  # invalid start vertex
    order = []
    visited = {start}
    queue = deque([start])
    while queue:
        v = queue.popleft()
        order.append(v)
        for neighbor in sorted(adj[v]):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return order`,
    lineMap: { error: 5, start: 8, visit: 11, enqueue: 15, done: 16 },
  },
  java: {
    code: `List<Integer> bfs(Map<Integer, List<Integer>> adj, List<Integer> vertices, int start) {
    if (!vertices.contains(start)) {
        return new ArrayList<>(); // invalid start vertex
    }
    List<Integer> order = new ArrayList<>();
    Set<Integer> visited = new HashSet<>();
    Queue<Integer> queue = new ArrayDeque<>();
    queue.add(start);
    visited.add(start);
    while (!queue.isEmpty()) {
        int v = queue.poll();
        order.add(v);
        for (int neighbor : adj.get(v)) {
            if (!visited.contains(neighbor)) {
                visited.add(neighbor);
                queue.add(neighbor);
            }
        }
    }
    return order;
}`,
    lineMap: { error: 3, start: 8, visit: 12, enqueue: 16, done: 20 },
  },
  c: {
    code: `int bfs(int adj[][MAX_V], bool exists[], int vertexCount, int start, int order[]) {
    if (!exists[start]) return -1; // invalid start vertex
    bool visited[MAX_V] = { false };
    int queue[MAX_V], front = 0, back = 0, orderLen = 0;
    queue[back++] = start;
    visited[start] = true;
    while (front < back) {
        int v = queue[front++];
        order[orderLen++] = v;
        for (int neighbor = 0; neighbor < vertexCount; neighbor++) {
            if (adj[v][neighbor] && !visited[neighbor]) {
                visited[neighbor] = true;
                queue[back++] = neighbor;
            }
        }
    }
    return orderLen;
}`,
    lineMap: { error: 2, start: 5, visit: 9, enqueue: 13, done: 17 },
  },
};

export const dfsCode: SourceByLanguage = {
  cpp: {
    code: `vector<int> dfs(vector<int>& vertices, vector<vector<int>>& adj, int start) {
    if (find(vertices.begin(), vertices.end(), start) == vertices.end()) return {}; // invalid start vertex
    vector<int> order;
    vector<bool> visited(vertices.size(), false);
    vector<int> stack;
    stack.push_back(start);
    while (!stack.empty()) {
        int v = stack.back();
        stack.pop_back();
        if (visited[v]) {
            continue; // already visited, skip
        }
        visited[v] = true;
        order.push_back(v);
        for (int i = adj[v].size() - 1; i >= 0; i--) {
            int neighbor = adj[v][i];
            if (!visited[neighbor]) {
                stack.push_back(neighbor);
            }
        }
    }
    return order;
}`,
    lineMap: { error: 2, start: 6, pop: 9, "skip-visited": 11, visit: 14, push: 18, done: 22 },
  },
  python: {
    code: `def dfs(adj, vertices, start):
    if start not in vertices:
        return []  # invalid start vertex
    order = []
    visited = set()
    stack = [start]
    while stack:
        v = stack.pop()
        if v in visited:
            continue  # already visited, skip
        visited.add(v)
        order.append(v)
        for neighbor in sorted(adj[v], reverse=True):
            if neighbor not in visited:
                stack.append(neighbor)
    return order`,
    lineMap: { error: 3, start: 6, pop: 8, "skip-visited": 10, visit: 12, push: 15, done: 16 },
  },
  java: {
    code: `List<Integer> dfs(Map<Integer, List<Integer>> adj, List<Integer> vertices, int start) {
    if (!vertices.contains(start)) {
        return new ArrayList<>(); // invalid start vertex
    }
    List<Integer> order = new ArrayList<>();
    Set<Integer> visited = new HashSet<>();
    Deque<Integer> stack = new ArrayDeque<>();
    stack.push(start);
    while (!stack.isEmpty()) {
        int v = stack.pop();
        if (visited.contains(v)) {
            continue; // already visited, skip
        }
        visited.add(v);
        order.add(v);
        List<Integer> neighbors = adj.get(v);
        for (int i = neighbors.size() - 1; i >= 0; i--) {
            int neighbor = neighbors.get(i);
            if (!visited.contains(neighbor)) {
                stack.push(neighbor);
            }
        }
    }
    return order;
}`,
    lineMap: { error: 3, start: 8, pop: 10, "skip-visited": 12, visit: 15, push: 20, done: 24 },
  },
  c: {
    code: `int dfs(int adj[][MAX_V], bool exists[], int vertexCount, int start, int order[]) {
    if (!exists[start]) return -1; // invalid start vertex
    bool visited[MAX_V] = { false };
    int stack[MAX_V], top = 0, orderLen = 0;
    stack[top++] = start;
    while (top > 0) {
        int v = stack[--top];
        if (visited[v]) {
            continue; // already visited, skip
        }
        visited[v] = true;
        order[orderLen++] = v;
        for (int neighbor = vertexCount - 1; neighbor >= 0; neighbor--) {
            if (adj[v][neighbor] && !visited[neighbor]) {
                stack[top++] = neighbor;
            }
        }
    }
    return orderLen;
}`,
    lineMap: { error: 2, start: 5, pop: 7, "skip-visited": 9, visit: 12, push: 15, done: 19 },
  },
};
