import { getSessionToken } from "@descope/web-js-sdk";
import { parseJsonResponse } from "@/shared/utils/api";
import { isLocalhostUrl } from "@/shared/utils/imageUrl";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Absolute URLs (S3) are used as-is. Relative /uploads paths are prefixed with the API base.
 * A localhost URL is only acceptable when the app itself runs on localhost; otherwise the
 * backend is writing to its own ephemeral disk / misconfigured and we must not persist it.
 */
function normalizeUploadedUrl(url: string): string {
  const runningLocally =
    typeof window === "undefined" || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  const resolved = url.startsWith("http") ? url : `${API_BASE_URL}${url}`;
  if (!runningLocally && isLocalhostUrl(resolved)) {
    throw new Error("Upload failed: the server returned a local URL. Please contact support.");
  }
  return resolved;
}

type UploadImageResponse = {
  success: boolean;
  message: string;
  data: {
    url: string;
    filename: string;
  };
};

export async function uploadAdminImage(file: File, moduleName: string = 'misc'): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("module", moduleName);

  const headers: Record<string, string> = {};

  let token: string | null = getSessionToken() || null;
  if (!token && typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/api/v1/admin/uploads/image`, {
    method: "POST",
    headers,
    body: formData,
    credentials: "include",
  });

  const result = await parseJsonResponse<UploadImageResponse>(res);

  if (!result.success || !result.data?.url) {
    throw new Error(result.message || "Image upload failed");
  }

  return normalizeUploadedUrl(result.data.url);
}

export async function uploadUserImage(file: File, moduleName: string = 'misc'): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("module", moduleName);

  const headers: Record<string, string> = {};

  let token: string | null = getSessionToken() || null;
  if (!token && typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/api/v1/uploads/image`, {
    method: "POST",
    headers,
    body: formData,
    credentials: "include",
  });

  const result = await parseJsonResponse<UploadImageResponse>(res);

  if (!result.success || !result.data?.url) {
    throw new Error(result.message || "Image upload failed");
  }

  return normalizeUploadedUrl(result.data.url);
}

export async function uploadUserDocument(file: File, moduleName: string = 'resume'): Promise<string> {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("module", moduleName);

  const headers: Record<string, string> = {};

  let token: string | null = getSessionToken() || null;
  if (!token && typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/api/v1/uploads/document`, {
    method: "POST",
    headers,
    body: formData,
    credentials: "include",
  });

  const result = await parseJsonResponse<UploadImageResponse>(res);

  if (!result.success || !result.data?.url) {
    throw new Error(result.message || "Document upload failed");
  }

  return normalizeUploadedUrl(result.data.url);
}