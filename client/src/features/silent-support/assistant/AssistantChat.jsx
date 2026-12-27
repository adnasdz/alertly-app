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

export function AssistantChat({ chat, visible, onHide, onHumanSupport, onOpenSosLines }) {
  return (
    <ChatPanel
      expanded
      onHide={onHide}
      status={
        <p className={styles.status}>Automated chatbot · not a person</p>
      }
      actions={chat.started && <Button onClick={chat.reset}>New chat</Button>}
    >
      <MessageList
        messages={chat.messages}
        visible={visible}
        operatorName="Safety Chatbot"
      />
      <SafetyActions
        level={chat.level}
        onHumanSupport={onHumanSupport}
        onOpenSosLines={onOpenSosLines}
      />
      <MessageComposer
        quickReplies={QUICK_REPLIES}
        placeholder="Describe what is happening"
        onSend={chat.send}
      />
    </ChatPanel>
  );
}
