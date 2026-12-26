import type {
  StandardATSResult,
  AIATSResult,
  ATSApiResponse,
} from '../types/ats.types';
import { ATSRequestError } from '../utils/atsErrors';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';


   //HELPERS

async function handleResponse<T>(response: Response): Promise<T> {
  let data: ATSApiResponse<T> & {
    code?: string;
    coinsCharged?: boolean;
    coinsRefunded?: boolean;
  };
  try {
    data = await response.json();
  } catch {
    throw new ATSRequestError(`Request failed with status ${response.status}`, { status: response.status });
  }

  if (!response.ok || !data.success) {
    throw new ATSRequestError(data.message || `Request failed with status ${response.status}`, {
      status: response.status,
      code: data.code,
      coinsCharged: data.coinsCharged,
      coinsRefunded: data.coinsRefunded,
    });
  }

  if (!data.data) {
    throw new ATSRequestError('No data returned from the server', { status: response.status });
  }

  return data.data;
}


   //STANDARD ATS


export async function analyzeStandard(
  file: File,
  jobDescription: string,
  sessionToken?: string,
  idempotencyKey?: string
): Promise<StandardATSResult> {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobDescription', jobDescription);
  if (idempotencyKey) {
    formData.append('idempotencyKey', idempotencyKey);
  }

  const headers: Record<string, string> = {};
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/ats/standard`, {
    method: 'POST',
    headers,
    body: formData,
  });

  return handleResponse<StandardATSResult>(response);
}


   //AI ATS


export async function analyzeAI(
  file: File,
  jobDescription: string,
  sessionToken?: string,
  idempotencyKey?: string
): Promise<AIATSResult> {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobDescription', jobDescription);
  if (idempotencyKey) {
    formData.append('idempotencyKey', idempotencyKey);
  }

  const headers: Record<string, string> = {};
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/ats/ai`, {
    method: 'POST',
    headers,
    body: formData,
  });

  return handleResponse<AIATSResult>(response);
}
