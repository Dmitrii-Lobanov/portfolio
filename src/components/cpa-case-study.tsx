import { ArrowUpRight } from "lucide-react";

import * as cpaEnglish from "@/content/case-studies/cpa";
import { cpaRussian } from "@/content/case-studies/cpa.ru";
import { cpaCopy } from "@/content/case-studies/cpa-copy";

export function CpaCaseStudy({ russian = false }: { russian?: boolean } = {}) {
  const copy = cpaCopy[russian ? "ru" : "en"];
  const { decisions } = russian ? cpaRussian : cpaEnglish;
  return (
    <section className="district-notes">
      <p className="arrival-label">
        {russian ? "Инженерные решения" : "Engineering decisions"}
      </p>
      <h2>{copy.decisionsTitle}</h2>
      <p>{copy.decisionsDescription}</p>
      {decisions.map((decision) => (
        <details key={decision.number}>
          <summary>{decision.question}</summary>
          <h3>{decision.decision}</h3>
          <p>{decision.why}</p>
        </details>
      ))}
      <div className="district-reading">
        <span>{copy.notes}</span>
        <a
          href="https://medium.com/@dmitriilobanov3/optimizing-a-large-react-redux-app-from-render-chaos-to-a-3x-faster-ui-9d6b2038eb05"
          target="_blank"
          rel="noreferrer"
        >
          <span>{copy.performance}</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
        <a
          href="https://medium.com/@dmitriilobanov3/frontend-system-design-of-a-large-cpa-platform-b0c448f20ba4"
          target="_blank"
          rel="noreferrer"
        >
          <span>{copy.system}</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
        <a
          href="https://medium.com/@dmitriilobanov3/building-a-large-cpa-platform-at-tinkoff-product-workflows-behind-a-complex-fintech-frontend-edb82069ad2c"
          target="_blank"
          rel="noreferrer"
        >
          <span>{copy.workflows}</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <p>{copy.confidentiality}</p>
    </section>
  );
}
