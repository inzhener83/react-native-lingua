import asyncio
import hmac
import logging
import os
import re
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env.local")
load_dotenv(ROOT / ".env")

from fastapi import Depends, Header, HTTPException, Request
from getstream import AsyncStream
from vision_agents.core import Agent, AgentLauncher, Runner, ServeOptions, User
from vision_agents.core.agents.conversation import InMemoryConversation
from vision_agents.core.instructions import Instructions
from vision_agents.plugins import getstream, openai

logger = logging.getLogger(__name__)
INSTRUCTIONS = Path(__file__).with_name("instructions.md").read_text(encoding="utf-8")
LANGUAGES = {
    "es": "Spanish",
    "fr": "French",
    "ja": "Japanese",
    "ko": "Korean",
    "de": "German",
    "zh": "Mandarin Chinese",
}
CALL_ID = re.compile(r"([a-f0-9]{24})-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}")
active_calls: dict[str, str] = {}


class VoiceEdge(getstream.Edge):
    async def create_conversation(self, call, user, instructions):
        # A lesson needs short-term context only. Avoid creating a Stream Chat channel.
        return InMemoryConversation(instructions=instructions, messages=[])


async def require_service_token(authorization: str = Header(default="")):
    token = os.environ.get("VISION_AGENT_SERVICE_TOKEN", "").strip()
    if not token or not hmac.compare_digest(
        authorization.encode(), f"Bearer {token}".encode()
    ):
        raise HTTPException(status_code=401, detail="Invalid teacher service token")


async def require_audio_call(call_id: str, request: Request, _=Depends(require_service_token)):
    try:
        body = await request.json()
    except ValueError as error:
        raise HTTPException(status_code=422, detail="Expected an audio_call request") from error
    match = CALL_ID.fullmatch(call_id)
    if not match or not isinstance(body, dict) or body.get("call_type") != "audio_call":
        raise HTTPException(status_code=422, detail="Expected an audio_call request")

    learner = match[1]
    if learner in active_calls:
        raise HTTPException(status_code=429, detail="A teacher call is already active for this learner")
    active_calls[learner] = call_id
    try:
        yield
    except (Exception, asyncio.CancelledError):
        if active_calls.get(learner) == call_id:
            active_calls.pop(learner)
        raise


async def create_agent() -> Agent:
    return Agent(
        edge=VoiceEdge(),
        agent_user=User(id="lingua-ai-teacher", name="Lingua AI Teacher"),
        instructions=INSTRUCTIONS,
        llm=openai.Realtime(
            model="gpt-realtime",
            voice="marin",
            send_video=False,
            realtime_session={"type": "realtime", "output_modalities": ["audio"]},
        ),
    )


def lesson_instructions(custom: dict) -> str:
    code = custom.get("languageCode")
    lesson_id = custom.get("lessonId")
    if (
        not isinstance(code, str)
        or code not in LANGUAGES
        or not isinstance(lesson_id, str)
        or not re.fullmatch(rf"{code}-[a-z0-9-]{{1,80}}", lesson_id)
    ):
        raise ValueError("Missing or invalid Lingua lesson metadata")

    topic = lesson_id.removeprefix(f"{code}-").replace("-", " ")
    return f"{INSTRUCTIONS}\n\nTarget language: {LANGUAGES[code]}. Lesson topic: {topic}."


async def join_call(agent: Agent, call_type: str, call_id: str) -> None:
    match = CALL_ID.fullmatch(call_id)
    if call_type != "audio_call" or not match:
        await agent.close()
        return

    learner = match[1]
    # The Expo backend already created the call. A mistyped ID must not create another.
    call = agent.edge.client.video.call(call_type, call_id)
    entered_call = False
    try:
        async with asyncio.timeout(10):
            details = (await call.get()).data.call
        if details.ended_at:
            return
        if details.settings.video.enabled or details.settings.screensharing.enabled:
            raise ValueError("The lesson call must be active and have video and screen sharing disabled")

        agent.instructions = Instructions(input_text=lesson_instructions(details.custom))
        agent.llm.set_instructions(agent.instructions)
        async with agent.join(call, participant_wait_timeout=20):
            entered_call = True
            await agent.simple_response(
                "Greet the learner in English and introduce the first phrase with its Russian translation."
            )
            await agent.finish()
    except Exception as error:
        logger.error("The teacher session ended with an error (%s)", type(error).__name__)
        try:
            async with asyncio.timeout(5):
                async with AsyncStream() as stream:
                    await stream.video.call(call_type, call_id).end()
        except Exception as end_error:
            logger.error("Could not end the failed lesson call (%s)", type(end_error).__name__)
    finally:
        if active_calls.get(learner) == call_id:
            active_calls.pop(learner)
        if not entered_call:
            await agent.close()


def build_runner() -> Runner:
    return Runner(
        AgentLauncher(
            create_agent=create_agent,
            join_call=join_call,
            max_concurrent_sessions=4,
            max_sessions_per_call=1,
            max_session_duration_seconds=20 * 60,
            agent_idle_timeout=30,
        ),
        serve_options=ServeOptions(
            cors_allow_origins=[],
            can_start_session=require_audio_call,
            can_close_session=require_service_token,
            can_view_session=require_service_token,
            can_view_metrics=require_service_token,
        ),
    )


if __name__ == "__main__":
    required_keys = ("STREAM_API_KEY", "STREAM_API_SECRET", "OPENAI_API_KEY", "VISION_AGENT_SERVICE_TOKEN")
    missing = [key for key in required_keys if not os.environ.get(key, "").strip()]
    if missing:
        raise SystemExit(f"Missing server settings: {', '.join(missing)}. Set them in the parent .env or .env.local.")
    build_runner().cli()
