import * as T from "three";
import { twilight } from "./atmosphere";
import { curtainWall } from "./glass";
import { observatory } from "./observatory";
import { shoreline } from "./shoreline";

// Keep the skyline stable across reloads, viewport sizes and camera poses.
export function district(scene: T.Scene) {
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const backdrop = twilight(random);
  scene.background = backdrop;
  scene.fog = new T.FogExp2(0x46618a, 0.0105);
  scene.add(new T.HemisphereLight(0xb6d6ff, 0x253448, 1.35));
  const sun = new T.DirectionalLight(0xffbb87, 2.9);
  sun.position.set(-6, 5, -4);
  scene.add(sun);
  const lobby = new T.PointLight(0xff9a3e, 14, 7);
  lobby.position.set(0.4, 1.8, 5.1);
  const quay = new T.PointLight(0xffb673, 9, 6);
  quay.position.set(5, 1.2, 5.6);
  scene.add(lobby, quay);

  const box = new T.BoxGeometry();
  const block = new T.Object3D();
  const blocks = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 1400);
  const lamps = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 600);
  blocks.count = 0;
  lamps.count = 0;
  scene.add(blocks, lamps);
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    lit = false,
    rotation = 0,
  ) {
    const batch = lit ? lamps : blocks;
    block.position.set(x, y, z);
    block.scale.set(w, h, d);
    block.rotation.y = rotation;
    block.updateMatrix();
    batch.setMatrixAt(batch.count, block.matrix);
    batch.setColorAt(batch.count++, new T.Color(color));
  }
  const textures: T.Texture[] = [backdrop];
  const roof = new T.MeshLambertMaterial({ color: 0x263344 });
  function tower(
    x: number,
    z: number,
    y: number,
    w: number,
    h: number,
    bright = false,
  ) {
    const { map, material: wall } = curtainWall(
      Math.ceil(h * (bright ? 5 : 6.6)),
      Math.ceil(w * 9),
      bright,
      random,
    );
    textures.push(map);
    const mesh = new T.Mesh(box, [wall, wall, roof, roof, wall, wall]);
    mesh.scale.set(w, h, w);
    mesh.position.set(x, y + h / 2, z);
    scene.add(mesh);
    part(x, y + h, z, w + 0.06, 0.05, w + 0.06, 0x495767);
    if (!bright) {
      for (let j = 0; j < 3; j++)
        part(
          x + w * (j - 1) * 0.21,
          y + h + 0.09,
          z,
          w * 0.175,
          0.1 + random() * 0.18,
          w * 0.36,
          0x24374a,
        );
    }
    // Narrow metal fins continue past the glass at the setback corners.
    for (const sign of [-1, 1]) {
      for (const n of [-0.49, -0.25, 0, 0.25, 0.49]) {
        part(
          x + n * w,
          y + h / 2,
          z + sign * w * 0.505,
          0.018,
          h,
          0.026,
          0x6885a4,
        );
        part(
          x + sign * w * 0.505,
          y + h / 2,
          z + n * w,
          0.026,
          h,
          0.018,
          0x6885a4,
        );
      }
    }
    for (const side of [-1, 1])
      part(
        x + side * w * 0.49,
        y + h / 2,
        z + w * 0.5,
        0.035,
        h,
        0.035,
        0x8795a6,
      );
    if (bright || h > 5)
      part(x, y + h - 0.08, z, w + 0.04, 0.035, w + 0.04, 0xffbb69, true);
  }
  for (const [x, z, w, h] of [
    [-5, -3, 1.55, 6.7],
    [-3.1, -4, 1.25, 8.6],
    [3, -3, 1.35, 7.2],
    [5.3, -1, 1.6, 7.45],
    [6.9, 1, 1.3, 4],
    [-6.3, 1, 1.4, 3.8],
    [-4, 0.4, 1.8, 4.7],
    [-2.2, 1.7, 1.3, 6],
    [3.3, 1, 1.85, 4.65],
    [1.95, 2.45, 1, 3.65],
    [-1.4, -3, 1.05, 5.5],
    [-5.95, 2.65, 1, 2.35],
    [5, 3, 1.4, 3.5],
    [-4.8, 4, 1.35, 2.8],
    [0.2, 3.1, 2.5, 1.6],
    [2.5, 4.5, 1.6, 1.4],
    [-2.3, 4.7, 2, 1.2],
  ])
    tower(x, z, 0.4, w, h, h < 2);
  // Offset penthouses break up the roofline on either side of the spire.
  tower(5.1, -1, 7.85, 1.18, 0.82);
  tower(4.93, -1, 8.67, 0.82, 0.46);
  tower(-5, -3, 7.1, 1.2, 0.38, true);
  tower(0.5, -0.6, 0.4, 2.04, 7.6);
  tower(0.5, -0.6, 8, 1.78, 2.6);
  tower(0.5, -0.6, 10.6, 1.43, 0.76);
  tower(0.5, -0.6, 11.36, 0.64, 0.45, true);
  for (const [base, height, width] of [
    [11.81, 0.52, 0.28],
    [12.33, 0.62, 0.12],
    [12.95, 0.68, 0.045],
  ]) {
    part(0.5, base + height / 2, -0.6, width, height, width, 0xffd791, true);
    part(0.5, base, -0.6, width + 0.12, 0.055, width + 0.12, 0xff9c36, true);
  }
  part(0.5, 13.63, -0.6, 0.095, 0.095, 0.095, 0xff6330, true);

  // Add small halos around emissive surfaces without a full-frame bloom pass.
  const glints: number[] = [0.5, 13.63, -0.6, 0.5, 12.1, -0.6];
  const halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  const glow = halo.getContext("2d");
  if (glow) {
    const falloff = glow.createRadialGradient(32, 32, 0, 32, 32, 32);
    falloff.addColorStop(0, "#fff8cd");
    falloff.addColorStop(0.15, "#ff9b37aa");
    falloff.addColorStop(1, "#ff681000");
    glow.fillStyle = falloff;
    glow.fillRect(0, 0, 64, 64);
  }
  shoreline(scene, random, glints);
  for (const x of [-0.85, -0.35, 0.15, 0.65, 1.15]) glints.push(x, 1.15, 4.4);
  bridge([
    [0, 0.5, 4],
    [-0.7, 0.68, 7],
    [0.3, 0.96, 9],
    [4, 1.22, 11],
    [7, 1.35, 14],
    [7.5, 1.38, 20],
    [5, 1.05, 27],
    [5, 0.53, 33],
  ]);
  bridge([
    [-1, 0.54, 32],
    [-4, 1.1, 31],
    [-9, 1.65, 32],
    [-14, 1.75, 38],
    [-19, 1.82, 42],
    [-24, 1.85, 41],
    [-25, 1.85, 39],
  ]);
  function bridge(points: number[][]) {
    const road = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    for (let i = 0; i < 150; i++) {
      const p = road.getPointAt(i / 150),
        t = road.getTangentAt(i / 150),
        angle = Math.atan2(t.x, t.z);

      part(p.x, p.y, p.z, 1.4, 0.17, 0.24, 0x384051, false, angle);
      if (i % 14 === 0)
        part(p.x, p.y / 2, p.z, 0.47, p.y, 0.41, 0x495265, false, angle);
    }
    for (const offset of [-0.65, -0.29, 0.29, 0.65]) {
      const path = new T.CatmullRomCurve3(
        road.getSpacedPoints(100).map((p, i) => {
          const t = road.getTangentAt(i / 100);
          return p.add(new T.Vector3(t.z * offset, 0.13, -t.x * offset));
        }),
      );
      // A translucent sheath keeps the bridge light continuous even at grazing angles.
      scene.add(
        new T.Mesh(
          new T.TubeGeometry(path, 140, 0.115, 6),
          new T.MeshBasicMaterial({
            color: 0xff5b0d,
            transparent: true,
            opacity: 0.36,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        ),
      );
      scene.add(
        new T.Mesh(
          new T.TubeGeometry(path, 140, 0.034, 6),
          new T.MeshBasicMaterial({
            color: Math.abs(offset) > 0.5 ? 0xff5210 : 0xffcb70,
          }),
        ),
      );
    }
  }
  // A second quay shares the same world coordinates as the bridge.
  const island = new T.Group();
  island.position.set(5, 0, 36);
  island.rotation.y = Math.PI;
  scene.add(island);
  const localLights: number[] = [];
  shoreline(island, random, localLights, true);
  for (let i = 0; i < localLights.length; i += 3)
    glints.push(
      5 - localLights[i],
      localLights[i + 1],
      36 - localLights[i + 2],
    );
  for (const side of [-1, 1]) {
    const x = 5 + side * 3.65;
    for (let level = 0; level < 4; level++) {
      const y = 0.42 + level * 0.9;
      const width = 5.1 - level * 0.23;
      const { map, material } = curtainWall(3, 34, level === 0, random);
      textures.push(map);
      const wing = new T.Mesh(box, [
        material,
        material,
        roof,
        roof,
        material,
        material,
      ]);
      wing.position.set(x, y + 0.45, 36);
      wing.scale.set(width, 0.9, 6.4);
      scene.add(wing);
      part(x, y + 0.89, 36, width + 0.4, 0.14, 6.85, 0x829bb0);
      part(
        x,
        y + 0.79,
        36,
        width + 0.39,
        0.035,
        6.84,
        level === 3 ? 0x83deff : 0xffba70,
        true,
      );
      for (const edge of [-1, 1]) {
        part(
          x + edge * width * 0.47,
          y + 0.44,
          32.76,
          0.05,
          0.86,
          0.08,
          0xb9cfe0,
        );
      }
    }
    // Rooftop skylights and fine sunshades distinguish the two studios.
    for (let i = -2; i <= 2; i++) {
      part(x + i * 0.65, 4.14, 36, 0.55, 0.13, 4.8, 0x263e50);
      part(x + i * 0.65, 4.22, 36, 0.035, 0.025, 4.75, 0x91c1ce);
    }
    for (let i = -6; i <= 6; i++) {
      part(x + i * 0.32, 2.24, 32.53, 0.036, 3.54, 0.085, 0x94a9b5);
      part(
        x + side * 2.85,
        0.51,
        36 + i * 0.45,
        0.09,
        0.16,
        0.09,
        0xffcf81,
        true,
      );
    }
  }
  tower(5, 35, 0.42, 2.4, 3.05, true);
  part(5, 3.55, 35, 3.7, 0.16, 3.6, 0x90b4c6);
  part(5, 3.46, 33.18, 3.7, 0.045, 0.06, 0x95edff, true);
  for (const side of [-1, 1]) {
    part(5 + side * 0.93, 0.48, 31, 0.06, 0.06, 5.6, 0xffb352, true);
    for (let j = 0; j < 6; j++) glints.push(5 + side * 0.93, 0.58, 29 + j);
  }
  const dome = observatory(scene, glints, random, textures);
  const sprite = new T.CanvasTexture(halo);
  textures.push(sprite);
  const lights = new T.BufferGeometry();
  lights.setAttribute("position", new T.Float32BufferAttribute(glints, 3));
  const points = new T.Points(
    lights,
    new T.PointsMaterial({
      map: sprite,
      size: 2.1,
      transparent: true,
      opacity: 0.78,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(points);
  return {
    dome,
    dispose() {
      lights.dispose();
      points.material.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
