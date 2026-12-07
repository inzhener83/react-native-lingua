export function getVisionAgentConfig() {
  const url = process.env.VISION_AGENT_URL?.trim();
  if (!url) return null;

  const token = process.env.VISION_AGENT_SERVICE_TOKEN?.trim();
  if (!token) throw new Error("Missing Vision Agent service token");

  return { url: url.replace(/\/+$/, ""), token };
}

export async function startVisionAgent(
  config: NonNullable<ReturnType<typeof getVisionAgentConfig>>,
  call: { type: string; id: string },
) {
  const response = await fetch(`${config.url}/calls/${encodeURIComponent(call.id)}/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ call_type: call.type }),
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
  if (response.status !== 201) throw new Error(`Vision Agent rejected session (HTTP ${response.status})`);
}
