import { contributionStories } from "@/content/case-studies/cpa";
import { cpaRussian } from "@/content/case-studies/cpa.ru";

export function onboardingPanels(ru: boolean) {
  const incident = (
    ru ? cpaRussian.contributionStories : contributionStories
  )[1];
  return [
    {
      id: "platform-onboarding",
      name: incident.label,
      body: (
        <>
          <p className="arrival-label">
            {ru ? "Онбординг / Сбой" : "Onboarding / Incident"}
          </p>
          <h2>{ru ? "Данные терялись при отправке" : "The missing data"}</h2>
          <p>{incident.pressure}</p>
          <p>
            {ru
              ? "Каждая линия на схеме — одна заявка. Разрыв на одной из десяти линий показывает масштаб сбоя."
              : "Each line represents a submission. One broken path in ten illustrates the scale of the problem."}
          </p>
        </>
      ),
    },
    {
      id: "platform-replacement",
      name: ru ? "Замена интеграции" : "Replacing the integration",
      body: (
        <>
          <p className="arrival-label">
            {ru ? "Онбординг / Исправление" : "Onboarding / Fix"}
          </p>
          <h2>{ru ? "Я заменил интеграцию" : "I replaced the integration"}</h2>
          <p>
            {ru
              ? "Я перенёс отправку заявок во внутреннее решение и взял на себя ответственность за работу этого механизма."
              : "I took responsibility for how the form submitted data and moved that behavior into a solution our team controlled."}
          </p>
          <p>
            {ru
              ? "Это устранило ошибку потери данных. На схеме новая заявка проходит через наш механизм отправки."
              : "That resolved the data loss defect. The diagram follows a new submission through the replacement."}
          </p>
        </>
      ),
    },
  ];
}
