import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { district } from "./district";
import { headland } from "./observatory";
import { studio } from "./studio";

function water() {
  return new Reflector(new T.PlaneGeometry(350, 350), {
    textureWidth: 512,
    textureHeight: 512,
    multisample: 0,
    shader: {
      name: "Harbor",
      uniforms: {
        color: { value: null },
        textureMatrix: { value: null },
        tDiffuse: { value: null },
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
 varying vec4 projected;
 varying vec3 world;
 float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){
 vec2 a=floor(p),b=smoothstep(vec2(0.),vec2(1.),fract(p));
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 void main(){
 vec2 uv=projected.xy/projected.w;
 // Orient the wavelets across the line of sight as the camera turns.
 vec2 axis=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]));
 vec2 p=vec2(dot(world.xz,vec2(axis.y,-axis.x)),dot(world.xz,axis));
 float wave=noise(p*vec2(.8,8.))*.65+noise(p*vec2(2.4,21.))*.35-.5;
 float nearWater=1.-smoothstep(32.,115.,distance(cameraPosition,world));
 uv+=vec2(.012,.115)*wave*nearWater;
 // Vertical scatter softens reflected windows into broken light trails.
 vec3 reflection=vec3(0.);
 for(int i=-2;i<=2;i++){
 reflection+=texture2D(tDiffuse,uv+vec2(0.,float(i)*.009)).rgb*.2;
 }
 vec3 base=mix(vec3(.009,.028,.058),vec3(.001,.009,.025),nearWater);
 // Amplify warm shore lights while keeping reflected sky subdued.
 float gold=max(0.,reflection.r-reflection.b);
 vec3 light=reflection*vec3(.84,.68,.44)+gold*vec3(1.65,.62,.075);
 gl_FragColor=vec4(base*(1.+wave*.35)+light*(.93+wave*1.55)*nearWater,1.);
 #include <colorspace_fragment>
 }`,
    },
  });
}

export function mount(canvas: HTMLCanvasElement, marker: HTMLDivElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const { dispose, dome } = district(scene);
  const harbor = water();
  harbor.rotation.x = -Math.PI / 2;
  // Only architecture and route lights belong in the reflection target.
  const reflect = harbor.onBeforeRender;
  harbor.onBeforeRender = function (...args) {
    const sky = scene.background;
    scene.background = null;
    try {
      reflect.apply(this, args);
    } finally {
      scene.background = sky;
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
    [15, 6, 18, 0, 5, 1],
    [18, 6, 8, 2, 2, 7],
    [13, 4.7, 6, 7, 1.8, 17],
    [8, 3.7, 10, 6, 1.9, 30],
    [-2, 5.4, 13, 5, 1.5, 36],
  ];
  // Continue from the existing campus pose without changing the first spline.
  const approach = [
    keys[keys.length - 1],
    [-7, 6, 17, 5, 1.8, 36],
    [-12, 7, 25, 3, 2, 35],
    [-12, 8, 36, -6, 1.7, 30],
    [-11, 7, 43, -18, 1.8, 36],
    [-18, 5, 53, -24, 3, 36],
    [-31, 4.8, 56, headland.x, 3.55, headland.z],
  ];
  const abort = new AbortController();
  const portrait = route.querySelector<HTMLImageElement>(".studio-portrait");
  if (!portrait) throw new Error("Missing portrait");
  let visible = true,
    frame = 0;
  const terrace = studio(scene, portrait, schedule, abort.signal);
  const flight = [
    approach[approach.length - 1],
    [-36, 7, 52, -25, 4, 35],
    [-46, 11, 44, -25, 4, 34],
    [-56, 14, 29, -39, 6, 12],
    [-59, 12, 12, ...terrace.point(0, 1.8, 1)],
    [...terrace.point(0, 2.2, 9), ...terrace.point(0, 1.7, 0)],
    [...terrace.point(0, 1.85, 3.8), ...terrace.point(0, 1.78, 0)],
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
    orbit = curve(0, approach),
    destination = curve(3, approach),
    fly = curve(0, flight),
    aim = curve(3, flight);
  const focus = new T.Vector3(),
    anchor = new T.Vector3();

  function render() {
    frame = 0;
    if (!visible || document.hidden || !route) return;
    const narrow =
      canvas.clientWidth < 901 || canvas.clientWidth / innerHeight <= 1.2;
    const y = -route.getBoundingClientRect().top;
    const middle = stops[1].offsetTop;
    const end = stops[2].offsetTop;
    const progress = T.MathUtils.clamp(
      y < middle
        ? (0.4 * y) / middle
        : 0.4 + (0.6 * (y - middle)) / (end - middle),
      0,
      1,
    );
    const t = motion.matches ? 0 : progress;
    const leg = motion.matches
      ? 0
      : T.MathUtils.clamp((y - end) / (stops[3].offsetTop - end), 0, 1);
    const arrival = motion.matches
      ? 0
      : T.MathUtils.clamp(
          (y - stops[3].offsetTop) / (stops[4].offsetTop - stops[3].offsetTop),
          0,
          1,
        );
    if (leg > 0.65 && portrait && portrait.loading === "lazy")
      portrait.loading = "eager";
    if (arrival > 0) {
      fly.getPoint(arrival, camera.position);
      aim.getPoint(arrival, focus);
    } else if (leg > 0) {
      destination.getPoint(leg, focus);
      orbit.getPoint(leg, camera.position);
    } else {
      gaze.getPoint(t, focus);
      path.getPoint(t, camera.position);
    }
    const entering =
      T.MathUtils.smoothstep(arrival, 0.25, 0.5) -
      T.MathUtils.smoothstep(arrival, 0.74, 0.98);
    const crossing =
      T.MathUtils.smoothstep(leg, 0.32, 0.5) -
      T.MathUtils.smoothstep(leg, 0.7, 0.93);
    dome(leg, labels[2].matches(":hover,:focus-visible"));
    const turn =
      T.MathUtils.smoothstep(t, 0.55, 0.72) -
      T.MathUtils.smoothstep(t, 0.82, 0.97);
    const shift = narrow
      ? 0
      : 0.19 +
        0.038 * T.MathUtils.smoothstep(leg, 0.72, 1) -
        0.15 * (turn + crossing + entering) -
        0.08 * T.MathUtils.smoothstep(arrival, 0.75, 1) -
        0.025 * (1 - T.MathUtils.smoothstep(t, 0, 0.2));
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    camera.fov =
      (narrow ? 49 : 39) + 7 * T.MathUtils.smoothstep(arrival, 0.68, 1);
    camera.position
      .sub(focus)
      .multiplyScalar(Math.max(1, (narrow ? 1 : 1.55) / camera.aspect))
      .add(focus);
    camera.setViewOffset(w, h, -shift * w, -0.055 * h, w, h);
    camera.lookAt(focus);
    // Keep the far-shore lights on the waterline as the camera descends.
    if (scene.background instanceof T.Texture) {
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
      scene.background.offset.y = (1 - anchor.y) * 0.5 - 0.48;
    }
    const clear =
      T.MathUtils.smoothstep(t, 0.61, 0.705) -
      T.MathUtils.smoothstep(t, 0.85, 0.96);
    stage?.style.setProperty(
      "--shade",
      String(1 - (clear + crossing + entering) * 0.88),
    );
    stops[1].toggleAttribute("data-away", t >= 0.705);
    stops[1].style.setProperty(
      "--copy",
      String(1 - T.MathUtils.smoothstep(t, 0.61, 0.705)),
    );
    stops[2].toggleAttribute("data-away", leg >= 0.49);
    stops[2].style.setProperty(
      "--copy",
      String(1 - T.MathUtils.smoothstep(leg, 0.31, 0.49)),
    );
    stage?.style.setProperty(
      "--studio",
      String(T.MathUtils.smoothstep(arrival, 0.78, 0.96)),
    );
    stops[3].toggleAttribute("data-away", arrival >= 0.46);
    stops[3].style.setProperty(
      "--copy",
      String(1 - T.MathUtils.smoothstep(arrival, 0.26, 0.46)),
    );
    renderer.render(scene, camera);
    for (const [i, label] of labels.entries()) {
      if (i === 0) anchor.set(0.5, 13.63, -0.6);
      else if (i === 1) anchor.set(5, 4, 36);
      else anchor.copy(headland).setY(7.66);
      anchor.project(camera);
      const x = ((anchor.x + 1) * w) / 2,
        y = ((1 - anchor.y) * h) / 2;
      label.hidden =
        arrival > 0.23 ||
        (t > 0.15 && !(i === 2 && leg > 0.9)) ||
        x < 45 ||
        x > w - (narrow ? 68 : 86) ||
        y < (narrow ? 55 : 132);
      const below = i === 2 && narrow && leg === 0;
      label.toggleAttribute("data-below", below);
      label.style.left = `${x}px`;
      label.style.top = `${below ? h - 54 : y}px`;
    }
    marker.style.opacity = String(
      1 -
        T.MathUtils.smoothstep(t, 0.06, 0.16) +
        T.MathUtils.smoothstep(leg, 0.9, 0.98),
    );
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5, Math.sqrt(1500000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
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
    stage?.style.removeProperty("--studio");
    stage?.style.removeProperty("--shade");
    for (const stop of stops) {
      stop.removeAttribute("data-away");
      stop.style.removeProperty("--copy");
    }
    abort.abort();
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
