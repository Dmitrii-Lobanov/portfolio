// One clock for the camera, labels and text. Native scrolling owns the page
// except during an explicitly requested trip between chapter anchors.
export function travel(
  route: HTMLElement,
  stops: HTMLElement[],
  motion: MediaQueryList,
  schedule: () => void,
  signal: AbortSignal,
) {
  let position = window.scrollY;
  let velocity = 0;
  let previous = 0;
  let trip:
    | {
        from: number;
        to: number;
        start: number;
        duration: number;
        destination: HTMLElement;
      }
    | undefined;

  function cancel() {
    trip = undefined;
  }
  function reset() {
    cancel();
    previous = 0;
  }
  const opts = { signal, passive: true };
  for (const event of ["wheel", "pointerdown", "touchstart", "keydown"]) {
    window.addEventListener(event, cancel, opts);
  }
  for (const event of ["popstate", "hashchange", "pagehide"]) {
    window.addEventListener(event, reset, opts);
  }
  // Mobile browser controls resize the visual viewport during normal scroll.
  let width = window.innerWidth;
  window.addEventListener(
    "resize",
    () => {
      if (width !== window.innerWidth) reset();
      width = window.innerWidth;
    },
    opts,
  );
  motion.addEventListener("change", reset, opts);
  document.addEventListener("visibilitychange", reset, opts);

  route.addEventListener(
    "click",
    (event) => {
      if (
        motion.matches ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>("a.city-next");
      if (!link) return;
      const index = stops.findIndex((stop) => link.hash === `#${stop.id}`);
      if (index < 0) return;
      const destination = stops[index];
      const to = destination.getBoundingClientRect().top + window.scrollY;
      event.preventDefault();
      // Give the two large orbits more time than the straight approaches.
      const duration = [8500, 2600, 3600, 3900, 3300, 3200][index];
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      link.blur();
      trip = {
        from: window.scrollY,
        to,
        start: performance.now(),
        duration,
        destination,
      };
      schedule();
    },
    { signal },
  );

  return (now: number) => {
    const elapsed = previous ? Math.min((now - previous) / 1000, 1 / 30) : 0;
    previous = now;
    if (trip) {
      const u = Math.max(0, Math.min(1, (now - trip.start) / trip.duration));
      // Nearly linear through the middle: cameraTiming handles the turns.
      const distance = u - (0.25 * Math.sin(2 * Math.PI * u)) / (2 * Math.PI);
      position = trip.from + (trip.to - trip.from) * distance;
      velocity = 0;
      window.scrollTo({ top: position, behavior: "instant" });
      if (u < 1) schedule();
      else {
        const { destination } = trip;
        cancel();
        destination.focus({ preventScroll: true });
      }
      return position;
    }
    const target = window.scrollY;
    if (motion.matches || elapsed <= 0) {
      velocity = 0;
      position = target;
      return position;
    }
    // Exact critically damped response: retain velocity across wheel steps,
    // converge without bouncing, and stop requesting frames once settled.
    const omega = 16;
    const gap = position - target;
    const decay = Math.exp(-omega * elapsed);
    const step = (velocity + omega * gap) * elapsed;
    position = target + (gap + step) * decay;
    velocity = (velocity - omega * step) * decay;
    if (Math.abs(position - target) > 0.15 || Math.abs(velocity) > 2)
      schedule();
    else {
      position = target;
      velocity = 0;
    }
    return position;
  };
}
