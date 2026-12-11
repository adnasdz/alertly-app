import { useRef } from "react";
import { Icon } from "../../components/ui/Icon";
import styles from "./ResourceTabs.module.css";

/** Accessible tab bar styled like the main navbar. Arrow keys move between tabs. */
export function ResourceTabs({ tabs, activeTab, onChange }) {
  const listRef = useRef(null);

  function handleKeyDown(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;

    event.preventDefault();
    const current = tabs.findIndex((tab) => tab.id === activeTab);
    const next = (current + step + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    listRef.current?.children[next]?.focus();
  }

  return (
    <div
      ref={listRef}
      className={styles.tabs}
      role="tablist"
      aria-label="Resource categories"
      onKeyDown={handleKeyDown}
    >
      {tabs.map(({ id, label, icon }) => (
        <button
          key={id}
          id={`resources-tab-${id}`}
          className={styles.tab}
          type="button"
          role="tab"
          aria-selected={activeTab === id}
          aria-controls={`resources-panel-${id}`}
          tabIndex={activeTab === id ? 0 : -1}
          onClick={() => onChange(id)}
        >
          <Icon name={icon} />
          {label}
        </button>
      ))}
    </div>
  );
}
