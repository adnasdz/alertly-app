import { Button } from "../../components/ui/Button";
import { POLICE_NUMBER } from "../safety/constants.js";
import { ConversationStart } from "./ConversationStart";
import { isLiveSupportConfigured } from "./liveTransport.js";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";
import { SupportStatus } from "./SupportStatus";
import { isActiveStatus, useSupportChat } from "./useSupportChat.js";
import styles from "./SilentSupportPage.module.css";

export function SilentSupportPage({ locationSharingEnabled, onHide }) {
  const chat = useSupportChat();
  const active = isActiveStatus(chat.status);
  const canWrite = chat.status === "waiting" || chat.status === "connected";

  return (
    <section className={styles.page} aria-labelledby="silent-support-title">
      <header className={styles.header}>
        <h2 id="silent-support-title">Silent Support</h2>
        <p>Text a trained safety operator when you can’t speak or make a call.</p>
      </header>

      <p className={styles.disclaimer}>
        <strong>Not a replacement for emergency services.</strong> Replies may not be instant. If
        you are in immediate danger, call the police on {POLICE_NUMBER} or use Feeling Unsafe? at
        the top of the screen.
      </p>

      <div className={styles.chat} data-conversation={chat.status !== "idle"}>
        <div className={styles.bar}>
          <SupportStatus
            mode={chat.mode}
            status={chat.status}
            operator={chat.operator}
            liveConfigured={isLiveSupportConfigured}
          />

          {chat.status !== "idle" && (
            <div className={styles.actions}>
              <Button className={styles.smallButton} onClick={onHide}>
                Hide screen
              </Button>
              {active ? (
                <Button className={styles.smallButton} variant="danger" onClick={chat.end}>
                  End chat
                </Button>
              ) : (
                <Button className={styles.smallButton} onClick={chat.reset}>
                  New conversation
                </Button>
              )}
            </div>
          )}
        </div>

        {chat.mode === "demo" && (
          <p className={styles.demoNotice}>
            Simulated demo. No real person is reading these messages and nothing is sent anywhere.
          </p>
        )}

        {chat.status === "idle" ? (
          <ConversationStart
            liveConfigured={isLiveSupportConfigured}
            onStartLive={() => chat.start("live")}
            onStartDemo={() => chat.start("demo")}
          />
        ) : (
          <>
            <MessageList
              messages={chat.messages}
              typing={chat.typing}
              operatorName={chat.operator?.name ?? "Operator"}
            />
            {active && (
              <MessageComposer
                disabled={!canWrite}
                canShareLocation={locationSharingEnabled}
                onSend={chat.send}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default SilentSupportPage;
