import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { district } from "./district";
import { headland } from "./observatory";
import { studio } from "./studio";
import { cameraTiming } from "./timing";
import { travel } from "./travel";

export function water(size: number) {
  return new Reflector(new T.PlaneGeometry(350, 350), {
    textureWidth: size,
    textureHeight: size,
    multisample: 0,
    shader: {
      name: "Harbor",
      uniforms: {
        color: { value: null },
        textureMatrix: { value: null },
        tDiffuse: { value: null },
        elapsed: { value: 0 },
        stern: { value: null },
      },
      vertexShader: `
 uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 world;
 void main(){
 projected=textureMatrix*vec4(position,1.);
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
      fragmentShader: `
 uniform sampler2D tDiffuse;
 uniform float elapsed;
 uniform vec2 stern[12];
 varying vec4 projected;
 varying vec3 world;
 float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){
 vec2 a=floor(p),b=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 void main(){
 vec2 uv=projected.xy/projected.w;
 // Wind stays anchored to the harbor as the camera travels.
 vec2 p=world.xz;
 float t=elapsed;
 float swell=sin(dot(p,vec2(.82,1.52))-t*1.12)
            +.48*sin(dot(p,vec2(-1.75,1.1))-t*.86);
 vec2 drift=p+vec2(.09,-.14)*t;
 float chop=noise(drift*vec2(1.3,5.6)+swell*.35)-.5;
 float ripple=noise((p+vec2(-.12,.05)*t)*vec2(8.5,2.4)+chop)-.5;
 float fine=noise(p*vec2(4.,17.)+vec2(.41,-.69)*t)-.5;
 float nearWater=1.-smoothstep(32.,154.,distance(cameraPosition,world));
 float wave=.09*swell+.49*chop+.29*ripple+.22*fine;
 float foam=0.;
 // Measure distance along the closest stretch of each boat's recent path.
 for(int i=0;i<12;i+=4){
   vec2 delta=p-stern[i];
   if(dot(delta,delta)>64.)continue;
   float best=100., along=0.;
   for(int j=0;j<3;j++){
     vec2 offset=p-stern[i+j], segment=stern[i+j+1]-stern[i+j];
     float f=clamp(dot(offset,segment)/max(dot(segment,segment),.001),0.,1.);
     vec2 side=offset-f*segment;
     if(dot(side,side)<best){
       best=dot(side,side);
       along=2.*(float(j)+f);
     }
   }
   float fade=smoothstep(0.,.28,along)*(1.-smoothstep(.65,5.95,along));
   float width=sqrt(best);
   float edge=width-(.35+.24*along)+.14*chop+.11*fine;
   float crest=1.-smoothstep(.025,.19+.035*along,abs(edge));
   float prop=(1.-smoothstep(.0,.32+.1*along,width))*(1.-smoothstep(.1,3.8,along));
   float wash=noise(p*6.+vec2(.5,t*.62)+ripple);
   foam+=fade*(crest*.53+prop*.65)*smoothstep(.12,.87,wash+.28*fine);
   wave+=fade*.25*sin(edge*15.-1.8*t)*(1.-smoothstep(.1,.78,abs(edge)));
 }
 uv+=vec2(.012*(ripple+chop),.109*wave)*nearWater;
 // Vertical scatter softens reflected windows into broken light trails.
 vec3 reflection=vec3(0.);
 for(int i=-2;i<=2;i++){
 reflection+=texture2D(tDiffuse,uv+vec2(0.,float(i)*.009)).rgb*.2;
 }
 vec3 base=mix(vec3(.009,.028,.058),vec3(.001,.009,.025),nearWater);
 // Amplify warm shore lights while keeping reflected sky subdued.
 float gold=max(0.,reflection.r-reflection.b);
 vec3 light=reflection*vec3(.84,.68,.44)+gold*vec3(1.65,.62,.075);
 float grazing=pow(1.-clamp(normalize(cameraPosition-world).y,0.,1.),4.);
 vec3 sky=vec3(.014,.028,.05)*grazing;
 vec3 surface=(base+sky)*(1.+wave*.62)+light*max(.15,.93+wave*1.55)*nearWater;
 gl_FragColor=vec4(mix(surface,vec3(.46,.69,.8),foam),1.);
 #include <colorspace_fragment>
 }`,
    },
  });
}

export function mount(
  canvas: HTMLCanvasElement,
  marker: HTMLDivElement,
  onFirstFrame: () => void,
) {
  let firstFrame = true;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const {
    dispose,
    dome,
    routeGlow,
    animate,
    backdrop,
    observatoryBridge,
    studioBridge,
  } = district(scene);
  const stacked = matchMedia("(max-aspect-ratio: 6/5), (max-width: 679px)");
  const harbor = water(stacked.matches ? 384 : 512);
  const waterUniforms = (harbor.material as T.ShaderMaterial).uniforms;
  harbor.rotation.x = -Math.PI / 2;
  // Only architecture and route lights belong in the reflection target.
  // Reuse the reflection between idle mobile frames. Every camera move
  // still gets a fresh projection, including the first frame after resize.
  let reuseReflection = false,
    lastReflection = -Infinity;
  const reflect = harbor.onBeforeRender;
  harbor.onBeforeRender = function (...args) {
    if (reuseReflection) return;
    backdrop.skyMesh.visible = false;
    try {
      reflect.apply(this, args);
    } finally {
      backdrop.skyMesh.visible = true;
    }
  };
  scene.add(harbor);
  const camera = new T.PerspectiveCamera(36, 1, 0.2, 400);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = canvas.parentElement;
  const route = stage?.parentElement;
  if (!route) throw new Error("Missing waterfront route");
  const stops = Array.from(route.querySelectorAll("section"));
  const labels = Array.from(marker.querySelectorAll("a"));
  // Each pair is an eye and a point of interest. Both splines share time,
  // so reversing native scroll retraces the exact same turn at the bridge.
  const keys = [
    [-65, 20, 64, 3, 3, 18],
    [-50, 16, 43, 2, 3, 11],
    [-32, 12, 30, 0, 4, 3],
    [-18, 8, 27, 0, 5, 0],
    [-6, 7, 27, 0, 5.6, 0],
    [6, 6, 26, 0, 5.6, 0],
  ];
  // Descend outside the quay, track the promenade, then clear the lamps
  // on the inside of the bridge bend before looking up toward campus.
  const promenade = [
    keys[keys.length - 2],
    keys[keys.length - 1],
    [12, 4.1, 18, 1, 2.8, 3],
    [12, 2.3, 10.5, 4, 1.15, 6],
    [10, 1.35, 7.3, 6.1, 0.78, 7.05],
    [8, 1.38, 8.35, 4.5, 0.76, 8.4],
    [6.95, 2.56, 10.2, 3.6, 1.28, 12.35],
    [5.55, 2.99, 12.8, 6.85, 1.48, 18.2],
    [3.1, 3.25, 13.9, 6.8, 1.75, 25],
    [-2, 5.4, 13, 5, 1.5, 36],
  ];
  // Follow the same centerline as traffic. Look through each bend so the
  // next stretch of road stays in frame even when the user stops scrolling.
  function bridgePose(
    road: T.CatmullRomCurve3,
    progress: number,
    clearance: number,
  ) {
    const eye = road.getPointAt(progress);
    const aim = road.getPointAt(progress + 0.15);
    return [eye.x, eye.y + clearance, eye.z, aim.x, aim.y + 0.35, aim.z];
  }
  const approach = [
    promenade[promenade.length - 1],
    [-1, 4.4, 20, 3.5, 1.65, 34],
    [-0.4, 3.25, 25.5, -2.6, 1.15, 31.7],
    [-2.2, 2.65, 29.7, -6.5, 1.5, 31.25],
    bridgePose(observatoryBridge, 0.13, 1.15),
    bridgePose(observatoryBridge, 0.25, 0.91),
    bridgePose(observatoryBridge, 0.38, 0.93),
    bridgePose(observatoryBridge, 0.52, 1.06),
    bridgePose(observatoryBridge, 0.63, 1.45),
    [-18.5, 4.05, 43.1, -23.2, 2.55, 40.1],
    [-22, 5.3, 48, -25, 3.1, 36],
    [-31, 4.8, 56, headland.x, 3.55, headland.z],
  ];
  const abort = new AbortController();
  const portrait = route.querySelector<HTMLImageElement>(".studio-portrait");
  if (!portrait) throw new Error("Missing portrait");
  let visible = true,
    frame = 0;
  const terrace = studio(
    scene,
    portrait,
    schedule,
    abort.signal,
    backdrop.uniforms.elapsed,
  );
  const flight = [
    approach[approach.length - 1],
    [-32, 4.35, 48, -27.8, 3.2, 35],
    [-31.9, 3.85, 41, -32.9, 2.2, 34.6],
    [-32.25, 3.45, 37, -36.1, 2.14, 33.65],
    bridgePose(studioBridge, 0.16, 1.14),
    bridgePose(studioBridge, 0.27, 0.96),
    bridgePose(studioBridge, 0.4, 0.92),
    bridgePose(studioBridge, 0.53, 1.04),
    bridgePose(studioBridge, 0.65, 1.48),
    // Peel away from the roadway and climb around the open terrace side.
    [-47.8, 5.2, 16.8, -47, 4.2, 6],
    [-54.9, 10.1, 15, ...terrace.point(0, 0.75, 1)],
    [-58.4, 12.15, 9.8, ...terrace.point(0, 1.7, 0.5)],
    [...terrace.point(0, 2.2, 9), ...terrace.point(0, 1.7, 0)],
    [...terrace.point(0, 1.85, 3.8), ...terrace.point(0, 1.78, 0)],
  ];

  // Back straight out through the terrace opening before gaining altitude.
  const panorama = [
    flight[flight.length - 1],
    [...terrace.point(0, 1.95, 6.3), ...terrace.point(0, 1.74, 0)],
    [...terrace.point(0, 2.4, 11), ...terrace.point(0, 1.7, 0)],
    // Round the corner at roof height, keeping the desk in view until
    // the bridge emerges behind the tower. Then widen out over the bay.
    [-58.6, 12.5, 3.5, -46, 10.1, 3],
    [-58.8, 14.8, -2.6, -45.6, 9.2, 3.4],
    [-57.6, 20.5, -9.4, -44, 9.2, 5],
    [-59, 26, -15, -40, 8.4, 9],
    [-68, 30, -16, -34, 6, 14],
    [-81, 32, -8, -27, 4, 18],
    [-92, 33, 10, -23, 3, 20],
    [-97, 36, 34, -21, 3, 20],
    [-96, 37, 56, -21, 3, 18],
    [-91, 36, 72, -21, 3, 17],
  ];
  const curve = (i: number, poses = keys) =>
    new T.CatmullRomCurve3(
      poses.map((k) => new T.Vector3(k[i], k[i + 1], k[i + 2])),
      false,
      "catmullrom",
      0.48,
    );
  const path = curve(0),
    gaze = curve(3),
    waterfront = curve(0, promenade),
    street = curve(3, promenade),
    orbit = curve(0, approach),
    destination = curve(3, approach),
    fly = curve(0, flight),
    aim = curve(3, flight),
    retreat = curve(0, panorama),
    skyline = curve(3, panorama);
  const focus = new T.Vector3(),
    anchor = new T.Vector3();

  const timings = [
    cameraTiming(path, gaze, 0, 0.8),
    cameraTiming(waterfront, street),
    cameraTiming(orbit, destination),
    cameraTiming(fly, aim),
    cameraTiming(retreat, skyline),
  ];
  const actions = stops.map((stop) =>
    stop.querySelector<HTMLElement>(".city-next"),
  );
  const scrollPosition = travel(route, stops, motion, schedule, abort.signal);
  // Idle animation skips layout and scroll work. Input still renders immediately.
  let ambientFrame = 0,
    lastDraw = 0,
    seconds = 0;
  function draw(now: number, stationary = false) {
    reuseReflection =
      stationary && stacked.matches && now - lastReflection < 62;
    if (!reuseReflection) lastReflection = now;
    if (!motion.matches && lastDraw)
      seconds += Math.min(100, now - lastDraw) / 1000;
    lastDraw = now;
    waterUniforms.elapsed.value = seconds;
    waterUniforms.stern.value = animate(seconds);
    renderer.render(scene, camera);
    if (!motion.matches && !ambientFrame)
      ambientFrame = requestAnimationFrame(idle);
  }
  function idle(now: number) {
    ambientFrame = 0;
    if (!visible || document.hidden || motion.matches || frame) return;
    if (now - lastDraw >= 32) draw(now, true);
    else ambientFrame = requestAnimationFrame(idle);
  }
  function render(now: number) {
    frame = 0;
    if (!visible || document.hidden || !route) return;
    const narrow = stacked.matches;
    const visual = scrollPosition(now);
    const actual = Math.max(0, -route.getBoundingClientRect().top);
    const y = Math.max(0, actual + visual - window.scrollY);
    const offsets = stops.map((stop) => stop.offsetTop);
    const reduced = motion.matches;
    const fractions = timings.map((_, i) =>
      T.MathUtils.clamp((y - offsets[i]) / (offsets[i + 1] - offsets[i]), 0, 1),
    );
    const [opening, bank, campus, observatory, studioExit] = fractions;
    const pass = reduced ? 0 : timings[1](bank);
    const intro = reduced ? 0 : timings[0](opening);
    const leg = reduced ? 0 : timings[2](campus);
    const arrival = reduced ? 0 : timings[3](observatory);
    if (leg > 0.65 && portrait?.loading === "lazy") portrait.loading = "eager";
    // Cut behind the opaque About section when travel is disabled.
    const pullback = reduced ? Number(y >= offsets[4]) : timings[4](studioExit);
    const reveal = T.MathUtils.smoothstep(pullback, 0.13, 0.34);
    const closing = T.MathUtils.smoothstep(pullback, 0.69, 1);
    routeGlow.opacity =
      0.36 + 0.49 * T.MathUtils.smoothstep(pullback, 0.31, 0.74);
    if (pullback > 0) {
      retreat.getPoint(pullback, camera.position);
      skyline.getPoint(pullback, focus);
    } else if (arrival > 0) {
      fly.getPoint(arrival, camera.position);
      aim.getPoint(arrival, focus);
    } else if (leg > 0) {
      destination.getPoint(leg, focus);
      orbit.getPoint(leg, camera.position);
    } else if (bank > 0 && !reduced) {
      street.getPoint(pass, focus);
      waterfront.getPoint(pass, camera.position);
    } else {
      gaze.getPoint(intro, focus);
      path.getPoint(intro, camera.position);
    }
    const entering =
      T.MathUtils.smoothstep(arrival, 0.12, 0.3) -
      T.MathUtils.smoothstep(arrival, 0.74, 0.98);
    const crossing =
      T.MathUtils.smoothstep(leg, 0.12, 0.33) -
      T.MathUtils.smoothstep(leg, 0.77, 0.96);
    dome(leg, labels[2].matches(":hover,:focus-visible"));
    const turn =
      T.MathUtils.smoothstep(pass, 0.25, 0.52) -
      T.MathUtils.smoothstep(pass, 0.76, 0.97);
    const travelShift = narrow
      ? 0
      : 0.19 +
        0.038 * T.MathUtils.smoothstep(leg, 0.72, 1) -
        0.15 * (turn + crossing + entering) -
        0.08 * T.MathUtils.smoothstep(arrival, 0.75, 1) -
        0.025 * (1 - T.MathUtils.smoothstep(intro, 0, 0.4)) -
        0.14 * reveal;
    const shift = T.MathUtils.lerp(travelShift, narrow ? 0 : 0.19, closing);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    // Make space for the actual localized copy at each stop. While
    // travelling, open the viewport without resizing the WebGL buffer.
    const bottoms = actions.map((action) =>
      narrow && action ? action.offsetTop + action.offsetHeight : 0,
    );
    let space = 0,
      reading = 0;
    for (const [i, stop] of stops.entries()) {
      const before = i === 0 ? 1 : fractions[i - 1];
      const after = i === timings.length ? 0 : fractions[i];
      // Clear the skyline before text appears, then retain clearance until it leaves.
      const framing =
        T.MathUtils.smoothstep(before, 0.66, 0.88) *
        (1 - T.MathUtils.smoothstep(after, 0.29, 0.51));
      const incoming = T.MathUtils.smoothstep(before, 0.855, 0.965);
      const outgoing = T.MathUtils.smoothstep(after, 0.19, 0.31);
      const opacity = reduced ? 1 : incoming * (1 - outgoing);
      reading = reduced ? 1 : Math.max(reading, framing);
      const delta = Math.max(0, offsets[i] - actual);
      const lift =
        reduced || !incoming ? 0 : Math.max(0, delta - 24 * (1 - incoming));
      stop.style.setProperty("--lift", `${-lift}px`);
      stop.style.setProperty("--copy", String(opacity));
      stop.toggleAttribute("data-away", opacity < 0.05);
      if (
        !reduced ||
        (y >= offsets[i] - 1 && y < (offsets[i + 1] ?? Infinity) - 1)
      )
        space = Math.max(
          space,
          (reduced ? 1 : framing) * Math.max(0.35 * h, bottoms[i] + 6),
        );
    }
    const top = narrow ? Math.min(space, h * 0.74) : 0;
    stage?.style.setProperty("--top", `${top}px`);
    const viewHeight = h - top;
    // The mobile gradient is fully opaque above the copy boundary.
    renderer.setScissorTest(top > 0);
    if (top > 0) renderer.setScissor(0, 0, w, Math.ceil(viewHeight) + 1);
    // Expand the visible sky and water instead of moving the camera
    // backwards when the text clears on tall displays.
    const filmHeight = narrow ? Math.min(viewHeight, w * 1.16) : viewHeight;
    const aspect = w / filmHeight;
    camera.fov =
      (narrow ? 49 : 39) +
      7 * T.MathUtils.smoothstep(Math.max(arrival, pullback), 0.68, 1) +
      (narrow ? 0 : 3) * closing;
    camera.position
      .sub(focus)
      .multiplyScalar(Math.max(1, (narrow ? 1 : 1.55) / aspect))
      .add(focus);
    camera.setViewOffset(
      w,
      filmHeight,
      -shift * w,
      filmHeight / 2 - top - 0.555 * viewHeight,
      w,
      h,
    );
    camera.lookAt(focus);
    // Keep the far-shore lights on the waterline as the camera descends.
    {
      camera.updateMatrixWorld();
      anchor.subVectors(focus, camera.position);
      const distance = Math.min(
        anchor.x === 0
          ? Infinity
          : (Math.sign(anchor.x) * 175 - camera.position.x) / anchor.x,
        anchor.z === 0
          ? Infinity
          : (Math.sign(anchor.z) * 175 - camera.position.z) / anchor.z,
      );
      anchor.multiplyScalar(distance).add(camera.position);
      anchor.y = 0;
      anchor.project(camera);
      backdrop.uniforms.horizon.value = (anchor.y + 1) * 0.5;
      backdrop.uniforms.viewport.value.set(w, h);
      backdrop.uniforms.skyScale.value = h / filmHeight;
    }
    stage?.style.setProperty(
      "--shade",
      String(narrow ? 1 : 0.12 + 0.88 * reading),
    );
    stage?.style.setProperty(
      "--studio",
      String(T.MathUtils.smoothstep(arrival, 0.78, 0.96) * (1 - reveal)),
    );
    draw(now);
    for (const [i, label] of labels.entries()) {
      if (i === 0) anchor.set(0.5, 13.63, -0.6);
      else if (i === 1) anchor.set(5, 4, 36);
      else anchor.copy(headland).setY(7.66);
      anchor.project(camera);
      const x = ((anchor.x + 1) * w) / 2,
        y = ((1 - anchor.y) * h) / 2;
      label.hidden =
        (reduced && y > h * 0.25) ||
        pullback > 0 ||
        arrival > 0.23 ||
        (intro > 0.3 && !(i === 2 && leg > 0.9)) ||
        x < 45 ||
        x > w - (narrow ? 68 : 86) ||
        y < (narrow ? top + 60 : h < 600 ? 120 : 132);
      const below = i === 2 && (narrow || h < 600) && leg === 0;
      label.toggleAttribute("data-below", below);
      label.style.left = `${x}px`;
      label.style.top = `${below ? h - 54 : y}px`;
    }
    marker.style.opacity = String(
      1 -
        T.MathUtils.smoothstep(intro, 0.12, 0.32) +
        T.MathUtils.smoothstep(leg, 0.9, 0.98),
    );
    // Reveal the canvas and labels together once the initial pose is drawn.
    if (firstFrame && !renderer.getContext().isContextLost()) {
      firstFrame = false;
      onFirstFrame();
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const mobile = stacked.matches;
    const resolution = mobile ? 384 : 512;
    harbor.getRenderTarget().setSize(resolution, resolution);
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        mobile ? 1.35 : 1.5,
        Math.sqrt((mobile ? 850000 : 1500000) / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);

    schedule();
  }
  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });

  const opts = { signal: abort.signal };
  for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
    labels[2].addEventListener(event, schedule, opts);
  window.addEventListener("scroll", schedule, { ...opts, passive: true });
  window.addEventListener("resize", schedule, opts);
  size.observe(route);
  motion.addEventListener("change", schedule, opts);
  document.addEventListener("visibilitychange", schedule, opts);
  size.observe(canvas);
  observer.observe(canvas);
  resize();
  return () => {
    stage?.style.removeProperty("--top");
    stage?.style.removeProperty("--studio");
    stage?.style.removeProperty("--shade");
    for (const stop of stops) {
      stop.removeAttribute("data-away");
      stop.style.removeProperty("--lift");
      stop.style.removeProperty("--copy");
    }
    abort.abort();
    cancelAnimationFrame(ambientFrame);
    cancelAnimationFrame(frame);
    observer.disconnect();
    size.disconnect();
    terrace.dispose();
    dispose();
    harbor.dispose();
    scene.traverse((item) => {
      if (!(item instanceof T.Mesh)) return;
      item.geometry.dispose();
      if (item instanceof T.InstancedMesh) item.dispose();
      if (item !== harbor) for (const m of [item.material].flat()) m.dispose();
    });
    renderer.dispose();
  };
}
