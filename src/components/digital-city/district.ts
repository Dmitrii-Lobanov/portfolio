import * as T from "three";

// Keep the skyline stable across reloads, viewport sizes and camera poses.
export function district(scene: T.Scene) {
  let seed = 73;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sky = document.createElement("canvas");
  sky.width = 2048;
  sky.height = 1024;
  const ctx = sky.getContext("2d");
  if (!ctx) throw new Error("Missing texture context");
  const gradient = ctx.createLinearGradient(0, 0, 0, 550);
  for (const [p, c] of [
    [0, "#03172f"],
    [0.45, "#203b60"],
    [0.64, "#97637a"],
    [0.69, "#f69a7f"],
    [1, "#122a47"],
  ] as const)
    gradient.addColorStop(p, c);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ["#344369", "#263b5b", "#1a304f", "#112744"][i];
    for (let x = 0; x < 2048; x++) {
      const y =
        370 +
        i * 26 +
        Math.sin(x * 0.008 + i) * 22 +
        Math.sin(x * 0.027 + i * 4) * 6 +
        random() * 5;
      ctx.fillRect(x, y, 1, 550);
    }
  }
  for (let i = 0; i < 2100; i++) {
    ctx.fillStyle = random() > 0.4 ? "#ffbb77" : "#7392aa";
    ctx.globalAlpha = random() * 0.68;
    ctx.fillRect(random() * 2048, 384 + random() * 12, random() * 4, 1.4);
  }
  const backdrop = new T.CanvasTexture(sky);
  backdrop.colorSpace = T.SRGBColorSpace;
  scene.background = backdrop;
  scene.fog = new T.FogExp2(0x46618a, 0.0105);
  scene.add(new T.HemisphereLight(0xffe6d3, 0x354366, 1.4));
  const sun = new T.DirectionalLight(0xffb477, 2.1);
  sun.position.set(6, 5, -4);
  scene.add(sun);

  const box = new T.BoxGeometry();
  const block = new T.Object3D();
  const blocks = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 600);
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
  function facade(rows: number, cols: number, bright = false) {
    const sheet = document.createElement("canvas");
    sheet.width = cols * 14;
    sheet.height = rows * 18;
    const g = sheet.getContext("2d");
    if (!g) throw new Error("Missing texture context");
    g.fillStyle = "#091728";
    g.fillRect(0, 0, sheet.width, sheet.height);
    for (let j = 0; j < rows; j++) {
      const lit = random() * 0.56 + (bright ? 0.42 : 0.02);
      for (let i = 0; i < cols; i++) {
        const x = i * 14,
          y = j * 18;
        const on = random() < lit;
        g.fillStyle = on
          ? ["#f59b48", "#ffce87", "#fff1bf", "#be6d32"][
              Math.floor(random() * 4)
            ]
          : j < rows * 0.32
            ? "#355371"
            : "#142b46";
        g.fillRect(x + 1, y + 2, 11, 12);
        g.fillStyle = on ? "#fff0b2" : "#46607a";
        g.fillRect(x + 1, y + 2, 11, 2);
        g.fillStyle = "#0a182998";
        g.fillRect(x + 2, y + 10, random() * 9, 4);
        g.fillStyle = i % 4 === 0 ? "#8593a0" : "#314359";
        g.fillRect(x, y, 1, 18);
      }
    }
    const map = new T.CanvasTexture(sheet);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    textures.push(map);
    return new T.MeshLambertMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.52,
    });
  }
  const roof = new T.MeshLambertMaterial({ color: 0x263344 });
  function tower(
    x: number,
    z: number,
    y: number,
    w: number,
    h: number,
    bright = false,
  ) {
    const wall = facade(Math.ceil(h * 4), Math.ceil(w * 7), bright);
    const mesh = new T.Mesh(box, [wall, wall, roof, roof, wall, wall]);
    mesh.scale.set(w, h, w);
    mesh.position.set(x, y + h / 2, z);
    scene.add(mesh);
    part(x, y + h, z, w + 0.06, 0.09, w + 0.06, 0x495767);
    part(x, y + h + 0.09, z, w * 0.64, 0.18, w * 0.66, 0x172636);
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
  const island = new T.Mesh(
    new T.CylinderGeometry(9, 9.25, 0.65, 96),
    new T.MeshLambertMaterial({ color: 0x25394b }),
  );
  island.position.y = 0.075;
  scene.add(island);
  for (const [x, z, w, h] of [
    [-5, -3, 1.8, 5.9],
    [-3.1, -4, 1.5, 7.3],
    [3, -3, 1.9, 6.6],
    [5.3, -1, 1.6, 8.2],
    [6.9, 1, 1.3, 4],
    [-6.3, 1, 1.4, 3.8],
    [-4, 0.4, 1.8, 4.7],
    [-2.2, 1.7, 1.3, 6],
    [3.3, 1, 1.65, 5.25],
    [5, 3, 1.4, 3.5],
    [-4.8, 4, 1.35, 2.8],
    [0.2, 3.1, 2.5, 1.6],
    [2.5, 4.5, 1.6, 1.4],
    [-2.3, 4.7, 2, 1.2],
  ])
    tower(x, z, 0.4, w, h, h < 2);
  tower(0.5, -0.6, 0.4, 2.65, 7.8);
  tower(0.5, -0.6, 8.2, 2.16, 2.25);
  tower(0.5, -0.6, 10.45, 1.52, 1.1, true);
  tower(0.5, -0.6, 11.55, 0.92, 0.6, true);
  part(0.5, 12.85, -0.6, 0.055, 1.5, 0.055, 0xffbd71, true);
  part(0.5, 13.63, -0.6, 0.095, 0.095, 0.095, 0xff6330, true);

  const trees = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshLambertMaterial(),
    135,
  );
  scene.add(trees);
  trees.count = 0;
  // Add small halos around emissive surfaces without a full-frame bloom pass.
  const glints: number[] = [0.5, 13.63, -0.6];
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
  for (let i = 0; i < 135; i++) {
    const a = (i / 135) * Math.PI * 2,
      x = Math.sin(a),
      z = Math.cos(a),
      r = 7.6 + random() * 0.78;
    if (z > 0 && x > -0.23 && x < 0.2) continue;
    const size = 0.14 + random() * 0.19;
    block.position.set(x * r, 0.54 + size, z * r);
    block.scale.set(size, size * 1.35, size);
    block.updateMatrix();
    trees.setMatrixAt(trees.count, block.matrix);
    trees.setColorAt(
      trees.count++,
      new T.Color().setHSL(0.32, 0.33, 0.09 + random() * 0.1),
    );
    part(x * 9.06, 0.33, z * 9.06, 0.41, 0.035, 0.08, 0xffac56, true, a);
    if (i % 3 === 0) {
      glints.push(x * 8.7, 0.96, z * 8.7);
      part(x * 8.7, 0.67, z * 8.7, 0.025, 0.55, 0.025, 0x263242);
      part(x * 8.7, 0.96, z * 8.7, 0.08, 0.105, 0.08, 0xffd68c, true);
    }
  }
  const road = new T.CatmullRomCurve3(
    [
      [0, 0.5, 4],
      [-0.7, 0.68, 7],
      [0.3, 0.96, 9],
      [4, 1.22, 11],
      [7, 1.35, 14],
      [7.5, 1.38, 20],
      [5, 1.4, 27],
    ].map((v) => new T.Vector3(...v)),
  );
  for (let i = 0; i < 150; i++) {
    const p = road.getPointAt(i / 150),
      t = road.getTangentAt(i / 150),
      angle = Math.atan2(t.x, t.z);
    glints.push(p.x, p.y + 0.13, p.z);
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
    scene.add(
      new T.Mesh(
        new T.TubeGeometry(path, 140, 0.043, 6),
        new T.MeshBasicMaterial({
          color: Math.abs(offset) > 0.5 ? 0xff6814 : 0xffcd6a,
        }),
      ),
    );
  }
  const sprite = new T.CanvasTexture(halo);
  textures.push(sprite);
  const lights = new T.BufferGeometry();
  lights.setAttribute("position", new T.Float32BufferAttribute(glints, 3));
  const points = new T.Points(
    lights,
    new T.PointsMaterial({
      map: sprite,
      size: 2.5,
      transparent: true,
      opacity: 0.45,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(points);
  return () => {
    lights.dispose();
    points.material.dispose();
    for (const t of textures) t.dispose();
  };
}
