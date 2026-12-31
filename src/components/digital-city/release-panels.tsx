import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cpaCopy } from "@/content/case-studies/cpa-copy";

export function releasePanels(ru: boolean, outcome: string, article?: string) {
  const copy = cpaCopy[ru ? "ru" : "en"];
  return [
    {
      id: "platform-release",
      name: ru ? "Сборка" : "Production build",
      body: (
        <>
          <p className="arrival-label">
            {ru ? "04 / Релиз · Сборка" : "04 / Release · Production build"}
          </p>
          <h2>{ru ? "20 → 6 минут" : "20 → 6 minutes"}</h2>
          <p>
            {ru
              ? "Сборка для продакшена занимала 20 минут. Я оптимизировал настройки Vite и Rollup и уменьшил объём JavaScript при первой загрузке."
              : "A production build took 20 minutes. I tuned the Vite and Rollup configuration and reduced the initial JavaScript payload."}
          </p>
          <p>
            {ru
              ? "Каждая сборка занимала на 14 минут меньше. Это сокращение на 70%."
              : "Each build took 14 minutes less, a 70% reduction."}
          </p>
        </>
      ),
    },
    {
      id: "platform-regression",
      name: ru ? "Регрессионная проверка" : "Regression testing",
      body: (
        <>
          <p className="arrival-label">
            {ru
              ? "04 / Релиз · Ручная проверка"
              : "04 / Release · Manual regression"}
          </p>
          <h2>{ru ? "90 → 20 минут" : "90 → 20 minutes"}</h2>
          <p>
            {ru
              ? "Я автоматизировал проверки ключевых сценариев с помощью Cypress и Playwright. Компонентные и интеграционные тесты дополнили работу со Storybook."
              : "I automated critical user journeys with Cypress and Playwright. Component and integration tests complemented Storybook."}
          </p>
          <p>
            {ru
              ? "На ручную регрессионную проверку каждого релиза стало уходить на 70 минут меньше."
              : "That cut manual regression testing by 70 minutes per release."}
          </p>
        </>
      ),
    },
    {
      id: "platform-contribution",
      name: ru ? "Мой вклад" : "My contribution",
      body: (
        <>
          <p className="arrival-label">{copy.contribution}</p>
          <h2>
            {ru
              ? "От первого экрана до релиза"
              : "From first screen to release"}
          </h2>
          <p>{copy.contributionDescription}</p>
        </>
      ),
    },
    {
      id: "platform-outcome",
      name: ru ? "Результат" : "Outcome",
      body: (
        <>
          <p className="arrival-label">
            {ru ? "06 / Результат" : "06 / Outcome"}
          </p>
          <h2 className="district-outcome">{outcome}</h2>
          <div className="district-exits">
            {article && (
              <a href={article} target="_blank" rel="noreferrer">
                {ru ? "Читать полный разбор (EN)" : "Read full study"}{" "}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
            <Link href={ru ? "/ru" : "/en"}>
              <ArrowLeft size={17} aria-hidden="true" />
              {ru ? "Вернуться в город" : "Back to the city"}
            </Link>
          </div>
        </>
      ),
    },
  ];
}
