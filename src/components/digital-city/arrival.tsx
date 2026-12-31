"use client";
import { ArrowDown, ChevronDown, ChevronUp, List, Plus, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

function stopPosition(index: number) {
  // Reserve longer moves for the descent to the desk and the return to the city.
  return (
    index +
    Math.min(4, Math.max(0, index - 3)) * 0.75 +
    Math.max(0, index - 23) * 0.75
  );
}

export function Arrival({
  children,
  russian,
  panels,
}: {
  children: ReactNode;
  russian: boolean;
  panels: {
    id: string;
    name: string;
    question?: string;
    answer?: string;
    body: ReactNode;
  }[];
}) {
  const indexDialog = useRef<HTMLDialogElement>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const route = ref.current;
    const canvas = route?.querySelector("canvas");
    if (!route || !canvas) return;
    let active = true;
    let restoreFrame = 0;
    let dispose: (() => void) | undefined;
    function stop() {
      active = false;
      dispose?.();
      dispose = undefined;
      delete route?.dataset.ready;
    }
    const fallback = () => {
      if (!active) return;
      // Removing the camera travel changes the document height. Keep a
      // linked or visible chapter in view when switching to the text layout.
      const current = route.querySelector<HTMLElement>("article[data-current]");
      const rect = current?.getBoundingClientRect();
      const target = route.dataset.ready
        ? rect &&
          rect.top < innerHeight &&
          rect.bottom > 90 &&
          (route.querySelector("#platform")?.getBoundingClientRect().top ??
            Infinity) < 90
          ? current
          : null
        : document.getElementById(location.hash.slice(1));
      route.querySelector("dialog")?.close();
      stop();
      route.dataset.fallback = "true";
      if (target && route.contains(target))
        restoreFrame = requestAnimationFrame(() =>
          target.scrollIntoView({ behavior: "instant" }),
        );
    };
    canvas.addEventListener("webglcontextlost", fallback);
    if (canvas.getContext("webgl2", { antialias: true })) {
      import("./arrival-scene")
        .then(({ mountArrival }) => {
          if (active) dispose = mountArrival(canvas, route);
        })
        .catch(fallback);
    } else {
      fallback();
    }
    return () => {
      cancelAnimationFrame(restoreFrame);
      canvas.removeEventListener("webglcontextlost", fallback);
      delete route.dataset.fallback;
      stop();
    };
  }, []);
  return (
    <section ref={ref} className="arrival" lang={russian ? "ru" : "en"}>
      <div className="arrival-stage" aria-hidden="true">
        <canvas />
      </div>
      <div className="arrival-intro">
        {children}
        <a className="arrival-skip" href="#platform">
          <ArrowDown size={17} />
          {russian ? "К разбору проекта" : "Skip to case study"}
        </a>
      </div>
      <div className="arrival-travel" aria-hidden="true" />
      <section
        id="platform"
        style={
          {
            "--travel": stopPosition(panels.length - 1) + 0.36,
          } as React.CSSProperties
        }
        aria-label={russian ? "Устройство продукта" : "Product system"}
      >
        {panels.map(({ id }, index) => (
          <span
            className="platform-stop"
            key={id}
            id={id}
            style={{
              gridRow: index + 1,
              top: `var(--static-top, calc(var(--step) * ${stopPosition(index)}))`,
            }}
          >
            {id === "platform-simulation" && <span id="identity" />}
          </span>
        ))}
        <div className="platform-story">
          <nav
            aria-label={
              russian ? "Навигация по проекту" : "Case study navigation"
            }
          >
            <a
              className="chapter-prev"
              href="#platform"
              aria-label={russian ? "Предыдущая глава" : "Previous chapter"}
            >
              <ChevronUp size={19} />
            </a>
            <button
              type="button"
              className="chapter-open"
              aria-haspopup="dialog"
              aria-label={russian ? "Все главы" : "All chapters"}
              onClick={() => {
                const dialog = indexDialog.current;
                dialog?.showModal();
                dialog?.querySelector<HTMLElement>("[aria-current]")?.focus();
              }}
            >
              <List size={17} aria-hidden="true" />
              <span className="chapter-number">01</span>
              <span>{panels.length}</span>
            </button>
            <a
              className="chapter-next"
              href="#platform"
              aria-label={russian ? "Следующая глава" : "Next chapter"}
            >
              <ChevronDown size={19} />
            </a>
            <dialog
              ref={indexDialog}
              className="chapter-index"
              aria-labelledby="chapter-title"
            >
              <header>
                <strong id="chapter-title">
                  {russian ? "Главы проекта" : "Case study chapters"}
                </strong>
                <button
                  type="button"
                  aria-label={russian ? "Закрыть" : "Close"}
                  onClick={() => indexDialog.current?.close()}
                >
                  <X size={20} />
                </button>
              </header>
              <div>
                {panels.map(({ name, id }, index) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={() =>
                      requestAnimationFrame(() => indexDialog.current?.close())
                    }
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {name}
                  </a>
                ))}
              </div>
            </dialog>
          </nav>
          {panels
            .filter((panel) => panel.question)
            .map(({ id, question, answer }) => (
              <div className="platform-point" key={id} hidden>
                <button type="button" popoverTarget={`${id}-note`}>
                  <Plus size={16} aria-hidden="true" />
                  {question}
                </button>
                <div popover="auto" id={`${id}-note`} className="platform-note">
                  <button
                    type="button"
                    popoverTarget={`${id}-note`}
                    popoverTargetAction="hide"
                    aria-label={russian ? "Закрыть" : "Close"}
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                  <strong>{question}</strong>
                  <p>{answer}</p>
                </div>
              </div>
            ))}
          <div className="platform-copy">
            {panels.map(({ id, body }, index) => (
              <article
                key={id}
                style={{ gridRow: `var(--reading-row, ${index + 1})` }}
              >
                {body}
              </article>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}
