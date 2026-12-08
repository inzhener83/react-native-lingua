export function getVisionAgentConfig() {
  const url = process.env.VISION_AGENT_URL?.trim();
  if (!url) return null;

  const endpoint = new URL(url);
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname);
  if ((endpoint.protocol !== "https:" && !(loopback && endpoint.protocol === "http:"))
    || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
    throw new Error("Vision Agent URL must use HTTPS or a local HTTP loopback address");
  }

  const token = process.env.VISION_AGENT_SERVICE_TOKEN?.trim();
  if (!token) throw new Error("Missing Vision Agent service token");

  return { url: endpoint.href.replace(/\/+$/, ""), token };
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
