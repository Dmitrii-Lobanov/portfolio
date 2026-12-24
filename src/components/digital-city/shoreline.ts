import * as T from "three";

function radius(a: number) {
  return (
    8.95 +
    0.56 * Math.sin(3 * a + 0.4) +
    0.34 * Math.cos(5 * a) +
    0.17 * Math.sin(8 * a)
  );
}
function coast(a: number, inset: number, height: number) {
  const r = radius(a) - inset;
  return new T.Vector3(Math.sin(a) * r, height, Math.cos(a) * r);
}

export function shoreline(
  scene: T.Object3D,
  random: () => number,
  glints: number[],
  westExit = false,
) {
  const segments = 144;
  const step = (Math.PI * 2) / segments;
  // All three courses share one profile, including the promenade lip.
  for (const [top, bottom, y, h, color] of [
    [0.06, -0.12, 0.08, 0.51, 0x263346],
    [-0.04, -0.04, 0.345, 0.06, 0x9b8a78],
    [0, 0, 0.388, 0.04, 0x716456],
  ]) {
    const geo = new T.CylinderGeometry(1, 1, h, segments);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      const r = radius(Math.atan2(x, z)) - (pos.getY(i) > 0 ? top : bottom);
      pos.setXYZ(i, x * r, pos.getY(i), z * r);
    }
    geo.computeVertexNormals();
    const course = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, roughness: 0.72 }),
    );
    course.position.y = y;
    scene.add(course);
  }
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial(),
    segments * 12,
  );
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    segments * 10,
  );
  const bulbs = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    segments,
  );
  for (const batch of [blocks, leaves, bulbs]) {
    batch.count = 0;
    scene.add(batch);
  }
  const part = new T.Object3D();
  function place(
    batch: T.InstancedMesh,
    p: T.Vector3,
    angle: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    part.position.copy(p);
    part.rotation.y = angle;
    part.scale.set(w, h, d);
    part.updateMatrix();
    batch.setMatrixAt(batch.count, part.matrix);
    batch.setColorAt(batch.count++, new T.Color(color));
  }
  for (let i = 0; i < segments; i++) {
    const a = i * step;
    const curb = coast(a, 0, 0.43);
    const tangent = coast(a + step / 2, 0, 0).sub(coast(a - step / 2, 0, 0));
    const yaw = Math.atan2(-tangent.z, tangent.x);
    place(blocks, curb, yaw, tangent.length(), 0.05, 0.1, 0xbca78f);
    if (i % 4 === 0)
      place(blocks, coast(a, -0.08, 0.14), yaw, 0.075, 0.36, 0.15, 0x354557);
    if (i < 5 || i > segments - 6 || (westExit && Math.abs(i - 22) <= 4)) {
      // Continue the paving beneath the elevated approach without blocking the road.
      place(
        blocks,
        coast(a, 0.74, 0.415),
        yaw,
        tangent.length() * 0.93,
        0.02,
        1.35,
        0x66544b,
      );
      continue;
    }
    // Pavers catch more amber light near the lanterns.
    for (let j = 0; j < 3; j++) {
      const nearLamp = i % 3 === 0;
      place(
        blocks,
        coast(a, 0.18 + j * 0.23, 0.414),
        yaw,
        tangent.length() * 0.93,
        0.015,
        0.22,
        nearLamp ? 0xffb565 : 0x95816e,
      );
    }
    if (i % 3 === 0) {
      const light = coast(a, 0.18, 0.87);
      glints.push(light.x, light.y, light.z);
      place(blocks, coast(a, 0.18, 0.63), yaw, 0.029, 0.45, 0.029, 0x283345);
      place(bulbs, light, yaw, 0.082, 0.135, 0.082, 0xffcb81);
      place(bulbs, coast(a, -0.055, 0.3), yaw, 0.23, 0.05, 0.05, 0xff9949);
    }
    const r = 0.93 + random() * 0.43;
    if (i % 9 === 0) {
      place(blocks, coast(a, 0.88, 0.53), yaw, 0.62, 0.22, 0.21, 0x895032);
      continue;
    }
    const size = 0.13 + random() ** 2 * 0.38;
    place(
      blocks,
      coast(a, r, 0.42 + size * 0.6),
      yaw,
      0.07,
      size * 1.2,
      0.07,
      0x261d1e,
    );
    for (let j = 0; j < 9; j++) {
      const canopy = coast(a, r, 0.48 + size * 1.45);
      canopy.x += (random() - 0.5) * size * 1.4;
      canopy.z += (random() - 0.5) * size * 1.4;
      canopy.y += (random() - 0.5) * size * 1.5;
      const leaf = size * (0.35 + 0.4 * random());
      place(
        leaves,
        canopy,
        random() * 6,
        leaf,
        leaf * 1.3,
        leaf,
        [0x182e29, 0x394525, 0x152a27, 0x51602d][j % 4],
      );
    }
  }
}
