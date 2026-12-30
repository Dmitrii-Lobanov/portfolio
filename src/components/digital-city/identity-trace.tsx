"use client";

import { ChartNoAxesColumn, MessagesSquare, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import type { cpaCopy } from "@/content/case-studies/cpa-copy";

const paths = [
  "M50 0 V18 C50 59 150 35 150 80",
  "M150 0 V80",
  "M250 0 V18 C250 59 150 35 150 80",
];

export function IdentityTrace({
  copy,
}: {
  copy: (typeof cpaCopy)["en" | "ru"]["identity"];
}) {
  const [trace, setTrace] = useState({ source: 0, run: 0 });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { source, run } = trace;
  return (
    <section
      id="identity"
      aria-labelledby="identity-title"
      className="identity-scene"
    >
      <div>
        <p className="arrival-label">{copy.label}</p>
        <h2 id="identity-title">{copy.title}</h2>
        <p>{copy.lead}</p>
        <p>{copy.detail}</p>
      </div>
      <div className="identity-trace" data-manager={source === 1}>
        <fieldset>
          <legend>{copy.prompt}</legend>
          <div className="identity-sources">
            {copy.origins.map((origin, i) => {
              const Icon = i === 1 ? MessagesSquare : ChartNoAxesColumn;
              return (
                <button
                  key={origin}
                  type="button"
                  disabled={!ready}
                  aria-pressed={i === source}
                  onClick={() =>
                    setTrace(({ run }) => ({ source: i, run: run + 1 }))
                  }
                >
                  <span>{origin}</span>
                  <Icon size={24} aria-hidden="true" />
                  <strong>{copy.actions[i]}</strong>
                  <small>{["1842", "●", "7291"][i]}</small>
                </button>
              );
            })}
          </div>
        </fieldset>
        <svg
          className="identity-lines"
          aria-hidden="true"
          viewBox="0 0 300 80"
          preserveAspectRatio="none"
        >
          {paths.map((path) => (
            <path key={path} d={path} />
          ))}
          <path d={paths[source]} className="identity-active" />
          {run > 0 && (
            <path
              key={run}
              pathLength="100"
              className="identity-pulse"
              d={paths[source]}
            />
          )}
        </svg>
        <div className="identity-result" aria-live="polite" aria-atomic="true">
          <ShieldCheck aria-hidden="true" />
          <strong>{copy.owners[source]}</strong>
          <span>{copy.routes[source]}</span>
        </div>
        <p>{copy.backend}</p>
      </div>
    </section>
  );
}
