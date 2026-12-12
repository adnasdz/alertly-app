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

export function HumanSupport({ chat, visible, locationSharingEnabled, onHide }) {
  const [availability, setAvailability] = useState();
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
          <MessageList
            messages={chat.messages}
            typing={chat.typing}
            operatorName={chat.operator?.name ?? "Operator"}
            visible={visible}
          />
          {active && (
            <>
              {!locationSharingEnabled && (
                <p className={styles.hint}>
                  Location sharing is off. You can turn it on in Settings.
                </p>
              )}
              <MessageComposer
                quickReplies={QUICK_REPLIES}
                disabled={!canWrite}
                canShareLocation={locationSharingEnabled}
                onSend={chat.send}
              />
            </>
          )}
        </>
      )}
    </ChatPanel>
  );
}
