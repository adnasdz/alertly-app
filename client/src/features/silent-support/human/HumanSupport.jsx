import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { ChatPanel } from "../ChatPanel";
import { ConversationStart } from "../ConversationStart";
import { getOperatorAvailability, isLiveSupportConfigured } from "../liveTransport.js";
import { MessageComposer } from "../MessageComposer";
import { MessageList } from "../MessageList";
import { SupportStatus } from "../SupportStatus";
import { isActiveStatus } from "../useSupportChat.js";
import styles from "./HumanSupport.module.css";

const QUICK_REPLIES = [
  "I can’t talk right now",
  "I think I’m being followed",
  "I’m not alone",
  "I’m safe for now",
];

function formatLocation({ latitude, longitude, accuracy }) {
  const lat = latitude.toFixed(5);
  const lng = longitude.toFixed(5);
  return `My location: ${lat}, ${lng} (accuracy about ${Math.round(accuracy)} m) https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}

export function HumanSupport({ chat, visible, onHide }) {
  const [availability, setAvailability] = useState();
  const [locationError, setLocationError] = useState("");
  const active = isActiveStatus(chat.status);
  const idle = chat.status === "idle";
  const canWrite = chat.status === "waiting" || chat.status === "connected";

  useEffect(() => {
    if (!visible || !idle || !isLiveSupportConfigured) return undefined;

    let cancelled = false;
    async function check() {
      const result = await getOperatorAvailability();
      if (!cancelled) setAvailability(result);
    }

    check();
    const interval = setInterval(check, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [visible, idle]);

  function shareLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your device cannot share its location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        chat.send(formatLocation(coords));
        chat.dismissLocationRequest();
      },
      () => setLocationError("Location could not be read. Check your browser's location permission."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  let actions = null;
  if (active) {
    actions = (
      <Button variant="danger" onClick={chat.end}>
        End chat
      </Button>
    );
  } else if (!idle) {
    actions = <Button onClick={chat.reset}>New conversation</Button>;
  }

  return (
    <ChatPanel
      expanded={!idle}
      onHide={onHide}
      actions={actions}
      status={
        <SupportStatus
          mode={chat.mode}
          status={chat.status}
          operator={chat.operator}
          liveConfigured={isLiveSupportConfigured}
        />
      }
    >
      {chat.mode === "demo" && (
        <p className={styles.banner}>
          Simulated demo. No real person is reading these messages and nothing is sent anywhere.
        </p>
      )}

      {idle ? (
        <ConversationStart
          liveConfigured={isLiveSupportConfigured}
          availability={availability}
          onStartLive={() => chat.start("live")}
          onStartDemo={() => chat.start("demo")}
        />
      ) : (
        <>
          {chat.status === "waiting" && chat.operatorsAvailable === false && (
            <p className={styles.banner} role="status">
              No operator is available right now. Please wait, and call the police if you are in
              danger.
            </p>
          )}
          {chat.locationRequested && (
            <div className={styles.locationRequest} role="alert">
              <span>The operator asked for your location.</span>
              <Button variant="primary" onClick={shareLocation}>Share my location</Button>
              <Button onClick={chat.dismissLocationRequest}>Not now</Button>
            </div>
          )}
          {locationError && (
            <p className={styles.banner} role="alert">{locationError}</p>
          )}
          <MessageList
            messages={chat.messages}
            typing={chat.typing}
            operatorName={chat.operator?.name ?? "Operator"}
            visible={visible}
          />
          {active && (
            <MessageComposer
              quickReplies={QUICK_REPLIES}
              disabled={!canWrite}
              onSend={chat.send}
              onShareLocation={shareLocation}
            />
          )}
        </>
      )}
    </ChatPanel>
  );
}
