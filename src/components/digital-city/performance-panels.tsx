import { productionMetrics } from "@/content/case-studies/cpa";
import { cpaRussian } from "@/content/case-studies/cpa.ru";

export function performancePanels(ru: boolean) {
  const metrics = ru ? cpaRussian.productionMetrics : productionMetrics;
  const steps = [
    [
      "performance",
      "LCP",
      ru
        ? "Ключевые страницы загружались медленно. Я оптимизировал JS-бандлы и убрал лишние зависимости."
        : "Critical pages loaded slowly. I optimized JavaScript bundles and removed unnecessary dependencies.",
      ru
        ? "На 75-м процентиле самый крупный видимый элемент появлялся на четыре секунды раньше."
        : "At the 75th percentile, the largest visible element appeared four seconds sooner.",
    ],
    [
      "interaction",
      "INP",
      ru
        ? "После действия пользователя интерфейс обновлялся с задержкой. Я отдельно проверял время до следующей отрисовки."
        : "The interface was slow to respond to input. I tracked how long it took to paint the next frame after an interaction.",
      ru
        ? "Время отклика на 75-м процентиле сократилось на 350 мс."
        : "At the 75th percentile, the wait fell by 350 milliseconds.",
    ],
    [
      "stability",
      "CLS",
      ru
        ? "Когда приходили данные, содержимое страницы сдвигалось. Я заранее резервировал место и уменьшил сдвиги при загрузке шрифтов."
        : "Content shifted as data arrived. I reserved space for incoming data and reduced reflow when fonts loaded.",
      ru
        ? "При повторном запросе я оставлял на экране предыдущие данные."
        : "During a refetch, I kept the previous content in place.",
    ],
    [
      "renders",
      "React",
      ru
        ? "Я разделил управление состоянием и загрузку данных с помощью Redux Toolkit и RTK Query."
        : "I improved React rendering by separating state updates from data fetching with Redux Toolkit and RTK Query.",
      ru
        ? "Лишние рендеры считали отдельно. Результаты проверяли в контролируемых тестах и по данным мониторинга в продакшене."
        : "I measured unnecessary renders separately. We verified the performance changes with production monitoring and controlled tests.",
    ],
  ];
  return steps.map(([id, name, lead, detail], i) => ({
    id: `platform-${id}`,
    name,
    body: (
      <>
        <p className="arrival-label">
          {ru ? "Производительность" : "Performance"} / {name}
        </p>
        <h2>{metrics[i][0]}</h2>
        <strong className="metric-scope">{metrics[i][1]}</strong>
        <p>{lead}</p>
        <p>{detail}</p>
        {i < 2 && (
          <button
            type="button"
            className="metric-replay"
            data-duration={i === 0 ? 6000 : 500}
          >
            <span>{ru ? "Сравнить время" : "Compare in real time"}</span>
            <span>{ru ? "Остановить" : "Stop replay"}</span>
          </button>
        )}
      </>
    ),
  }));
}
