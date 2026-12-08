import { lessons } from "../../../data/lessons";
import { units } from "../../../data/units";
import { createLessonCall, endLessonCall, lessonCallPrefix, readAccessToken, verifyAuth0User } from "@/lib/stream-token.server";
import { getVisionAgentConfig, startVisionAgent } from "@/lib/vision-agent.server";

const callIdPattern = /^[a-f0-9]{24}-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const noCache = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const accessToken = readAccessToken(request);
  if (!accessToken) return Response.json({ error: "Sign in required" }, { status: 401 });
  try {
    const userId = await verifyAuth0User(accessToken);
    if (!userId) return Response.json({ error: "Invalid sign-in session" }, { status: 401 });
    return Response.json({ id: lessonCallPrefix(userId) + crypto.randomUUID() }, { headers: noCache });
  } catch {
    return Response.json({ error: "Could not prepare the audio call" }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  const accessToken = readAccessToken(request);
  if (!accessToken) return Response.json({ error: "Sign in required" }, { status: 401 });

  const apiKey = process.env.STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!apiKey || !apiSecret) return Response.json({ error: "Stream is not configured" }, { status: 503 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id || !callIdPattern.test(id)) return Response.json({ error: "Invalid call ID" }, { status: 400 });
  try {
    const userId = await verifyAuth0User(accessToken);
    if (!userId) return Response.json({ error: "Invalid sign-in session" }, { status: 401 });
    if (!id.startsWith(lessonCallPrefix(userId))) return Response.json({ error: "Unknown call" }, { status: 404 });
    await endLessonCall(userId, id, apiKey, apiSecret);
    return new Response(null, { status: 204, headers: noCache });
  } catch {
    return Response.json({ error: "Could not end the audio call" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const accessToken = readAccessToken(request);
  if (!accessToken) return Response.json({ error: "Sign in required" }, { status: 401 });

  const apiKey = process.env.STREAM_API_KEY;
  const apiSecret = process.env.STREAM_API_SECRET;
  if (!apiKey || !apiSecret) {
    return Response.json({ error: "Stream is not configured" }, { status: 503 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("lessonId" in body) || !("languageCode" in body)
    || !("id" in body) || typeof body.id !== "string" || !callIdPattern.test(body.id)
    || !("teacher" in body) || typeof body.teacher !== "boolean") {
    return Response.json({ error: "Call ID, mode, lesson and language are required" }, { status: 400 });
  }

  const lesson = lessons.find((item) => item.id === body.lessonId);
  const unit = units.find((item) => item.id === lesson?.unitId);
  if (!lesson || !unit || unit.languageCode !== body.languageCode) {
    return Response.json({ error: "This lesson is unavailable for the selected language" }, { status: 400 });
  }

  try {
    const userId = await verifyAuth0User(accessToken);
    if (!userId) return Response.json({ error: "Invalid sign-in session" }, { status: 401 });
    if (!body.id.startsWith(lessonCallPrefix(userId))) return Response.json({ error: "Unknown call" }, { status: 404 });

    const teacher = body.teacher ? getVisionAgentConfig() : null;
    // The token route provisions the same user before the client requests a call.
    const call = await createLessonCall(userId, body.id, { id: lesson.id, languageCode: unit.languageCode }, apiKey, apiSecret);
    if (!call) return Response.json({ error: "The call ID is no longer available" }, { status: 409 });
    if (teacher) {
      try {
        await startVisionAgent(teacher, call);
      } catch {
        await endLessonCall(userId, call.id, apiKey, apiSecret).catch(() => {
          console.error("Could not close the lesson call after teacher setup failed.");
        });
        return Response.json({ error: "Could not start the AI teacher" }, { status: 502 });
      }
    }
    return Response.json({ ...call, teacher: Boolean(teacher) }, { status: 201, headers: noCache });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Stream request failed (HTTP ")) {
      console.error("Could not create the lesson call", error.message);
    }
    return Response.json({ error: "Could not create the audio call" }, { status: 502 });
  }
}
