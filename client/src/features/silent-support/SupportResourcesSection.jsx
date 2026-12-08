import { useState } from "react";
import { SUPPORT_RESOURCES } from "./resourcesData";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "call", label: "Call" },
  { id: "guide", label: "Guides" },
];

export function SupportResourcesSection() {
  const [activeFilter, setActiveFilter] = useState("all");

  const visibleResources = SUPPORT_RESOURCES.filter(
    (item) => activeFilter === "all" || item.type === activeFilter
  );

  return (
    <section className="res" aria-labelledby="rs">
      <h2 id="rs">Support Resources</h2>

      <div className="chips" role="group" aria-label="Filter resources">
        {FILTERS.map((filter) => {
          const isSelected = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              className="chip"
              type="button"
              aria-pressed={isSelected}
              data-f={filter.id}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="rgrid" id="rgrid">
        {visibleResources.map((item) => (
          <article className="r" key={item.id}>
            <div>
              <span className="k">{item.kindLabel}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {!item.tel && Array.isArray(item.steps) && item.steps.length > 0 && (
                <details>
                  <summary>Read the steps</summary>
                  <ol>
                    {item.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </details>
              )}
            </div>

            {item.tel && (
              <a
                className="btn pri"
                href={`tel:${item.tel}`}
                aria-label={item.ariaLabel || undefined}
              >
                <svg className="i" aria-hidden="true">
                  <use href="#phone" />
                </svg>
                {item.ctaLabel}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}