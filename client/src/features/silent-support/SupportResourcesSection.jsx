import { useId, useState } from "react";
import { ResourceItem } from "./ResourceItem";
import { SUPPORT_RESOURCES } from "./resourcesData";
import styles from "./SupportResourcesSection.module.css";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "call", label: "Call" },
  { id: "guide", label: "Guides" },
];

/** Filterable list of helplines and safety guides. */
export function SupportResourcesSection() {
  const headingId = useId();
  const [activeFilter, setActiveFilter] = useState("all");

  const visible = SUPPORT_RESOURCES.filter(
    (item) => activeFilter === "all" || item.type === activeFilter,
  );

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 className={styles.title} id={headingId}>
        Support Resources
      </h2>

      <div className={styles.chips} role="group" aria-label="Filter resources">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            className={styles.chip}
            type="button"
            aria-pressed={activeFilter === id}
            onClick={() => setActiveFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tells screen-reader users the list changed after pressing a filter */}
      <p className="sr-only" role="status">
        Showing {visible.length} {visible.length === 1 ? "resource" : "resources"}
      </p>

      <ul className={styles.list}>
        {visible.map((resource, index) => (
          <ResourceItem key={resource.id} resource={resource} number={index + 1} />
        ))}
      </ul>
    </section>
  );
}
