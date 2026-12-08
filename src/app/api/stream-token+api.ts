import { createStreamToken, ensureStreamUser, readAccessToken, verifyAuth0User } from "@/lib/stream-token.server";

export async function POST(request: Request) {
  const apiKey = process.env.STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!apiKey || !apiSecret) {
    return Response.json({ error: "Stream is not configured" }, { status: 503 });
  }

  const accessToken = readAccessToken(request);
  if (!accessToken) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const userId = await verifyAuth0User(accessToken);
    if (!userId) {
      return Response.json({ error: "Invalid sign-in session" }, { status: 401 });
    }

    await ensureStreamUser(userId, apiKey, apiSecret);
    const { token, expiresAt } = await createStreamToken(userId, apiSecret);
    return Response.json(
      { apiKey, userId, token, expiresAt },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Could not connect to Stream" }, { status: 502 });
  }
}
