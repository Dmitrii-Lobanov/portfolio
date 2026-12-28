import * as T from "three";
import { facade, farShore } from "./architecture";
import { twilight } from "./atmosphere";
import { curtainWall } from "./glass";
import { harborLife } from "./harbor-life";
import { observatory } from "./observatory";
import { shoreline } from "./shoreline";

// Keep the skyline stable across reloads, viewport sizes and camera poses.
export function district(
  scene: T.Scene,
  entrance?: (wall: T.ShaderMaterial) => void,
) {
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const backdrop = twilight(random);
  // Keep the approved window pattern independent of the sky generator.
  seed = 3194922957;
  scene.add(backdrop.skyMesh);
  scene.fog = new T.FogExp2(0x516b91, 0.0108);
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
  const blocks = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 4600);
  const lamps = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 1500);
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
  const textures: T.Texture[] = [backdrop.map, backdrop.grain, farShore(scene)];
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
      backdrop.uniforms.elapsed,
    );
    textures.push(map);
    const landmark = x === 0.5;
    if (landmark && y === 0.4) entrance?.(wall);
    const corner = landmark ? 0.14 : h > 5 ? 0.105 : 0.045;
    const taper = landmark && h > 1 ? 0.91 : 1;
    const mesh = new T.Mesh(facade(corner, taper), wall);
    mesh.scale.set(w, h, w);
    mesh.position.set(x, y + h / 2, z);
    scene.add(mesh);
    const top = w * taper;
    // Inset roof plant and a thin overhanging cornice.
    part(x, y + h, z, top * (1 - corner), 0.065, top * (1 - corner), 0x637b91);
    if (!bright) {
      for (let j = -1; j <= 1; j++) {
        const height = 0.1 + random() * 0.18;
        if (!landmark) {
          part(
            x + top * j * 0.21,
            y + h + height / 2,
            z,
            top * 0.175,
            height,
            top * 0.36,
            0x24374a,
          );
          part(
            x + top * j * 0.21,
            y + h + height,
            z,
            top * 0.15,
            0.022,
            top * 0.33,
            0x688194,
          );
        }
      }
    }
    for (const sign of [-1, 1]) {
      if (!landmark) {
        for (const n of [-1, -0.5, 0, 0.5, 1]) {
          const axis = n * (0.5 - corner) * w;
          part(
            x + axis,
            y + h / 2,
            z + sign * w * 0.501,
            0.018,
            h,
            0.025,
            0x7497ae,
          );
          part(
            x + sign * w * 0.501,
            y + h / 2,
            z + axis,
            0.025,
            h,
            0.018,
            0x7497ae,
          );
        }
      }
      const trim = landmark ? 0xffc476 : h > 7 ? 0x9fe5ff : 0xf9ac64;
      if (bright || h > 5 || landmark) {
        part(
          x,
          y + h - 0.07,
          z + sign * top * 0.504,
          top * (1 - 2 * corner),
          0.036,
          0.025,
          trim,
          true,
        );
        part(
          x + sign * top * 0.504,
          y + h - 0.07,
          z,
          0.025,
          0.036,
          top * (1 - 2 * corner),
          trim,
          true,
        );
      }
      // Paired illuminated mechanical floors break up the tallest elevations.
      if (h > 4) {
        for (const fraction of landmark ? [0.34, 0.69] : [0.62]) {
          const radius = w * (1 - (1 - taper) * fraction) * 0.5;
          const span = radius * (2 - 4 * corner);
          part(
            x,
            y + h * fraction,
            z + sign * radius,
            span,
            0.115,
            0.045,
            0x354f66,
          );
          part(
            x + sign * radius,
            y + h * fraction,
            z,
            0.045,
            0.115,
            span,
            0x354f66,
          );
          if (landmark)
            part(
              x,
              y + h * fraction + 0.06,
              z + sign * radius,
              span,
              0.025,
              0.048,
              0xffd095,
              true,
            );
        }
      }
    }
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
  // Staggered terraces and a suspended gallery between the riverfront offices.
  for (let i = 0; i < 3; i++) {
    const width = 1.5 - i * 0.22;
    part(-3.95 + i * 0.09, 5.24 + i * 0.3, 0.4, width, 0.28, width, 0x324f65);
    part(
      -3.95 + i * 0.09,
      5.39 + i * 0.3,
      0.4,
      width + 0.06,
      0.035,
      width + 0.06,
      0x87a9bc,
    );
  }
  part(-1.07, 4.92, 1.3, 1.45, 0.32, 0.49, 0x274159);
  part(-1.07, 4.88, 1.55, 1.46, 0.11, 0.025, 0xffbe71, true);
  for (let j = 0; j < 9; j++)
    part(-1.74 + j * 0.17, 4.92, 1.58, 0.027, 0.33, 0.045, 0x8cacc6);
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
    falloff.addColorStop(0.07, "#ffcb86b0");
    falloff.addColorStop(0.19, "#ffa35556");
    falloff.addColorStop(0.42, "#ff84331c");
    falloff.addColorStop(0.72, "#ff721108");
    falloff.addColorStop(1, "#ff681000");
    glow.fillStyle = falloff;
    glow.fillRect(0, 0, 64, 64);
  }
  const bankWalk = shoreline(scene, random, glints);
  for (const x of [-0.85, -0.35, 0.15, 0.65, 1.15]) glints.push(x, 1.15, 4.4);
  const routeGlow = new T.MeshBasicMaterial({
    color: 0xff650e,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
  });
  const roads: T.CatmullRomCurve3[] = [];
  const firstBridgeLight = glints.length / 3;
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
  const observatoryBridge = bridge([
    [-1, 0.54, 32],
    [-4, 1.1, 31],
    [-9, 1.65, 32],
    [-14, 1.75, 38],
    [-19, 1.82, 42],
    [-24, 1.85, 41],
    [-25, 1.85, 39],
  ]);
  // Continue the route from the west gallery to the studio landing.
  const studioBridge = bridge([
    [-29, 1.86, 35],
    [-34, 1.92, 35],
    [-39, 1.8, 31],
    [-40, 1.65, 24],
    [-44, 1.43, 18],
    [-46, 1.16, 13],
    [-46, 0.78, 6],
  ]);
  const endBridgeLight = glints.length / 3;
  part(-46, 0.34, 4, 13, 0.83, 14, 0x324456, false, -1.17);
  part(-46, 0.62, 4, 13.07, 0.06, 14.07, 0xffb257, true, -1.17);
  // Raised dock, timber fingers and mooring bollards below the studio.
  for (let i = 0; i < 5; i++) {
    part(-52.5 + i * 0.25, 0.19 + 0.113 * i, 4, 0.28, 0.11, 4.7, 0x8795a5);
  }
  for (const z of [1.8, 4, 6.2]) {
    part(-54, 0.17, z, 3.55, 0.14, 0.56, 0xa27b59);
    for (const x of [-55.64, -53.1]) {
      part(x, 0.22, z, 0.105, 0.46, 0.105, 0x405366);
      part(x, 0.48, z, 0.115, 0.065, 0.115, 0xffd18a, true);
    }
  }
  function bridge(points: number[][]) {
    const road = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
    roads.push(road);
    const segments = Math.ceil(road.getLength() / 0.205);
    for (let i = 0; i < segments; i++) {
      const p = road.getPointAt(i / segments),
        t = road.getTangentAt(i / segments),
        angle = Math.atan2(t.x, t.z);

      part(p.x, p.y, p.z, 1.4, 0.17, 0.24, 0x384051, false, angle);
      if (i % 14 === 0) {
        part(p.x, p.y / 2, p.z, 0.34, p.y, 0.39, 0x44576b, false, angle);
        part(p.x, p.y - 0.19, p.z, 1.14, 0.18, 0.43, 0x657889, false, angle);
        part(p.x, 0.085, p.z, 0.61, 0.16, 0.66, 0x293d53, false, angle);
        part(p.x, 0.18, p.z, 0.54, 0.035, 0.61, 0xffa455, true, angle);
      }
      if (i % 3 === 0)
        part(p.x, p.y + 0.09, p.z, 0.034, 0.014, 0.29, 0xffe6ad, true, angle);
      for (const side of [-1, 1]) {
        const x = p.x + side * t.z * 0.746,
          z = p.z - side * t.x * 0.746;
        if (i % 3 === 0)
          part(x, p.y + 0.11, z, 0.044, 0.28, 0.044, 0x7595ae, false, angle);
        if (i % 10 === 0) {
          part(x, p.y + 0.33, z, 0.04, 0.55, 0.04, 0x7492ac, false, angle);
          glints.push(x, p.y + 0.64, z);
          part(x, p.y + 0.626, z, 0.072, 0.088, 0.072, 0xffdfa1, true, angle);
        }
      }
    }
    for (const side of [-1, 1]) {
      const rail = new T.CatmullRomCurve3(
        road.getSpacedPoints(90).map((p, i) => {
          const tangent = road.getTangentAt(i / 90);
          return p.add(
            new T.Vector3(
              side * 0.746 * tangent.z,
              0.245,
              -side * 0.746 * tangent.x,
            ),
          );
        }),
      );
      scene.add(new T.Mesh(new T.TubeGeometry(rail, 120, 0.024, 5), roof));
    }
    for (const offset of [-0.65, -0.29, 0.29, 0.65]) {
      const path = new T.CatmullRomCurve3(
        road.getSpacedPoints(100).map((p, i) => {
          const t = road.getTangentAt(i / 100);
          return p.add(new T.Vector3(t.z * offset, 0.13, -t.x * offset));
        }),
      );
      // A translucent sheath keeps the bridge light continuous even at grazing angles.
      scene.add(new T.Mesh(new T.TubeGeometry(path, 140, 0.115, 6), routeGlow));
      scene.add(
        new T.Mesh(
          new T.TubeGeometry(path, 140, 0.034, 6),
          new T.MeshBasicMaterial({
            fog: false,
            color: Math.abs(offset) > 0.5 ? 0xff5210 : 0xffcb70,
          }),
        ),
      );
    }
    return road;
  }
  // A second quay shares the same world coordinates as the bridge.
  const island = new T.Group();
  island.position.set(5, 0, 36);
  island.rotation.y = Math.PI;
  scene.add(island);
  const localLights: number[] = [];
  const campusWalk = shoreline(island, random, localLights, true);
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
      const { map, material } = curtainWall(
        3,
        34,
        level === 0,
        random,
        backdrop.uniforms.elapsed,
      );
      textures.push(map);
      const wing = new T.Mesh(facade(0.085), material);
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
    // Planted roof parapet, with a second skin on the outward-facing wall.
    for (let i = -8; i <= 8; i++) {
      part(x + side * 2.83, 2.25, 36 + i * 0.31, 0.11, 3.54, 0.043, 0x96aab4);
      part(
        x + i * 0.225,
        4.2,
        33.16,
        0.22,
        0.21 + 0.08 * Math.sin(i * 3),
        0.42,
        0x345348,
      );
    }
    for (let i = -3; i <= 3; i++)
      part(x, 4.235, 36 + i * 0.7, 3.24, 0.035, 0.04, 0x7193a3);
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
  // Canopy blades span the entrance and cast a warm line over the driveway.
  for (let i = -7; i <= 7; i++) {
    part(5 + i * 0.2, 1.46, 33.12, 0.11, 0.075, 1.48, 0xb5c4c6);
  }
  part(5, 1.4, 32.4, 3, 0.04, 0.055, 0xffcf84, true);
  // Linear gardens and low step lights along both pedestrian approaches.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = 5 + side * (1.38 + i * 0.52);
      const z = 30.25 + 0.075 * i;
      part(x, 0.46, z, 0.51, 0.09, 2.52, 0x687785);
      part(x, 0.53, z, 0.48, 0.055, 2.48, 0xb1987e);
      if (i % 2 === 0)
        part(x, 0.56, z - 1.22, 0.42, 0.028, 0.05, 0xffba70, true);
    }
    for (const [x, z, width] of [
      [5 + side * 2.88, 31.28, 3.4],
      [5 + side * 2.2, 29.24, 2.1],
      [side * 2.91, 6.23, 2.35],
    ]) {
      part(x, 0.59, z, width, 0.29, 0.49, 0x455665);
      part(x, 0.718, z, width + 0.025, 0.035, 0.525, 0xffc583, true);
      for (let i = 0; i < 14; i++) {
        const h = 0.14 + 0.095 * Math.sin(i * 3.83);
        part(
          x + (width * (i - 6.5)) / 14,
          0.73 + h * 0.5,
          z,
          width / 14,
          h,
          0.43,
          i % 2 ? 0x395948 : 0x507057,
        );
      }
    }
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
      size: 3.65,
      transparent: true,
      opacity: 0.62,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(points);
  const traffic = harborLife(scene, roads);
  const colors = new T.BufferAttribute(
    new Float32Array(glints.length).fill(1),
    3,
  );
  lights.setAttribute("color", colors);
  points.material.vertexColors = true;
  return {
    dome,
    observatoryBridge,
    studioBridge,
    backdrop,
    routeGlow,
    animate(seconds: number) {
      bankWalk(seconds);
      campusWalk(seconds);
      backdrop.uniforms.elapsed.value = seconds;
      lobby.intensity = 14 + 1.6 * Math.sin(seconds * 0.63);
      quay.intensity = 9 + 1.2 * Math.sin(seconds * 0.47);
      for (let i = 0; i < colors.count; i++) {
        const level =
          i === 0
            ? 0.48 + 1.5 * (0.5 + 0.5 * Math.cos(seconds * 2)) ** 4
            : 0.94 + 0.14 * Math.sin(seconds * 0.85 + i * 2.4);
        const glow =
          i >= firstBridgeLight && i < endBridgeLight ? level * 0.38 : level;
        colors.setXYZ(i, glow, glow, glow);
      }
      colors.needsUpdate = true;
      return traffic(seconds);
    },
    dispose() {
      lights.dispose();
      points.material.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
