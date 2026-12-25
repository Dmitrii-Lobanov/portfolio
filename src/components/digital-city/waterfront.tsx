"use client";
import { useEffect, useRef, useState } from "react";
import type { HomeLocale } from "@/content/home";

export function Waterfront({ locale }: { locale: HomeLocale }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLDivElement>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const ready = status === "ready";
  const ru = locale === "ru";
  useEffect(() => {
    const surface = canvas.current;

    const link = marker.current;
    if (!surface || !link) return;
    if (!surface.getContext("webgl2", { antialias: true })) {
      setStatus("fallback");
      return;
    }
    let active = true;
    let release: (() => void) | undefined;
    function lost() {
      active = false;
      setStatus("fallback");
      release?.();
      release = undefined;
    }
    surface.addEventListener("webglcontextlost", lost);
    import("./scene")
      .then(({ mount }) => {
        if (!active) return;
        release = mount(surface, link, () => {
          if (active) setStatus("ready");
        });
      })
      .catch((error) => {
        if (!active) return;
        setStatus("fallback");
        console.warn("Waterfront unavailable", error);
      });
    return () => {
      active = false;
      surface.removeEventListener("webglcontextlost", lost);
      release?.();
    };
  }, []);
  return (
    <div
      className="city-stage"
      data-ready={ready}
      data-fallback={status === "fallback"}
    >
      <canvas ref={canvas} aria-label={ru ? "Набережная" : "Waterfront"} />
      <div className="city-marker" ref={marker} hidden={!ready}>
        <a href={`/${locale}/work/cpa-platform`}>
          01 / {ru ? "Т-Банк" : "Tinkoff"}
        </a>
        <a href={`/${locale}/work/reliable-kanban`}>02 / Reliable Kanban</a>
        <a href={`/${locale}/thinking/edge-case-inc`}>03 / Edge Case Inc.</a>
      </div>
    </div>
  );
}
