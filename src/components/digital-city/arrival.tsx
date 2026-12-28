"use client";
import { ArrowDown } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

export function Arrival({
  children,
  russian,
  panels,
}: {
  children: ReactNode;
  russian: boolean;
  panels: { name: string; body: ReactNode }[];
}) {
  const [selected, select] = useState(0);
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
    <section ref={ref} className="arrival" data-selection={selected}>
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
        <div className="platform-story">
          <nav
            aria-label={russian ? "Части платформы" : "Explore the platform"}
          >
            {panels.map(({ name }, index) => (
              <button
                type="button"
                key={name}
                aria-pressed={selected === index}
                aria-controls={`platform-${index}`}
                onClick={() => select(index)}
              >
                {name}
              </button>
            ))}
          </nav>
          <div aria-live="polite">
            {panels.map(({ name, body }, index) => (
              <article
                key={name}
                id={`platform-${index}`}
                data-current={index === selected}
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
