import { stateLayers } from "@/content/case-studies/cpa";
import { cpaRussian } from "@/content/case-studies/cpa.ru";
import { cpaCopy } from "@/content/case-studies/cpa-copy";

export function architecturePanels(ru: boolean) {
  const copy = cpaCopy[ru ? "ru" : "en"];
  const layers = ru ? cpaRussian.stateLayers : stateLayers;
  const owners = (start: number) => (
    <dl className="ownership-list">
      {layers.slice(start, start + 2).map((layer) => (
        <div key={layer.name}>
          <dt>
            {layer.name} · {layer.owner}
          </dt>
          <dd>{layer.purpose}</dd>
        </div>
      ))}
    </dl>
  );
  return [
    {
      id: "platform-architecture",
      name: copy.access,
      body: (
        <>
          <p className="arrival-label">{copy.architecture} · RTK Query</p>
          <h2>{ru ? "Что вернул сервер?" : "What came back?"}</h2>
          <p>
            {ru
              ? "Возьмём запрос с разрешённым доступом. Сервер вернул статистику партнёра 1842 в виде доменных моделей. Для графика нужны подписи и значения по дням."
              : "Consider an authorized request for partner 1842. The backend returns domain models. The chart needs a label and a conversion count for each day."}
          </p>
          <p>
            {ru
              ? "Я поручил RTK Query загрузку данных, кэширование и инвалидацию. Числа в примере условные."
              : "I used RTK Query to fetch the data, cache it and invalidate stale results. The figures here are illustrative."}
          </p>
        </>
      ),
    },
    {
      id: "platform-view-model",
      name: copy.viewModel,
      body: (
        <>
          <p className="arrival-label">
            {copy.architecture} · {copy.viewModel}
          </p>
          <h2>{ru ? "Из ответа API в график" : "From response to chart"}</h2>
          <p>
            {ru
              ? "Я вынес подготовку данных в хуки React и селекторы. В этом примере они упорядочивают дни и подбирают подпись для каждого столбца."
              : "I used React hooks and selectors to build the view model. In this example they put the days in order and pair each bar with its label."}
          </p>
          <p>{copy.architectureDescription}</p>
        </>
      ),
    },
    {
      id: "platform-state",
      name: copy.ownership,
      body: (
        <>
          <p className="arrival-label">
            {copy.architecture} · {ru ? "Состояние" : "State"}
          </p>
          <h2>{ru ? "Кто хранит состояние?" : "Who owns the state?"}</h2>
          <p>
            {ru
              ? "Я учитывал источник данных, срок их жизни и какие части интерфейса должны обновиться."
              : "I chose the owner based on where the data came from, how long it lived and which views needed to update."}
          </p>
          {owners(0)}
        </>
      ),
    },
    {
      id: "platform-ui-state",
      name: ru ? "Состояние интерфейса" : "UI state",
      body: (
        <>
          <p className="arrival-label">{copy.architecture} · UI</p>
          <h2>{ru ? "Где черновик?" : "What if I open a form?"}</h2>
          <p>
            {ru
              ? "Я оставлял черновик в самой форме."
              : "I kept the draft in the form. Editing it only needs to update that component tree."}
          </p>
          {owners(2)}
        </>
      ),
    },
  ];
}
