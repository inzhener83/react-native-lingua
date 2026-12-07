export type StreamSession = {
  apiKey: string;
  userId: string;
  token: string;
};

export async function getStreamSession(accessToken: string): Promise<StreamSession> {
  const response = await fetch("/api/stream-token", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(`Stream token request failed (${response.status})`);
  }

  const data: unknown = await response.json();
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

export async function startStreamLessonCall(accessToken: string, lessonId: string, languageCode: string) {
  const response = await fetch("/api/stream-call", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lessonId, languageCode }),
  });
  if (!response.ok) throw new Error("Could not start the audio call. Try again.");

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string"
    || !("type" in data) || data.type !== "audio_call") {
    throw new Error("Could not start the audio call. Try again.");
  }
  return { id: data.id, type: data.type };
}
