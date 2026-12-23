import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { district } from "./district";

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
 vec2 p=world.xz*vec2(1.7,19.);
 float wave=noise(p)*.65+noise(p*2.7)*.35-.5;
 float nearWater=1.-smoothstep(20.,75.,distance(cameraPosition,world));
 uv+=vec2(.036*wave,.24*wave)*nearWater;
 vec3 reflection=texture2D(tDiffuse,uv).rgb;
 vec3 base=mix(vec3(.016,.043,.088),vec3(.003,.019,.049),nearWater);
 gl_FragColor=vec4(base*(1.+wave*.7)+reflection*(.31+wave*.48),1.);
 #include <colorspace_fragment>
 }`,
    },
  });
}

export function mount(
  canvas: HTMLCanvasElement,
  control: HTMLInputElement,
  marker: HTMLAnchorElement,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const disposeTextures = district(scene);
  const harbor = water();
  harbor.rotation.x = -Math.PI / 2;
  scene.add(harbor);
  const camera = new T.PerspectiveCamera(36, 1, 0.2, 210);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    frame = 0,
    angle = control.valueAsNumber;
  const anchor = new T.Vector3();
  function render() {
    frame = 0;
    if (!visible || document.hidden) return;
    const target = control.valueAsNumber;
    const moving = !motion.matches && Math.abs(target - angle) > 0.05;
    angle = moving ? angle + (target - angle) * 0.2 : target;
    const radians = T.MathUtils.degToRad(angle + 10);
    const radius = 36 / Math.min(1, camera.aspect);
    camera.position.set(
      Math.sin(radians) * radius,
      8,
      Math.cos(radians) * radius,
    );
    camera.lookAt(0, 5.35, 0);
    renderer.render(scene, camera);
    anchor.set(0.5, 12.85, -0.6).project(camera);
    marker.style.left = `${50 * (1 + anchor.x)}%`;
    marker.style.top = `${50 * (1 - anchor.y)}%`;
    if (moving) schedule();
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
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  let start = 0,
    initial = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      start = e.clientX;
      initial = control.valueAsNumber;
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      control.valueAsNumber =
        initial + ((start - e.clientX) * 90) / canvas.clientWidth;
      schedule();
    },
    opts,
  );
  control.addEventListener("input", schedule, opts);
  motion.addEventListener("change", schedule, opts);
  document.addEventListener("visibilitychange", schedule, opts);
  size.observe(canvas);
  observer.observe(canvas);
  resize();
  return () => {
    abort.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    size.disconnect();
    disposeTextures();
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
