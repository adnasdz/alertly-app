/*
  Human Support connection to the existing Alertly Express backend.
  All requests use the current login session.
*/

const LOCATION_REQUEST_TEXT = "The operator asked the user to share their location.";
const POLL_INTERVAL = 2000;
const MAX_FAILURES = 3;
const LOST_ACCESS = [401, 403, 404];

async function request(path, { body, ...options } = {}) {
  const response = await fetch(path, {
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

/** Returns { operatorsAvailable, retentionDays }, or null when the service can't be reached. */
export async function getOperatorAvailability() {
  try {
    return await request("/api/support/availability");
  } catch {
    return null;
  }
}

/** The user's open conversation, or null. Throws when the service can't be reached. */
export async function getActiveConversation() {
  return (await request("/api/conversations/active")).conversation;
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

  function readStatus(conversation) {
    onEvent({ type: "delivered", upTo: conversation.deliveredUpTo });

    if (typeof conversation.operatorsAvailable === "boolean") {
      onEvent({ type: "availability", operatorsAvailable: conversation.operatorsAvailable });
    }

    if (conversation.status === "connected") {
      onEvent({
        type: "status",
        status: "connected",
        operator: conversation.operator,
      });
    }
  }

  async function poll() {
    try {
      const conversation = await request(
        `${conversationPath()}?after=${lastSeenId}`
      );

      if (stopped) return;

      failures = 0;
      readStatus(conversation);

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

      if (!stopped && (LOST_ACCESS.includes(error.status) || failures >= MAX_FAILURES)) {
        onEvent({ type: "status", status: "error" });
        return;
      }
    }

    if (!stopped) {
      timer = setTimeout(poll, POLL_INTERVAL);
    }
  }

  return {
    /** Opens a new conversation, or continues the one that is passed in. */
    async connect(existing) {
      let conversation = existing;

      try {
        conversation ??= await request("/api/conversations", { method: "POST" });
      } catch {
        if (!stopped) {
          onEvent({ type: "status", status: "error" });
        }
        return;
      }

      conversationId = conversation.id;
      lastSeenId = conversation.messages.at(-1)?.id ?? 0;

      if (ended) {
        endOnServer();
      }

      if (stopped) return;

      onEvent({ type: "history", messages: conversation.messages });
      if (conversation.status === "waiting") onEvent({ type: "status", status: "waiting" });
      readStatus(conversation);
      poll();
    },

    /** Resolves to the stored message id, or null when the message was not stored. */
    async send(text, clientId) {
      try {
        const message = await request(`${conversationPath()}/messages`, {
          method: "POST",
          body: { text, clientId },
        });

        return message.id;
      } catch {
        return null;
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
