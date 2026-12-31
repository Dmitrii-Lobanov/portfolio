import type { ReactNode } from "react";
import { cpaCopy } from "@/content/case-studies/cpa-copy";
import { architecturePanels } from "./architecture-panels";
import { Arrival } from "./arrival";
import { IdentityTrace } from "./identity-trace";
import { onboardingPanels } from "./onboarding-panels";
import { performancePanels } from "./performance-panels";
import { releasePanels } from "./release-panels";
import { RequestSimulation } from "./request-simulation";

export function FinancialDistrict({
  children,
  outcome,
  article,
  russian,
}: {
  children: ReactNode;
  outcome: string;
  article?: string;
  russian: boolean;
}) {
  const { platform } = cpaCopy[russian ? "ru" : "en"];
  const panels = platform.map(
    ({ id, name, label, title, lead, detail, question, answer }) => ({
      id: `platform-${id}`,
      name,
      question,
      answer,
      body: (
        <>
          <p className="arrival-label">{label}</p>
          <h2>{title}</h2>
          <p>{lead}</p>
          <p>{detail}</p>
        </>
      ),
    }),
  );
  const office = {
    id: "platform-workstation",
    name: russian ? "Рабочее место" : "Workstation",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Рабочее место менеджера" : "02 / Manager’s desk"}
        </p>
        <h2>
          {russian
            ? "Один менеджер. Два партнёра."
            : "One manager. Multiple identities."}
        </h2>
        <p>
          {russian
            ? "В одной вкладке открыт кабинет партнёра 1842, в другой — 7291. Менеджер проверяет статистику, и тут приходит сообщение."
            : "Partner 1842 is open in one tab, 7291 in another. The manager is checking conversions when a chat message comes in."}
        </p>
        <p>
          {russian
            ? "Статистика у каждого партнёра своя. А чат и уведомления должны оставаться у менеджера в обеих вкладках."
            : "Each tab needs its own partner identity. Chat and notifications must still reach the manager in both."}
        </p>
      </>
    ),
  };
  const passage = {
    id: "platform-application",
    name: russian ? "Внутри приложения" : "Inside the application",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Внутри приложения" : "02 / Inside the application"}
        </p>
        <h2>
          {russian
            ? "Чей контекст нужен запросу?"
            : "Which identity travels with the request?"}
        </h2>
        <p>
          {russian
            ? "Голубая линия ведёт к статистике партнёра 1842. По янтарной идёт запрос к чату менеджера."
            : "The blue path carries a request for partner 1842’s statistics. The amber path carries a request for the manager’s chat."}
        </p>
        <p>
          {russian
            ? "Оба запроса могут уйти из одной вкладки. Поэтому при выборе контекста я учитывал и то, к какой функции обращался пользователь."
            : "Both can start in the same browser tab. To choose the right identity, I also had to account for which feature made the request."}
        </p>
      </>
    ),
  };
  const core = {
    id: "platform-session",
    name: russian ? "Сессия менеджера" : "Session core",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Исходная сессия" : "02 / Original session"}
        </p>
        <h2>
          {russian
            ? "Менеджер остаётся на связи"
            : "The manager stays connected"}
        </h2>
        <p>
          {russian
            ? "Менеджер переходит из кабинета партнёра 1842 в кабинет 7291. Чей чат откроется, если нажать на уведомление?"
            : "The manager switches from partner 1842 to 7291. When a message arrives, whose chat opens?"}
        </p>
        <p>
          {russian
            ? "Чат самого менеджера. Я привязал чат и уведомления к исходной сессии, поэтому выбор партнёра в любой вкладке на них не влиял."
            : "The manager’s. I tied chat and notifications to the original session so switching partners in either tab left both features unchanged."}
        </p>
      </>
    ),
  };
  const parallel = {
    id: "platform-parallel",
    name: russian ? "Два партнёра" : "Parallel identities",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Контекст вкладки" : "02 / Tab context"}
        </p>
        <h2>
          {russian ? "Две вкладки. Два партнёра." : "Two tabs. Two partners."}
        </h2>
        <p>
          {russian
            ? "Менеджер открывает кабинет 7291 во вкладке B. Во вкладке A он по-прежнему видит конверсии партнёра 1842."
            : "The manager checks conversions for partner 1842 in tab A, then opens partner 7291 in tab B. Refreshing the figures in A still returns results for 1842."}
        </p>
        <p>
          {russian
            ? "Я хранил ID партнёра в каждой вкладке отдельно. Чат и уведомления остались у менеджера."
            : "I kept the active partner ID local to each tab. Both tabs still used the manager’s session for chat and notifications."}
        </p>
      </>
    ),
  };
  const risk = {
    id: "platform-shared-id",
    name: russian ? "Риск общего ID" : "Shared ID risk",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Гипотетический сценарий" : "02 / Hypothetical risk"}
        </p>
        <h2>
          {russian ? "Что, если ID общий?" : "What if both tabs shared one ID?"}
        </h2>
        <p>
          {russian
            ? "Допустим, вкладка A записала ID 1842. Открыв партнёра 7291, вкладка B перезаписала бы это значение."
            : "Suppose tab A stored 1842 in a shared field. Opening partner 7291 in tab B would overwrite that value."}
        </p>
        <p>
          {russian
            ? "В A всё ещё открыт кабинет 1842, но следующий запрос мог бы уйти от имени 7291."
            : "Tab A would still show 1842, but its next request could go out as 7291."}
        </p>
      </>
    ),
  };
  const resolution = {
    id: "platform-tab-local",
    name: russian ? "ID и токен" : "ID and token",
    body: (
      <>
        <p className="arrival-label">
          {russian ? "02 / Реализация" : "02 / Implementation"}
        </p>
        <h2>
          {russian ? "У каждой вкладки свой ID" : "Each tab keeps its own ID"}
        </h2>
        <p>
          {russian
            ? "Я сохранял ID партнёра в sessionStorage вкладки. Для запроса фронтенд по этому ID находил в памяти краткоживущий токен."
            : "I stored the partner ID in each tab’s sessionStorage. For a partner request, the frontend used that ID to look up a short-lived token in memory."}
        </p>
        <p>
          {russian
            ? "Вкладка A получает токен для 1842, а B — для 7291. Чат и уведомления используют сессию менеджера."
            : "A uses the token for 1842. B uses the one for 7291. Chat and notifications still use the manager’s session."}
        </p>
      </>
    ),
  };
  const simulation = {
    id: "platform-simulation",
    name: russian ? "Симуляция" : "Simulation",
    body: <RequestSimulation russian={russian} />,
  };
  const authority = {
    id: "platform-authority",
    name: russian ? "Права доступа" : "Backend authority",
    body: <IdentityTrace russian={russian} />,
  };
  return (
    <Arrival
      russian={russian}
      panels={[
        ...panels,
        office,
        passage,
        core,
        parallel,
        risk,
        resolution,
        simulation,
        authority,
        ...architecturePanels(russian),
        ...onboardingPanels(russian),
        ...performancePanels(russian),
        ...releasePanels(russian, outcome, article),
      ]}
    >
      {children}
    </Arrival>
  );
}
