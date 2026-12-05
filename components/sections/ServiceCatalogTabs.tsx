'use client';

import { useState, type ReactNode } from 'react';

/** Tab strip for the service catalog "category-tabs" variant. */
export default function ServiceCatalogTabs({
  tabs,
  panels,
}: {
  tabs: Array<{ id: string; label: string }>;
  panels: ReactNode[];
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="svx-tabs">
      <div className="svx-tablist" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`svx-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls={`svx-panel-${t.id}`}
            className={i === active ? 'svx-tab svx-tab-on' : 'svx-tab'}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div
          key={tabs[i]?.id || i}
          role="tabpanel"
          id={`svx-panel-${tabs[i]?.id}`}
          aria-labelledby={`svx-tab-${tabs[i]?.id}`}
          hidden={i !== active}
        >
          {p}
        </div>
      ))}
    </div>
  );
}
