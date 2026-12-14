/*
  Connection to the Human Support service over HTTP polling (see server/silent-support).
  VITE_SILENT_SUPPORT_URL points to the service. In development it defaults to a local one.
*/
export const LIVE_SUPPORT_URL =
  import.meta.env.VITE_SILENT_SUPPORT_URL ??
  (import.meta.env.DEV ? "http://localhost:8787" : "");

export const isLiveSupportConfigured = Boolean(LIVE_SUPPORT_URL);

const POLL_INTERVAL = 2000;
const MAX_FAILURES = 3;

async function request(path, { body, ...options } = {}) {
  const response = await fetch(`${LIVE_SUPPORT_URL}${path}`, {
    ...options,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw Object.assign(new Error("Support request failed"), { status: response.status });
  }
  return response.json();
}

/** Resolves with true or false, or null when the service cannot be reached. */
export async function getOperatorAvailability() {
  try {
    const { operatorsAvailable } = await request("/api/support/availability");
    return Boolean(operatorsAvailable);
  } catch {
    return null;
  }
}

export function createLiveTransport(onEvent) {
  let conversationId = null;
  let timer = null;
  let stopped = false;
  let ended = false;
  let lastSeenId = 0;
  let failures = 0;

  const conversationPath = () => `/api/conversations/${conversationId}`;

  function endOnServer() {
    request(`${conversationPath()}/end`, { method: "POST", keepalive: true }).catch(() => {});
  }

  async function poll() {
    try {
      const conversation = await request(`${conversationPath()}?after=${lastSeenId}`);
      if (stopped) return;
      failures = 0;

      onEvent({ type: "availability", operatorsAvailable: conversation.operatorsAvailable });
      if (conversation.status === "connected") {
        onEvent({ type: "status", status: "connected", operator: conversation.operator });
      }
      for (const message of conversation.messages) {
        lastSeenId = message.id;
        if (message.from === "operator") onEvent({ type: "message", text: message.text });
      }
      if (conversation.status === "ended") onEvent({ type: "status", status: "ended" });
    } catch (error) {
      failures += 1;
      if (!stopped && (error.status === 404 || failures >= MAX_FAILURES)) {
        onEvent({ type: "status", status: "error" });
      }
    }

    if (!stopped) timer = setTimeout(poll, POLL_INTERVAL);
  }

  return {
    async connect() {
      try {
        ({ id: conversationId } = await request("/api/conversations", { method: "POST" }));
      } catch {
        if (!stopped) onEvent({ type: "status", status: "error" });
        return;
      }

      if (ended) endOnServer();
      if (stopped) return;
      onEvent({ type: "status", status: "waiting" });
      poll();
    },

    async send(text) {
      try {
        await request(`${conversationPath()}/messages`, { method: "POST", body: { text } });
        return true;
      } catch {
        return false;
      }
    },

    end() {
      ended = true;
      if (conversationId) endOnServer();
    },

    disconnect() {
      stopped = true;
      clearTimeout(timer);
    },
  };
}
