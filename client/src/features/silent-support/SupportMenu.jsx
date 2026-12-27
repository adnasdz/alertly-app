import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import styles from "./SupportMenu.module.css";

export function SupportMenu({ onSelect, onHide, assistantStarted, humanActive }) {
  const options = [
    {
      id: "human",
      icon: "headset",
      title: "Human Support",
      tag: "Demonstration",
      text: "Text with a member of the project team. Not a professional or emergency service.",
      action: humanActive ? "Return to conversation" : "Open Human Support",
      onClick: () => onSelect("human"),
    },
    {
      id: "assistant",
      icon: "message",
      title: "Safety Chatbot",
      tag: "Fastest",
      text: "Immediate automated safety steps. It follows fixed rules for English phrases, so it can miss things.",
      action: assistantStarted ? "Continue chat" : "Open chatbot",
      onClick: () => onSelect("assistant"),
    },
    {
      id: "discreet",
      icon: "shield",
      title: "Discreet Mode",
      text: "Switch straight to a neutral puzzle game. It hides the screen, not your browser history or saved chats.",
      action: "Play now",
      onClick: onHide,
    },
  ];

  return (
    <>
      <div className={styles.notice}>
        <div>
          <p>
            If you’re worried someone might see your current conversation, switch to Discreet Mode
            to open a neutral page.
          </p>
          <p className={styles.hint}>To come back, tap “v1.0” at the bottom of the game twice.</p>
        </div>
        <Button onClick={onHide}>Discreet Mode</Button>
      </div>

      <ul className={styles.options}>
        {options.map((option) => (
          <li key={option.id} className={styles.option} data-option={option.id}>
            <div className={styles.head}>
              <span className={styles.icon}>
                <Icon name={option.icon} />
              </span>
              {option.tag && <span className={styles.tag}>{option.tag}</span>}
            </div>
            <h3>{option.title}</h3>
            <p>{option.text}</p>
            <Button
              variant={option.id === "discreet" ? "secondary" : "primary"}
              fullWidth
              onClick={option.onClick}
            >
              {option.action}
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
