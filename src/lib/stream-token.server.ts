import { auth0Config } from "@/lib/auth0";

const tokenLifetimeSeconds = 60 * 60;
const serverTokenLifetimeSeconds = 60 * 5;

export function readAccessToken(request: Request) {
  const authorization = request.headers.get("Authorization");
  return authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function streamUserId(auth0Subject: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(auth0Subject));
  return `lingua_${Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

export async function verifyAuth0User(accessToken: string): Promise<string | null> {
  const response = await fetch(`https://${auth0Config.domain}/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("sub" in data) || typeof data.sub !== "string") {
    return null;
  }
  return streamUserId(data.sub);
}

async function signToken(payload: Record<string, string | number | boolean>, secret: string) {
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body = base64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const message = `${header}.${body}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return `${message}.${base64Url(new Uint8Array(signature))}`;
}

async function postToStream(path: string, body: object, apiKey: string, secret: string, allowMissing = false) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const serverToken = await signToken(
    { server: true, iat: issuedAt, exp: issuedAt + serverTokenLifetimeSeconds },
    secret,
  );
  const response = await fetch(
    `https://video.stream-io-api.com/api/v2${path}?api_key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        Authorization: serverToken,
        "stream-auth-type": "jwt",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok && !(allowMissing && response.status === 404)) {
    const body: unknown = await response.json().catch(() => null);
    const code = body && typeof body === "object" && "code" in body && typeof body.code === "number"
      ? body.code : undefined;
    throw new Error(`Stream request failed (HTTP ${response.status}${code === undefined ? "" : `, code ${code}`})`);
  }
}

export async function ensureStreamUser(userId: string, apiKey: string, secret: string) {
  await postToStream("/users", { users: { [userId]: { id: userId } } }, apiKey, secret);
}

export async function endLessonCall(call: { type: string; id: string }, apiKey: string, secret: string) {
  await postToStream(`/video/call/${call.type}/${call.id}/mark_ended`, {}, apiKey, secret, true);
}

export function lessonCallPrefix(userId: string) {
  return `${userId.slice(7, 31)}-`;
}

export async function createLessonCall(
  userId: string,
  id: string,
  lesson: { id: string; languageCode: string },
  apiKey: string,
  secret: string,
) {
  const type = "audio_call";
  await postToStream(`/video/call/${type}/${id}`, {
    data: {
      created_by_id: userId,
      members: [{ user_id: userId }],
      custom: { lessonId: lesson.id, languageCode: lesson.languageCode },
      video: false,
      settings_override: {
        limits: { max_duration_seconds: 1200 },
        session: { inactivity_timeout_seconds: 60 },
        audio: { mic_default_on: false, default_device: "speaker" },
        // Stream validates resolution even when these tracks are disabled.
        video: { enabled: false, camera_default_on: false, target_resolution: { width: 640, height: 480 } },
        screensharing: { enabled: false, target_resolution: { width: 640, height: 480 } },
      },
    },
  }, apiKey, secret);
  return { type, id };
}

export async function createStreamToken(userId: string, secret: string) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + tokenLifetimeSeconds;
  const token = await signToken({ user_id: userId, iat: issuedAt, exp: expiresAt }, secret);
  return { token, expiresAt };
}
