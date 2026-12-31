import * as T from "three";
import { cutaway } from "./cutaway";
import { district } from "./district";
import { water } from "./scene";

// A double-height gallery in the tapered front wall of the central spire.
// All dimensions are local to the threshold, looking down negative Z.
function gallery(scene: T.Scene, sky: T.Texture) {
  const hall = new T.Group();
  hall.position.set(0.5, 4.2, 0.38);
  scene.add(hall);
  const cube = new T.BoxGeometry();
  const parts = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), 500);
  parts.count = 0;
  hall.add(parts);
  function bar(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    const matrix = new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z);
    parts.setMatrixAt(parts.count, matrix);
    parts.setColorAt(parts.count++, new T.Color(color));
  }
  bar(0, 0, -1.78, 1.3, 1, 0.04, 0x08182c);
  for (const side of [-1, 1]) {
    bar(0, side * 0.425, -0.87, 1.24, 0.02, 1.8, 0x10243a);
    bar(side * 0.61, 0, -0.87, 0.04, 0.86, 1.8, 0x172b43);
    bar(0, side * 0.412, 0, 1.26, 0.025, 0.055, 0xffcb83);
    bar(side * 0.59, 0, 0, 0.026, 0.84, 0.05, 0xffca80);
    for (let i = 0; i < 38; i++) {
      const z = -i * 0.046;
      bar(
        side * 0.58,
        0,
        z,
        0.025,
        0.82,
        0.014,
        i % 5 === 0 ? 0xc38d5e : 0x35485d,
      );
      bar(
        side * (0.015 + 0.015 * i),
        0.404,
        -0.88,
        0.006,
        0.008,
        1.74,
        0x415067,
      );
    }
    for (let i = 0; i < 8; i++) {
      const z = -0.05 - i * 0.23;
      bar(side * 0.53, 0, z, 0.04, 0.83, 0.045, 0x071325);
      bar(side * 0.506, 0, z, 0.007, 0.8, 0.013, 0xffcb8c);
      bar(0, 0.381, z, 1.05, 0.035, 0.045, 0x071325);
      bar(0, 0.36, z, 1.02, 0.005, 0.009, 0xffdda2);
      bar(0, -0.412, z, 1.15, 0.003, 0.006, 0x334964);
    }
    for (const x of [0.16, 0.46]) {
      bar(side * x, -0.408, -0.86, 0.008, 0.006, 1.74, 0xff9b49);
      bar(side * x, 0.35, -0.86, 0.005, 0.006, 1.74, 0xffb767);
    }
    for (let i = 0; i < 15; i++) {
      bar(side * (0.11 + i * 0.025), 0, -1.75, 0.012, 0.82, 0.012, 0x1b3951);
    }
    bar(side * 0.093, 0, -1.74, 0.005, 0.81, 0.01, 0x83ddff);
  }
  // Soft reflections below the light strips on the polished stone floor.
  const floor = new T.Mesh(
    new T.PlaneGeometry(1.16, 1.76),
    new T.ShaderMaterial({
      vertexShader: `varying vec2 tile;
    void main(){tile=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 tile;
    void main(){
      float x=abs(tile.x-.5)*1.16;
      float z=tile.y*1.76;
      float beam=exp(-abs(x-.16)*46.)+.8*exp(-abs(x-.46)*28.);
      float stripe=exp(-abs(fract((z-.05)/.23)-.5)*7.);
      vec3 color=vec3(.008,.022,.048)+vec3(.23,.092,.032)*beam;
      color+=vec3(.16,.085,.043)*stripe*smoothstep(.22,.58,x);
      color+=vec3(.02,.07,.115)*exp(-abs(x-.093)*19.)*tile.y;
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.413, -0.87);
  hall.add(floor);
  // Projecting bronze reveals tie the entrance into the curtain wall.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const depth = 0.07 - i * 0.014;
      bar(
        side * (0.598 + i * 0.027),
        0,
        depth / 2,
        0.024,
        0.91,
        depth,
        0x26374a,
      );
      bar(
        side * (0.598 + i * 0.027),
        0,
        depth,
        0.009,
        0.91,
        0.006,
        i === 0 ? 0xffcc88 : 0x967453,
      );
    }
    bar(0, side * 0.45, 0.036, 1.43, 0.068, 0.142, 0x162638);
    bar(0, side * 0.445, 0.109, 1.43, 0.008, 0.006, 0xd39856);
    bar(0, side * 0.422, 0.11, 1.38, 0.006, 0.008, 0xffdfa0);
  }
  // Two glazed leaves slide into pockets behind the bronze jambs.
  // The reflected sky stays in world space as the mullions travel.
  const opening = { value: 0 };
  const doors = new T.Mesh(
    new T.PlaneGeometry(1.18, 0.83),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { sky: { value: sky }, opening },
      vertexShader: `
    varying vec3 world;
    varying vec2 panel;
    void main(){
      panel=position.xy;
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader: `
    uniform sampler2D sky;
    uniform float opening;
    varying vec3 world;
    varying vec2 panel;
    void main(){
      float x=abs(panel.x)-opening*.59;
      if(x<0.) discard;
      vec3 ray=normalize(world-cameraPosition);
      float pane=floor(x*7.);
      vec2 reflected=vec2(.5-ray.x*.55,.51+ray.y*.68+.018*sin(pane*4.));
      vec3 color=texture2D(sky,reflected).rgb*.8+vec3(.005,.017,.036);
      float seam=abs(fract(x*7.+.5)-.5)/7.;
      float aa=max(fwidth(panel.x),.0004);
      float edge=1.-smoothstep(.002,.003+aa,seam);
      float transom=1.-smoothstep(.002,.003+aa,abs(abs(panel.y)-.276));
      float frame=max(edge,transom);
      color+=vec3(.04,.07,.095)*exp(-seam*98.);
      color=mix(color,vec3(.009,.016,.027),frame);
      float border=min(.415-abs(panel.y),.59-abs(panel.x));
      vec3 amber=vec3(1.,.44,.105);
      color+=amber*(.48*exp(-border*32.)+.6*exp(-x*39.));
      float strip=1.-smoothstep(.002,.004+aa,abs(x-.009));
      color+=vec3(1.,.78,.41)*strip;
      float opacity=.82-.19*opening+.16*frame+.22*strip;
      gl_FragColor=vec4(color,min(1.,opacity));
      #include <colorspace_fragment>
    }`,
    }),
  );
  doors.position.z = 0.042;
  hall.add(doors);
  return opening;
}

