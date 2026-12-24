import * as T from "three";
import { curtainWall } from "./glass";

export function studio(
  scene: T.Scene,
  portrait: HTMLImageElement,
  schedule: () => void,
  signal: AbortSignal,
) {
  const room = new T.Group();
  scene.add(room);
  room.position.set(-46, 9, 3);
  room.rotation.y = -1.17;
  room.updateMatrixWorld();
  const box = new T.BoxGeometry();
  const structure = new T.InstancedMesh(
    box,
    new T.MeshStandardMaterial({ roughness: 0.65 }),
    300,
  );
  const lights = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 130);
  structure.count = lights.count = 0;
  room.add(structure, lights);
  const pose = new T.Object3D();
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    lit = false,
    angle = 0,
  ) {
    const batch = lit ? lights : structure;
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.z = angle;
    pose.updateMatrix();
    batch.setMatrixAt(batch.count, pose.matrix);
    batch.setColorAt(batch.count++, new T.Color(color));
  }
  const metal = 0x203145,
    oak = 0xab6742,
    gold = 0xffbd66;
  let seed = 421;
  const wall = curtainWall(34, 42, false, () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  });
  const tower = new T.Mesh(box, wall.material);
  tower.position.set(0, -4.55, 1);
  tower.scale.set(10, 9, 8);
  room.add(tower);
  part(0, -0.12, 1, 11, 0.24, 9, metal);
  part(0, -0.25, 1, 10.9, 0.04, 8.9, gold, true);
  part(0, 4.2, 1, 10.6, 0.24, 8.7, metal);
  for (const z of [-3, 1, 5]) part(0, 4.06, z, 10.4, 0.035, 0.065, gold, true);
  for (let i = 0; i < 24; i++)
    part(i * 0.43 - 5, 4.04, 1, 0.065, 0.09, 8.5, metal);
  for (const x of [-4.6, 4.6]) {
    part(x, 1.14, 1, 0.48, 2.24, 6.8, metal);
    part(x, 2.3, 1, 0.52, 0.045, 6.8, gold, true);
    for (let i = 0; i < 16; i++) {
      part(x * 0.93, 1.55, i * 0.4 - 2, 0.06, 1.46, 0.06, oak);
    }
  }
  for (let i = 0; i < 32; i++)
    part(i * 0.33 - 5.1, 0.01, 1, 0.32, 0.025, 8.8, oak);
  for (const x of [-5, -2.8, 0.9, 4.9]) {
    part(x, 2, -3, 0.095, 4, 0.13, metal);
    if (Math.abs(x) > 4) part(x, 2, 5, 0.2, 4, 0.2, metal);
  }
  for (const y of [0.12, 0.87, 3.65]) part(0, y, -3, 10, 0.06, 0.12, metal);
  // Desk, keyboard, task lamp and books on the open terrace.
  part(0, 0.82, 0, 5.6, 0.12, 1.46, oak);
  part(0, 0.753, 0.715, 5.5, 0.018, 0.02, gold, true);
  for (const x of [-2.5, 2.5]) part(x, 0.4, 0, 0.12, 0.8, 1.25, metal);
  part(0, 0.9, 0.42, 1.05, 0.05, 0.38, metal);
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 5; j++)
      part(
        i * 0.071 - 0.46,
        0.935,
        0.28 + j * 0.065,
        0.06,
        0.023,
        0.052,
        0xb0bec7,
      );
  for (let i = 0; i < 4; i++)
    part(
      1.59,
      0.94 + i * 0.105,
      0,
      0.7 - i * 0.045,
      0.1,
      0.58,
      [0x315563, 0xb26537, 0xeee0bf, metal][i],
    );
  part(2.23, 0.91, -0.25, 0.36, 0.065, 0.36, metal);
  part(2.39, 1.46, -0.25, 0.055, 1.1, 0.055, metal, false, -0.32);
  part(2.23, 2.18, -0.25, 0.8, 0.06, 0.055, metal, false, -0.56);
  part(1.84, 2.33, -0.25, 0.49, 0.18, 0.34, metal);
  part(1.84, 2.23, -0.25, 0.44, 0.03, 0.32, 0xffefb5, true);
  const lamp = new T.PointLight(0xffad59, 5, 4);
  lamp.position.set(1.82, 2.12, -0.17);
  room.add(lamp);
  // Second screen carries the illustrative offer.updated trace.
  const trace = document.createElement("canvas");
  trace.width = 640;
  trace.height = 480;
  const ctx = trace.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#091d30";
    ctx.fillRect(0, 0, 640, 480);
    ctx.font = "32px monospace";
    [
      "event    offer.updated",
      "state    consistent",
      "context  illustrative",
    ].forEach((line, i) => {
      ctx.fillStyle = i === 0 ? "#ffaa63" : "#bef3ff";
      ctx.fillText(line, 46, 96 + i * 70);
    });
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle = i < 20 ? "#70deff" : "#ff985e";
      ctx.fillRect(44 + i * 11, 415, 7, -24 - Math.sin(i * 0.26) ** 2 * 67);
    }
  }
  const traceMap = new T.CanvasTexture(trace);
  traceMap.colorSpace = T.SRGBColorSpace;
  function screen(
    x: number,
    y: number,
    width: number,
    height: number,
    material: T.Material,
  ) {
    part(x, y, -0.19, width + 0.075, height + 0.075, 0.08, metal);
    part(x, 1, -0.22, 0.13, 0.28, 0.13, metal);
    part(x, 0.91, -0.18, 0.58, 0.055, 0.35, metal);
    const display = new T.Mesh(new T.PlaneGeometry(width, height), material);
    display.position.set(x, y, -0.145);
    room.add(display);
  }
  screen(-1.88, 1.61, 1.38, 1.035, new T.MeshBasicMaterial({ map: traceMap }));
  const photo = new T.Texture();
  photo.colorSpace = T.SRGBColorSpace;
  const ready = { value: 0 };
  function show() {
    if (!portrait.naturalWidth) return;
    photo.image = portrait;
    photo.needsUpdate = true;
    ready.value = 1;
    schedule();
  }
  portrait.addEventListener("load", show, { signal });
  if (portrait.complete) show();
  screen(
    0,
    1.85,
    1.8,
    (1.8 * 944) / 1129,
    new T.ShaderMaterial({
      uniforms: { photo: { value: photo }, ready },
      vertexShader: `varying vec2 coord;
    void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D photo;uniform float ready;varying vec2 coord;
    void main(){
      vec4 face=texture2D(photo,coord);
      vec3 gray=vec3(dot(face.rgb,vec3(.2126,.7152,.0722)));
      vec3 sky=mix(vec3(.015,.05,.09),vec3(.105,.21,.33),coord.y);
      gl_FragColor=vec4(mix(sky,gray,face.a*ready),1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  return {
    point: (x: number, y: number, z: number) =>
      room.localToWorld(new T.Vector3(x, y, z)).toArray(),
    dispose() {
      photo.dispose();
      traceMap.dispose();
      wall.map.dispose();
    },
  };
}
