import { Button } from "../../../components/ui/Button";
import { ChatPanel } from "../ChatPanel";
import { MessageComposer } from "../MessageComposer";
import { MessageList } from "../MessageList";
import { SafetyActions } from "./SafetyActions";
import styles from "./AssistantChat.module.css";

const QUICK_REPLIES = [
  "I don’t feel safe",
  "Someone is following me",
  "I am being harassed",
  "I am in immediate danger",
];

export function AssistantChat({ chat, visible, onHide, onHumanSupport }) {
  return (
    <ChatPanel
      expanded
      onHide={onHide}
      status={<p className={styles.status}>Automated assistant · not a person</p>}
      actions={chat.started && <Button onClick={chat.reset}>New chat</Button>}
    >
      <MessageList messages={chat.messages} visible={visible} />
      <SafetyActions
        key={chat.started ? "active" : "new"}
        level={chat.level}
        onHumanSupport={onHumanSupport}
      />
      <MessageComposer
        quickReplies={QUICK_REPLIES}
        placeholder="Describe what is happening"
        onSend={chat.send}
      />
    </ChatPanel>
  );
}
