import { lessons } from "../../../data/lessons";
import { units } from "../../../data/units";
import { createLessonCall, endLessonCall, readAccessToken, verifyAuth0User } from "@/lib/stream-token.server";
import { getVisionAgentConfig, startVisionAgent } from "@/lib/vision-agent.server";

export async function POST(request: Request) {
  const accessToken = readAccessToken(request);
  if (!accessToken) return Response.json({ error: "Sign in required" }, { status: 401 });

  const apiKey = process.env.STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!apiKey || !apiSecret) {
    return Response.json({ error: "Stream is not configured" }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("lessonId" in body) || !("languageCode" in body)) {
    return Response.json({ error: "Lesson and language are required" }, { status: 400 });
  }

  const lesson = lessons.find((item) => item.id === body.lessonId);
  const unit = units.find((item) => item.id === lesson?.unitId);
  if (!lesson || !unit || unit.languageCode !== body.languageCode) {
    return Response.json({ error: "This lesson is unavailable for the selected language" }, { status: 400 });
  }

  try {
    const userId = await verifyAuth0User(accessToken);
    if (!userId) return Response.json({ error: "Invalid sign-in session" }, { status: 401 });

    const teacher = getVisionAgentConfig();
    // The token route provisions the same user before the client requests a call.
    const call = await createLessonCall(userId, { id: lesson.id, languageCode: unit.languageCode }, apiKey, apiSecret);
    if (teacher) {
      try {
        await startVisionAgent(teacher, call);
      } catch {
        await endLessonCall(call, apiKey, apiSecret).catch(() => {
          console.error("Could not close the lesson call after teacher setup failed.");
        });
        return Response.json({ error: "Could not start the AI teacher" }, { status: 502 });
      }
    }
    return Response.json(call, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Stream request failed (HTTP ")) {
      console.error("Could not create the lesson call", error.message);
    }
    return Response.json({ error: "Could not create the audio call" }, { status: 502 });
  }
}
