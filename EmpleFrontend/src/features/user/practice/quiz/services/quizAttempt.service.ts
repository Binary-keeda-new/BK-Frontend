import { getSessionToken } from "@descope/web-js-sdk";
import { parseJsonResponse } from "@/shared/utils/api";
import type {
  QuizAttemptResponse,
  QuizAttemptResultResponse,
  QuizRankData,
  SaveAnswerPayload,
  SubmitAttemptPayload
} from "../types/quizAttempt.types";
import type { SaveOutcome } from "../utils/autosave";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function buildApiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    const token = getSessionToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const authHeaders = await getAuthHeaders();

  const res = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...authHeaders,
      ...(init?.headers || {}),
    },
    credentials: "include",
  });

  return parseJsonResponse<T>(res);
}

export async function startQuizAttempt(
  quizId: string
): Promise<QuizAttemptResponse> {
  return request<QuizAttemptResponse>(`/api/v1/quizzes/${quizId}/attempts`, {
    method: "POST",
  });
}

export async function getQuizAttempt(
  attemptId: string
): Promise<QuizAttemptResponse> {
  return request<QuizAttemptResponse>(`/api/v1/quiz-attempts/${attemptId}`, {
    method: "GET",
  });
}

export async function saveQuizAnswer(
  attemptId: string,
  payload: SaveAnswerPayload
): Promise<SaveOutcome> {
  const res = await fetch(buildApiUrl(`/api/v1/quiz-attempts/${attemptId}/answer`), {
    method: "PATCH",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
    credentials: "include",
    keepalive: true, // lets the last save finish if the tab is closed
  });
  if (res.ok) return { kind: "saved" };

  const body = await res.json().catch(() => null);
  if (body?.code === "STALE_ANSWER") {
    const ids: string[] | undefined = body.data.selectedOptionIds;
    return { kind: "stale", selected: ids?.length ? ids : body.data.selectedOptions, seq: body.data.seq };
  }
  if (body?.code === "TIME_OVER" || body?.code === "ATTEMPT_CLOSED") return { kind: "closed" };
  if (body?.code === "INVALID_ANSWER") return { kind: "rejected" };
  return { kind: "retry" };
}

export async function submitQuizAttempt(
  attemptId: string,
  payload: SubmitAttemptPayload
): Promise<QuizAttemptResultResponse> {
  return request<QuizAttemptResultResponse>(
    `/api/v1/quiz-attempts/${attemptId}/submit`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function getQuizAttemptResult(
  attemptId: string
): Promise<QuizAttemptResultResponse> {
  return request<QuizAttemptResultResponse>(
    `/api/v1/quiz-attempts/${attemptId}/result`,
    {
      method: "GET",
    }
  );
}

export async function getQuizAttemptRank(
  attemptId: string
): Promise<{ success: boolean; data: QuizRankData }> {
  return request(`/api/v1/quiz-attempts/${attemptId}/rank`, { method: "GET" });
}
