import type { ReactNode } from "react";
import * as english from "@/content/case-studies/cpa";
import { cpaRussian } from "@/content/case-studies/cpa.ru";
import { cpaCopy } from "@/content/case-studies/cpa-copy";
import { Arrival } from "./arrival";

export function FinancialDistrict({
  children,
  russian,
}: {
  children: ReactNode;
  russian: boolean;
}) {
  const c = cpaCopy[russian ? "ru" : "en"];
  const { managerDomains, partnerDomains, decisions } = russian
    ? cpaRussian
    : english;
  const wing = (
    label: string,
    title: string,
    description: string,
    domains: readonly string[],
  ) => (
    <>
      <p className="arrival-label">{label}</p>
      <h2>{title}</h2>
      <p>{description}</p>
      <ul>
        {domains.map((domain) => (
          <li key={domain}>{domain}</li>
        ))}
      </ul>
    </>
  );
  return (
    <Arrival
      russian={russian}
      panels={[
        {
          id: "platform-overview",
          name: russian ? "Обзор" : "Overview",
          body: (
            <>
              <p className="arrival-label">{c.overview}</p>
              <h2>
                {c.twoProducts}
                <br />
                {c.oneModel}
              </h2>
              <p>{c.overviewDescription}</p>
            </>
          ),
        },
        {
          id: "platform-manager",
          name: russian ? "Менеджер" : "Manager",
          body: wing(
            c.operations,
            c.manager,
            c.managerDescription,
            managerDomains,
          ),
        },
        {
          id: "platform-partner",
          name: russian ? "Партнёр" : "Partner",
          body: wing(
            c.selfService,
            c.partner,
            c.partnerDescription,
            partnerDomains,
          ),
        },
        {
          id: "platform-foundation",
          name: russian ? "Основа" : "Foundation",
          body: (
            <>
              <p className="arrival-label">{c.foundation}</p>
              <h2>{decisions[0].decision}</h2>
              <p>{decisions[0].why}</p>
              <strong>{c.foundationParts}</strong>
              <p>
                {russian
                  ? "Переход между интерфейсами позволял менеджеру работать от имени партнёра."
                  : "The bridge let managers work in the partner interface on a partner’s behalf."}
              </p>
            </>
          ),
        },
      ]}
    >
      {children}
    </Arrival>
  );
}
