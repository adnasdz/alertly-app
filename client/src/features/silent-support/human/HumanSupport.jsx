import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import { POLICE_NUMBER } from "../../safety/constants.js";
import { ChatPanel } from "../ChatPanel";
import { ConversationStart } from "../ConversationStart";
import { getOperatorAvailability } from "../liveTransport.js";
import { MessageComposer } from "../MessageComposer";
import { MessageList } from "../MessageList";
import { SupportStatus } from "../SupportStatus";
import { isActiveStatus } from "../useSupportChat.js";
import { LocationNotice } from "./LocationNotice";
import styles from "./HumanSupport.module.css";

const DEFAULT_RETENTION_DAYS = 30;

const QUICK_REPLIES = [
  "I can’t talk right now",
  "I think I’m being followed",
  "I’m not alone",
  "I’m safe for now",
];

export function HumanSupport({ chat, visible, onHide }) {
  /* undefined while checking, null when the service can't be reached */
  const [availability, setAvailability] = useState();
  const [sharingLocation, setSharingLocation] = useState(false);
  const active = isActiveStatus(chat.status);
  const idle = chat.status === "idle";
  const canWrite = chat.status === "waiting" || chat.status === "connected";

  useEffect(() => {
    if (!visible || !idle) return undefined;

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

  function closeLocationNotice() {
    setSharingLocation(false);
    chat.dismissLocationRequest();
  }

  let actions = null;
  if (active) {
    actions = (
      <Button variant="danger" onClick={chat.end}>
        End chat
      </Button>
    );
  } else if (chat.status === "error") {
    actions = <Button variant="primary" onClick={chat.reconnect}>Reconnect</Button>;
  } else if (!idle) {
    actions = <Button onClick={chat.reset}>New conversation</Button>;
  }

  return (
    <ChatPanel
      expanded={!idle}
      onHide={onHide}
      actions={actions}
      status={<SupportStatus status={chat.status} operator={chat.operator} />}
    >
      {!idle && (
        <p className={styles.banner}>
          {chat.mode === "demo"
            ? "Sample chat only. No person reads these messages, and nothing is sent."
            : `Demonstration with a project team member, not a professional. In danger, call ${POLICE_NUMBER}.`}
        </p>
      )}

      {idle ? (
        <ConversationStart
          availability={availability && availability.operatorsAvailable}
          onStartLive={() => chat.start("live")}
          onStartDemo={() => chat.start("demo")}
        />
      ) : (
        <>
          {chat.status === "waiting" && chat.operatorsAvailable === false && (
            <p className={styles.banner} role="status">
              No team member is online right now, so a reply may not come. You can wait, end the
              chat, or use the Safety Chatbot.
            </p>
          )}
          {canWrite && (chat.locationRequested || sharingLocation) && (
            <LocationNotice
              requested={chat.locationRequested}
              retentionDays={availability?.retentionDays ?? DEFAULT_RETENTION_DAYS}
              onShare={(text) => {
                chat.send(text);
                closeLocationNotice();
              }}
              onClose={closeLocationNotice}
            />
          )}
          <MessageList
            messages={chat.messages}
            typing={chat.typing}
            operatorName={chat.operator?.name ?? "Operator"}
            visible={visible}
            onRetry={active ? chat.retry : undefined}
          />
          {active && (
            <MessageComposer
              quickReplies={QUICK_REPLIES}
              disabled={!canWrite}
              onSend={chat.send}
              onShareLocation={() => setSharingLocation(true)}
            />
          )}
        </>
      )}
    </ChatPanel>
  );
}
