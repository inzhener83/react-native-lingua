export type StreamSession = {
  apiKey: string;
  userId: string;
  token: string;
};

async function requestStreamApi<T>(
  path: string,
  options: RequestInit,
  readResponse: (response: Response) => T,
  timeout = 25_000,
): Promise<Awaited<T>> {
  const origin = process.env.EXPO_PUBLIC_STREAM_API_ORIGIN?.trim();
  if (!origin && !__DEV__) throw new Error("This build has no Stream API URL configured.");
  const url = origin ? new URL(origin) : null;
  if (url && (url.protocol !== "https:" || url.username || url.password)) {
    throw new Error("The Stream API origin must use HTTPS.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url ? new URL(path, url).href : path, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error(`Stream API request failed (${response.status}).`);
    return await readResponse(response);
  } finally {
    clearTimeout(timer);
  }
}

export async function getStreamSession(accessToken: string): Promise<StreamSession> {
  const data: unknown = await requestStreamApi("/api/stream-token", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  }, (response) => response.json());
  if (
    !data ||
    typeof data !== "object" ||
    !("apiKey" in data) ||
    typeof data.apiKey !== "string" ||
    !("userId" in data) ||
    typeof data.userId !== "string" ||
    !("token" in data) ||
    typeof data.token !== "string"
  ) {
    throw new Error("Stream token response is invalid");
  }

  return { apiKey: data.apiKey, userId: data.userId, token: data.token };
}

export async function prepareStreamLessonCall(accessToken: string) {
  const data: unknown = await requestStreamApi("/api/stream-call", {
    headers: { Authorization: `Bearer ${accessToken}` },
  }, (response) => response.json());
  if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string") {
    throw new Error("Could not prepare an audio call.");
  }
  return data.id;
}

export async function startStreamLessonCall(
  accessToken: string,
  id: string,
  lessonId: string,
  languageCode: string,
  teacher: boolean,
) {
  const data: unknown = await requestStreamApi("/api/stream-call", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, lessonId, languageCode, teacher }),
  }, (response) => response.json(), 40_000);
  if (!data || typeof data !== "object" || !("id" in data) || data.id !== id
    || !("type" in data) || data.type !== "audio_call" || !("teacher" in data) || typeof data.teacher !== "boolean") {
    throw new Error("Could not start the audio call. Try again.");
  }
  return { id, type: data.type, teacher: data.teacher };
}

export async function endStreamLessonCall(accessToken: string, id: string) {
  await requestStreamApi(`/api/stream-call?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  }, () => undefined);
}
