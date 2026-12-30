"use client";
import { ArrowDown, Plus, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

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
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const route = ref.current;
    const canvas = route?.querySelector("canvas");
    if (!route || !canvas) return;
    let active = true;
    let dispose: (() => void) | undefined;
    function stop() {
      active = false;
      dispose?.();
      dispose = undefined;
      delete route?.dataset.ready;
    }
    const fallback = () => {
      if (!active) return;
      stop();
      route.dataset.fallback = "true";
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
        aria-label={russian ? "Устройство продукта" : "Product system"}
      >
        {panels.map(({ id }, index) => (
          <span
            className="platform-stop"
            key={id}
            id={id}
            style={{
              top: `calc(var(--step) * ${index > 3 ? 3 + (index - 3) * 2 : index})`,
            }}
          />
        ))}
        <div className="platform-story">
          <nav aria-label={russian ? "Главы раздела" : "Product chapters"}>
            {panels.map(({ name, id }, index) => (
              <a key={id} href={`#${id}`} aria-label={name}>
                <span>{name}</span>
                {String(index + 1).padStart(2, "0")}
              </a>
            ))}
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
            {panels.map(({ id, body }) => (
              <article key={id}>{body}</article>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}
