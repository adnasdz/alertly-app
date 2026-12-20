
/*
  Human Support connection to the existing Alertly Express backend.
  All requests use the current login session.
*/

export const LIVE_SUPPORT_URL = "";

export const isLiveSupportConfigured = true;

const LOCATION_REQUEST_TEXT = "The operator asked the user to share their location.";
const POLL_INTERVAL = 2000;
const MAX_FAILURES = 3;

async function request(path, { body, ...options } = {}) {
  const response = await fetch(`${LIVE_SUPPORT_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: body
      ? { "Content-Type": "application/json" }
      : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw Object.assign(new Error("Support request failed"), {
      status: response.status,
    });
  }

  return response.json();
}

export async function getOperatorAvailability() {
  return undefined;
}

export function createLiveTransport(onEvent) {
  let conversationId = null;
  let timer = null;
  let stopped = false;
  let ended = false;
  let lastSeenId = 0;
  let failures = 0;

  const conversationPath = () =>
    `/api/conversations/${conversationId}`;

  function endOnServer() {
    request(`${conversationPath()}/end`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }

  async function poll() {
    try {
      const conversation = await request(
        `${conversationPath()}?after=${lastSeenId}`
      );

      if (stopped) return;

      failures = 0;

      if (conversation.status === "connected") {
        onEvent({
          type: "status",
          status: "connected",
          operator: conversation.operator,
        });
      }

      for (const message of conversation.messages) {
        lastSeenId = Math.max(lastSeenId, message.id);

        if (message.sender === "operator") {
          onEvent({
            type: "message",
            text: message.message,
          });
        } else if (message.sender === "system" && message.message === LOCATION_REQUEST_TEXT) {
          onEvent({ type: "locationRequest" });
        }
      }

      if (conversation.status === "ended") {
        onEvent({ type: "status", status: "ended" });
        return;
      }
    } catch (error) {
      failures += 1;

      if (!stopped && (error.status === 404 || error.status === 403 || failures >= MAX_FAILURES)) {
        onEvent({ type: "status", status: "error" });
        return;
      }
    }

    if (!stopped) {
      timer = setTimeout(poll, POLL_INTERVAL);
    }
  }

  return {
    async connect() {
      try {
        const conversation = await request(
          "/api/conversations",
          { method: "POST" }
        );

        conversationId = conversation.id;
        lastSeenId = 0;
      } catch {
        if (!stopped) {
          onEvent({ type: "status", status: "error" });
        }
        return;
      }

      if (ended) {
        endOnServer();
      }

      if (stopped) return;

      onEvent({ type: "status", status: "waiting" });
      poll();
    },

    async send(text) {
      try {
        await request(`${conversationPath()}/messages`, {
          method: "POST",
          body: { text },
        });

        return true;
      } catch {
        return false;
      }
    },

    async setHidden(hidden) {
      if (!conversationId) return;
      try {
        await request(`${conversationPath()}/presence`, {
          method: "POST",
          body: { hidden },
        });
      } catch {
        // The operator notice is best-effort.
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
