import { useEffect, useRef } from "react";
import { Button } from "../../components/ui/Button";
import { AssistantChat } from "./assistant/AssistantChat";
import { useAssistantChat } from "./assistant/useAssistantChat.js";
import { HumanSupport } from "./human/HumanSupport";
import { SupportMenu } from "./SupportMenu";
import { isActiveStatus, useSupportChat } from "./useSupportChat.js";
import styles from "./SilentSupportPage.module.css";

/** view: "menu" | "assistant" | "human". Both chats stay mounted so conversations are kept. */
export function SilentSupportPage({ view, onViewChange, visible, onHide, discreet }) {
  const assistant = useAssistantChat();
  const human = useSupportChat();
  const { setHidden } = human;
  const wasDiscreet = useRef(Boolean(discreet));
  const analyticsSent = useRef(false);

useEffect(() => {
  if (!visible || analyticsSent.current) return;

  analyticsSent.current = true;

  fetch("/api/analytics/events", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      event_type: "support_opened",
      event_data: {
        page: "silent_support",
      },
    }),
  }).catch((error) => {
    console.error("Could not record support activity:", error);
  });
}, [visible]);

  useEffect(() => {
    if (wasDiscreet.current === Boolean(discreet)) return;
    wasDiscreet.current = Boolean(discreet);
    setHidden(Boolean(discreet));
  }, [discreet, setHidden]);

  return (
    <section className={styles.page} aria-labelledby="silent-support-title">
      <header className={styles.header}>
        <h2 id="silent-support-title">Silent Support</h2>
        <p>Get help quietly, without speaking or making a call.</p>
      </header>

      {view === "menu" ? (
        <SupportMenu
          onSelect={onViewChange}
          onHide={onHide}
          assistantStarted={assistant.started}
          humanActive={isActiveStatus(human.status)}
        />
      ) : (
        <Button className={styles.back} onClick={() => onViewChange("menu")}>
          All options
        </Button>
      )}

      <div hidden={view !== "assistant"}>
        <AssistantChat
          chat={assistant}
          visible={visible && view === "assistant"}
          onHide={onHide}
          onHumanSupport={() => onViewChange("human")}
        />
      </div>

      <div hidden={view !== "human"}>
        <HumanSupport
          chat={human}
          visible={visible && view === "human"}
          onHide={onHide}
        />
      </div>
    </section>
  );
}

export default SilentSupportPage;
