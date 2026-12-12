import { Button } from "../../components/ui/Button";
import styles from "./SupportMenu.module.css";

export function SupportMenu({ onSelect, onHide, assistantStarted, humanActive }) {
  const options = [
    {
      id: "human",
      title: "Human Support",
      text: "Text with a real support operator when you can’t speak.",
      action: humanActive ? "Return to conversation" : "Open Human Support",
      onClick: () => onSelect("human"),
    },
    {
      id: "assistant",
      title: "AI Safety Assistant",
      tag: "Fastest",
      text: "Immediate automated safety guidance. It is a rule-based assistant, not a person.",
      action: assistantStarted ? "Continue chat" : "Open assistant",
      onClick: () => onSelect("assistant"),
    },
    {
      id: "discreet",
      title: "Discreet Mode",
      text: "Switch straight to a neutral puzzle game.",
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
            <h3>
              {option.title}
              {option.tag && <span className={styles.tag}>{option.tag}</span>}
            </h3>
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