export function mountArrival(canvas: HTMLCanvasElement, route: HTMLElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const city = district(scene, (wall) => {
    wall.defines.ARRIVAL = 1;
  });
  const opening = gallery(scene, city.backdrop.map);
  const sea = water(384);
  const horizon = new T.Vector3();
  const reflect = sea.onBeforeRender;
  sea.onBeforeRender = function (...args) {
    city.backdrop.skyMesh.visible = false;
    try {
      reflect.apply(this, args);
    } finally {
      city.backdrop.skyMesh.visible = true;
    }
  };
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  const uniforms = (sea.material as T.ShaderMaterial).uniforms;
  const camera = new T.PerspectiveCamera(39, 1, 0.012, 350);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 679px), (max-aspect-ratio: 6/5)");
  let frame = 0,
    last = -Infinity,
    visible = false,
    progress = 0;
  const intro = route.querySelector<HTMLElement>(".arrival-intro");
  if (!intro) throw new Error("Missing arrival intro");
  const platform = route.querySelector<HTMLElement>("#platform");
  if (!platform) throw new Error("Missing platform section");
  const story = platform.querySelector<HTMLElement>(".platform-story");
  if (!story) throw new Error("Missing platform copy");
  const stops = Array.from(
    platform.querySelectorAll<HTMLElement>(".platform-stop"),
  );
  const points =
    "showPopover" in HTMLElement.prototype
      ? Array.from(story.querySelectorAll<HTMLElement>(".platform-point"))
      : [];
  function dismiss(point: HTMLElement) {
    if (point.hidden) return;
    point.querySelector<HTMLElement>("[popover]")?.hidePopover?.();
    point.hidden = true;
  }
  const chapters = Array.from(story.querySelectorAll("article"));
  const markers = Array.from(
    story.querySelectorAll<HTMLAnchorElement>(".chapter-index a"),
  );
  const previous = story.querySelector<HTMLAnchorElement>(".chapter-prev");
  const next = story.querySelector<HTMLAnchorElement>(".chapter-next");
  const counter = story.querySelector(".chapter-number");
  function jump() {
    // An index jump should not fly through unrelated chapters.
    last = -Infinity;
    schedule();
  }
  for (const marker of markers) marker.addEventListener("click", jump);

  let pinned = false;
  let chapter = 0,
    current = -1;
  const interior = cutaway(city.backdrop.map, route.lang === "ru");
  const demo = story.querySelector<HTMLElement>(".request-simulation");
  const permission = story.querySelector<HTMLButtonElement>(
    ".authority-control button",
  );
  permission?.addEventListener("click", schedule);
  const result = demo?.querySelector("output");
  const actions = Array.from(
    story.querySelectorAll<HTMLButtonElement>(".request-actions button"),
  );
  const starts = actions.map(() => -Infinity);
  const requests = actions.map(() => -1);
  const duration = 1500;
  function run(event: MouseEvent) {
    const button =
      event.target instanceof Element ? event.target.closest("button") : null;
    if (!button || !result) return;
    const now = performance.now();
    const all = button.classList.contains("request-run");
    actions.forEach((action, i) => {
      if (all || action === button) starts[i] = now;
      else if (reduced.matches || now - starts[i] >= duration)
        starts[i] = -Infinity;
    });
    result.textContent = actions
      .filter((_, i) => Number.isFinite(starts[i]))
      .map((action) => action.dataset.result)
      .join(" · ");
    schedule();
  }
  demo?.addEventListener("click", run);
  const replays = Array.from(
    story.querySelectorAll<HTMLButtonElement>(".metric-replay"),
  );
  let replayStart = -Infinity;
  function replay() {
    replayStart = Number.isFinite(replayStart) ? -Infinity : performance.now();
    schedule();
  }
  for (const button of replays) button.addEventListener("click", replay);
  const initialHash = location.hash;
  const linkedStop =
    stops.find((stop) => stop.id === initialHash.slice(1)) ??
    (initialHash === "#identity" ? document.getElementById("identity") : null);
  // Finish the handoff even if scrolling stops at the scene boundary.
  let handoff = 0,
    exit = 0;
  const smooth = T.MathUtils.smoothstep;
  const render = (now: number) => {
    frame = 0;
    if (!visible) return;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    // Scroll events can precede ResizeObserver when the browser clamps scrollY.
    // Keep the previous chapter until the new anchors have been measured.
    if (width !== lastWidth || height !== lastHeight) {
      resize();
      return;
    }
    const rect = route.getBoundingClientRect();
    const platformTop = platform.getBoundingClientRect().top;
    pinned = platformTop <= 1 && rect.bottom >= height - 1;
    const remaining = platformTop / height;
    const open = reduced.matches
      ? Number(remaining < 0.52)
      : smooth(1 - remaining, 0, 0.92);
    const destination = Number(open >= 0.29);
    // A direct link renders synchronously. The first animation callback
    // can still carry the earlier timestamp of that same browser frame.
    const delta = Math.max(0, now - last);
    const step = Math.min(delta, 45) / 300;
    handoff =
      reduced.matches || !Number.isFinite(last)
        ? destination
        : T.MathUtils.clamp(handoff + (destination ? step : -step), 0, 1);
    const transitioning = handoff !== destination;
    // Native anchors and the camera use the same measured chapter distances.

    // Give long translations or zoomed text room to scroll before leaving
    // a chapter. Shorter compositions remain completely still.
    const extra = Math.max(0, story.offsetHeight - height);
    const distance = Math.max(0, -platformTop);
    // The longer camera moves span more distance. Measure the same anchors
    // used by chapter links, including any extra space for text zoom.
    let stop = 0;
    while (stop + 1 < stops.length && distance >= stops[stop + 1].offsetTop)
      stop++;
    const from = stops[stop].offsetTop + extra;
    const position = stops[stop + 1]
      ? stop +
        Math.max(0, distance - from) /
          Math.max(1, stops[stop + 1].offsetTop - from)
      : stop;
    chapter = reduced.matches
      ? Math.round(position)
      : T.MathUtils.lerp(chapter, position, 1 - Math.exp(-delta / 72));
    const active = Math.round(chapter);
    if (active !== current) {
      replayStart = -Infinity;
      if (counter) counter.textContent = String(active + 1).padStart(2, "0");
      if (previous) {
        previous.href = markers[active - 1]?.hash ?? "#platform";
        previous.hidden = active === 0;
      }
      if (next) {
        next.href = markers[active + 1]?.hash ?? "#platform";
        next.hidden = active === markers.length - 1;
      }
      chapters.forEach((article, i) => {
        article.toggleAttribute("data-current", i === active);
        article.inert = i !== active;

        if (i === active) markers[i].setAttribute("aria-current", "step");
        else markers[i].removeAttribute("aria-current");
      });
      starts.fill(-Infinity);
      if (result) result.textContent = "";
      current = active;
    }
    const start = Math.floor(chapter);
    const pose =
      chapter > 3
        ? start + T.MathUtils.clamp((chapter - start - 0.1) / 0.8, 0, 1)
        : start + smooth(chapter - start, 0.21, 0.79);
    // Match the illuminated release ring to the facade, then widen to the waterfront.
    const closing = Number(pose >= 23.5);
    exit =
      reduced.matches || !Number.isFinite(last)
        ? closing
        : T.MathUtils.clamp(exit + (closing ? step : -step), 0, 1);
    const exterior = exit >= 0.5;
    const dim = transitioning ? handoff : exit;
    canvas.style.filter =
      dim > 0 && dim < 1
        ? `brightness(${1 - 0.9 * Math.sin(Math.PI * dim) ** 2})`
        : "";
    const transit = pose >= 3 && pose < 7 ? pose - Math.floor(pose) : 0;
    const entering = transit > 0.01 && transit < (pose < 4 ? 0.92 : 0.94);
    platform.toggleAttribute("data-entering", entering);
    const readOffset = Math.min(
      extra,
      Math.max(
        0,
        chapters[active].offsetTop +
          chapters[active].offsetHeight -
          height +
          24,
      ),
      Math.max(0, distance - stops[active].offsetTop),
    );
    story.style.setProperty("--read-offset", `${-readOffset}px`);
    const pin = reduced.matches
      ? 0
      : Math.min(height * 0.6, Math.max(0, platformTop));
    const crop = Math.max(0, 88 - platformTop + pin - story.offsetTop);
    platform.style.setProperty("--pin", `${-pin}px`);
    platform.style.setProperty("--crop", `${crop}px`);
    platform.toggleAttribute(
      "data-waiting",
      !reduced.matches && (open < 0.61 || handoff < 0.85),
    );
    route.style.setProperty(
      "--shade",
      String(
        smooth(open, 0.4, 0.68) *
          (1 - smooth(transit, 0, 0.18) + smooth(transit, 0.79, 0.95)),
      ),
    );
    // Allow taller translations to finish scrolling before the title holds.
    const overflow = Math.max(0, intro.offsetHeight - height);
    const travel = Math.max(1, platform.offsetTop - height - overflow);
    const target = reduced.matches
      ? 0
      : T.MathUtils.clamp((-rect.top - overflow) / travel, 0, 1);
    if (open === 0 && delta < 30 && Math.abs(target - progress) < 0.0001) {
      schedule();
      return;
    }
    progress += (target - progress) * (1 - Math.exp(-delta / 65));
    last = now;
    // Use the same smoothed clock in both directions. The first 45svh
    // are reserved for the introduction, leaving the original dolly intact.
    const lead = (0.45 * height) / travel;
    const departure = reduced.matches ? 0 : progress / lead;
    const fade = smooth(departure, 0.08, 0.76);
    intro.style.setProperty("--intro-top", `${-overflow}px`);
    intro.style.setProperty("--intro-copy", String(1 - fade));
    intro.style.setProperty("--intro-lift", `${-12 * fade}px`);
    intro.style.setProperty(
      "--intro-shade",
      String(1 - smooth(departure, 0.32, 0.98)),
    );
    intro.toggleAttribute("data-away", fade >= 0.99);
    const retreat = smooth(pose, 23.5, 25);
    const p = exterior
      ? 0.34 * (1 - retreat)
      : reduced.matches
        ? 0
        : Math.max(0, (progress - lead) / (1 - lead));
    const mobile = narrow.matches;
    if (handoff < 0.5 || exterior) {
      // Slow the dolly as the scale changes from skyline to window mullions.
      const z =
        0.38 + (1 - p) ** 3 * (mobile ? 40 : 29) - 0.48 * smooth(p, 0.67, 1);
      const x = 0.5 + 5.5 * (1 - smooth(p, 0, 0.62));
      camera.position.set(
        x,
        4.2 +
          1.8 * (1 - smooth(p, 0, 0.55)) -
          0.48 * Math.sin(Math.PI * smooth(p, 0, 0.65)),
        z,
      );
      camera.lookAt(
        0.5,
        4.2 + 1.38 * (1 - smooth(p, 0, 0.48)),
        Math.min(0, z - 1),
      );
      const offset = exterior ? 1 : 1 - smooth(p, 0.02, 0.44);
      camera.fov = 39 + 18 * smooth(p, 0.48, 0.92);
      camera.setViewOffset(
        canvas.clientWidth,
        canvas.clientHeight,
        mobile ? 0 : -canvas.clientWidth * 0.205 * offset,
        mobile ? canvas.clientHeight * (exterior ? 0.19 : -0.18) * offset : 0,
        canvas.clientWidth,
        canvas.clientHeight,
      );
      camera.updateMatrixWorld();
      horizon.set(0.5, 0, -175).project(camera);
      city.backdrop.uniforms.horizon.value = (horizon.y + 1) / 2;
      city.backdrop.uniforms.viewport.value.set(
        canvas.clientWidth,
        canvas.clientHeight,
      );
      opening.value = smooth(p, 0.48, 0.675);
      sea.visible = p < 0.43;
      const seconds = reduced.matches ? 0 : now / 1000;
      uniforms.elapsed.value = seconds;
      uniforms.stern.value = city.animate(seconds);
      renderer.render(scene, camera);
    }
    const moving = Math.abs(chapter - position) > 0.0001;
    let sending = false;
    starts.forEach((start, i) => {
      const progress = !Number.isFinite(start)
        ? -1
        : reduced.matches
          ? 1
          : T.MathUtils.clamp((now - start) / duration, 0, 1);
      requests[i] = progress;
      if (progress >= 0 && progress < 1) sending = true;
      actions[i].toggleAttribute("data-sent", progress >= 0);
    });
    const elapsed = Math.max(0, now - replayStart);
    const replayButton =
      chapters[active].querySelector<HTMLButtonElement>(".metric-replay");
    const playing =
      !!replayButton &&
      !reduced.matches &&
      elapsed < Number(replayButton.dataset.duration);
    if (!playing) replayStart = -Infinity;
    for (const button of replays)
      button.toggleAttribute(
        "data-playing",
        playing && button === replayButton,
      );
    if (handoff >= 0.5 && !exterior) {
      const anchor = interior.draw(
        renderer,
        width,
        height,
        mobile,
        open,
        pose,
        requests,
        permission?.getAttribute("aria-pressed") !== "false",
        playing ? elapsed : Infinity,
      );
      const settled =
        pose === active && open === 1 && handoff === 1 && crop <= 90;
      points.forEach((point, index) => {
        if (!settled || index !== active) {
          dismiss(point);
          return;
        }
        point.style.setProperty(
          "--point-x",
          `${((1 + anchor.x) * width) / 2}px`,
        );
        point.style.setProperty(
          "--point-y",
          `${((1 - anchor.y) * height) / 2}px`,
        );
        point.hidden = false;
      });
    } else {
      points.forEach(dismiss);
    }
    if (!route.dataset.ready) {
      // The pinned cutaway adds scroll distance above the linked demo.
      route.dataset.ready = "true";
      measureOverflow();
      if (linkedStop) {
        requestAnimationFrame(() => {
          if (route.dataset.ready && location.hash === initialHash)
            linkedStop.scrollIntoView({ behavior: "instant" });
        });
      }
    }
    if (
      !reduced.matches &&
      (playing ||
        sending ||
        transitioning ||
        exit !== closing ||
        moving ||
        (!exterior && p < 0.72) ||
        (exterior && rect.bottom > 0) ||
        Math.abs(p - target) > 0.0001)
    )
      schedule();
  };
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }
  const measureOverflow = () => {
    platform.style.setProperty(
      "--overflow",
      `${route.dataset.ready ? Math.max(0, story.offsetHeight - canvas.clientHeight) : 0}px`,
    );
  };
  let lastHeight = 0,
    lastWidth = 0;
  const resize = () => {
    measureOverflow();
    // Re-anchor the current chapter when rotation changes the length of the journey.
    const changed =
      lastHeight !== canvas.clientHeight || lastWidth !== canvas.clientWidth;
    if (
      changed &&
      visible &&
      pinned &&
      current >= 0 &&
      lastHeight &&
      route.dataset.ready
    ) {
      stops[current].scrollIntoView({ behavior: "instant" });
    }
    lastHeight = canvas.clientHeight;
    lastWidth = canvas.clientWidth;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, narrow.matches ? 1.35 : 1.6),
    );
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    last = -Infinity;
    schedule();
  };
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  size.observe(intro);
  size.observe(story);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resize();
    else points.forEach(dismiss);
  });
  if (linkedStop) {
    visible = true;
    resize();
    cancelAnimationFrame(frame);
    render(performance.now());
  }
  observer.observe(canvas);
  window.addEventListener("scroll", schedule, { passive: true });
  reduced.addEventListener("change", resize);
  return () => {
    points.forEach(dismiss);
    permission?.removeEventListener("click", schedule);
    for (const button of replays) button.removeEventListener("click", replay);
    demo?.removeEventListener("click", run);
    for (const marker of markers) marker.removeEventListener("click", jump);
    for (const article of chapters) article.inert = false;
    observer.disconnect();
    size.disconnect();

    window.removeEventListener("scroll", schedule);
    reduced.removeEventListener("change", resize);
    cancelAnimationFrame(frame);
    city.dispose();
    sea.dispose();
    canvas.style.removeProperty("filter");
    route.style.removeProperty("--shade");
    platform.removeAttribute("data-entering");
    platform.removeAttribute("data-waiting");
    platform.style.removeProperty("--overflow");
    interior.dispose();
    for (const world of [scene, interior.scene])
      world.traverse((item) => {
        if (!(item instanceof T.Mesh)) return;
        item.geometry.dispose();
        if (item instanceof T.InstancedMesh) item.dispose();
        if (item !== sea)
          for (const material of [item.material].flat()) material.dispose();
      });
    renderer.dispose();
  };
}
