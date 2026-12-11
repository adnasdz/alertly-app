/*
  Live operator connection over WebSocket. Active only when VITE_SILENT_SUPPORT_URL is set
  to a real support service (e.g. wss://support.example.org/silent).

  Protocol (JSON, one object per frame):
    client -> server  { "type": "message", "text": "..." }
    server -> client  { "type": "status", "status": "waiting" | "connected" | "ended", "operator": { "name": "..." } }
                      { "type": "typing", "typing": true | false }
                      { "type": "message", "text": "..." }
*/
export const LIVE_SUPPORT_URL = import.meta.env.VITE_SILENT_SUPPORT_URL ?? "";

export const isLiveSupportConfigured = Boolean(LIVE_SUPPORT_URL);

export function createLiveTransport(onEvent, url = LIVE_SUPPORT_URL) {
  let socket = null;

  return {
    connect() {
      try {
        socket = new WebSocket(url);
      } catch {
        onEvent({ type: "status", status: "error" });
        return;
      }

      socket.addEventListener("open", () => onEvent({ type: "status", status: "waiting" }));
      socket.addEventListener("message", ({ data }) => {
        let event;
        try {
          event = JSON.parse(data);
        } catch {
          return;
        }
        onEvent(event);
      });
      socket.addEventListener("error", () => onEvent({ type: "status", status: "error" }));
      socket.addEventListener("close", () => onEvent({ type: "status", status: "ended" }));
    },

    send(text) {
      if (socket?.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify({ type: "message", text }));
      return true;
    },

    disconnect() {
      const current = socket;
      socket = null;
      current?.close();
    },
  };
}
