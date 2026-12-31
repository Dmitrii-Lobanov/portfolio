import { Bell, MessagesSquare, Play } from "lucide-react";

export function RequestSimulation({ russian }: { russian: boolean }) {
  const actions = russian
    ? ["Вкладка A", "Вкладка B", "Чат", "Уведомления"]
    : ["Tab A", "Tab B", "Chat", "Notifications"];
  const results = russian
    ? ["A → 1842", "B → 7291", "Чат → менеджер", "Уведомления → менеджер"]
    : ["A → 1842", "B → 7291", "Chat → manager", "Notifications → manager"];
  return (
    <>
      <p className="arrival-label">
        {russian ? "02 / Симуляция" : "02 / Simulation"}
      </p>
      <h2>{russian ? "Чей запрос?" : "Who sends each request?"}</h2>
      <p>
        {russian
          ? "В A открыта статистика партнёра 1842, в B — 7291. Чат и уведомления принадлежат менеджеру."
          : "A requests statistics for 1842 and B for 7291. Chat and notifications use the manager’s session."}
      </p>
      <div className="request-simulation">
        <button type="button" className="request-run">
          <Play size={16} fill="currentColor" aria-hidden="true" />
          {russian ? "Запустить все четыре" : "Run all four"}
        </button>
        <div className="request-actions">
          {actions.map((action, i) => (
            <button
              type="button"
              key={action}
              aria-label={action}
              title={action}
              data-result={results[i]}
            >
              {i === 2 ? (
                <MessagesSquare size={16} aria-hidden="true" />
              ) : i === 3 ? (
                <Bell size={16} aria-hidden="true" />
              ) : null}
              <span>{action}</span>
            </button>
          ))}
        </div>
        <output aria-live="polite" aria-atomic="true" />
      </div>
    </>
  );
}
