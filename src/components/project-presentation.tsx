import type { ComponentType } from "react";
import { CpaCaseStudy } from "@/components/cpa-case-study";
import { KanbanCaseStudy, KanbanHero } from "@/components/kanban-case-study";
import { PolarisCaseStudy } from "@/components/polaris-case-study";
import { ProjectInstrument } from "@/components/project-instrument";
import { WikiCaseStudy } from "@/components/wiki-case-study";
import {
  WikiMastersArticle,
  WikiMastersCaseStudy,
} from "@/components/wikimasters-case-study";
import { wikiMastersRussianOutcome } from "@/content/case-studies/wikimasters.ru";
import type { Project, ProjectSlug } from "@/content/portfolio";

type ProjectPresentation = {
  CaseStudy: ComponentType<{ russian?: boolean }>;
  HeroVisual: ComponentType<{ project: Project; russian?: boolean }>;
  OutcomeDetail?: ComponentType<{ russian?: boolean }>;
  factLabel: "Scale" | "Focus";
  heroClassName: string;
  mainClassName?: string;
  outcomeClassName?: string;
  outcomeStep: string;
};

function InstrumentHero({ project }: { project: Project }) {
  return <ProjectInstrument project={project} />;
}

function WikiMastersHero({ russian }: { russian?: boolean }) {
  return <WikiMastersArticle russian={russian} />;
}

function WikiMastersOutcome({ russian }: { russian?: boolean }) {
  if (russian)
    return <p className="wm-outcome-copy">{wikiMastersRussianOutcome}</p>;
  return (
    <p className="wm-outcome-copy">
      Authenticated authors create and edit articles with tags and media.
      Readers browse and search titles and summaries, then open the full
      article. The list cache expires after 60 seconds and is invalidated after
      writes.
    </p>
  );
}

function KanbanOutcome({ russian = false }: { russian?: boolean }) {
  return (
    <div className="kanban-outcome-signal" aria-hidden="true">
      <div>
        <i />
        <span>{russian ? "Мгновенно" : "Immediate"}</span>
        <small>{russian ? "действие пользователя" : "local intent"}</small>
      </div>
      <b>
        <i />
      </b>
      <div>
        <i />
        <span>{russian ? "Проверено" : "Validated"}</span>
        <small>{russian ? "проверка сервера" : "server authority"}</small>
      </div>
      <b>
        <i />
      </b>
      <div>
        <i />
        <span>{russian ? "Сохранено" : "Durable"}</span>
        <small>{russian ? "состояние подтверждено" : "accepted state"}</small>
      </div>
    </div>
  );
}

export const projectPresentations: Record<ProjectSlug, ProjectPresentation> = {
  "cpa-platform": {
    CaseStudy: CpaCaseStudy,
    HeroVisual: InstrumentHero,
    factLabel: "Scale",
    heroClassName: "cpa-detail-hero",
    outcomeStep: "06",
  },
  "reliable-kanban": {
    CaseStudy: KanbanCaseStudy,
    HeroVisual: KanbanHero,
    OutcomeDetail: KanbanOutcome,
    factLabel: "Scale",
    heroClassName: "kanban-detail-hero",
    outcomeClassName: "kanban-outcome",
    outcomeStep: "04",
  },
  "frontend-engineering-wiki": {
    CaseStudy: WikiCaseStudy,
    HeroVisual: InstrumentHero,
    factLabel: "Scale",
    heroClassName: "wiki-detail-hero",
    outcomeClassName: "wiki-outcome",
    outcomeStep: "06",
  },
  polaris: {
    CaseStudy: PolarisCaseStudy,
    HeroVisual: InstrumentHero,
    factLabel: "Scale",
    heroClassName: "polaris-detail-hero",
    outcomeStep: "07",
  },
  wikimasters: {
    CaseStudy: WikiMastersCaseStudy,
    HeroVisual: WikiMastersHero,
    OutcomeDetail: WikiMastersOutcome,
    factLabel: "Focus",
    heroClassName: "",
    mainClassName: "wm-detail",
    outcomeStep: "05",
  },
};
