"use client";
import { useEffect, useRef, useState } from "react";
import type { HomeLocale } from "@/content/home";

export function Waterfront({ locale }: { locale: HomeLocale }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLAnchorElement>(null);
  const view = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const ru = locale === "ru";
  useEffect(() => {
    const surface = canvas.current;
    const control = view.current;
    const link = marker.current;
    if (
      !surface ||
      !control ||
      !link ||
      !surface.getContext("webgl2", { antialias: true })
    )
      return;
    let active = true;
    let release: (() => void) | undefined;
    function lost() {
      setReady(false);
      release?.();
      release = undefined;
    }
    surface.addEventListener("webglcontextlost", lost);
    import("./scene")
      .then(({ mount }) => {
        if (!active) return;
        release = mount(surface, control, link);
        setReady(true);
      })
      .catch((error) => {
        console.warn("Waterfront unavailable", error);
      });
    return () => {
      active = false;
      surface.removeEventListener("webglcontextlost", lost);
      release?.();
    };
  }, []);
  return (
    <div className="city-stage" data-ready={ready}>
      <canvas
        ref={canvas}
        aria-label={ru ? "Финансовый район" : "Financial district"}
      />
      <a
        className="city-marker"
        ref={marker}
        href={`/${locale}/work/cpa-platform`}
        hidden={!ready}
      >
        {ru ? "Т-Банк" : "Tinkoff"} ↗
      </a>
      <label hidden={!ready}>
        <span>{ru ? "Ракурс" : "Camera angle"}</span>
        <input ref={view} type="range" min="-32" max="32" defaultValue="0" />
      </label>
    </div>
  );
}
