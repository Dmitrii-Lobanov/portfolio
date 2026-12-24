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
    segments * 15,
  );
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    segments * 10,
  );
  const bulbs = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    segments * 2,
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
    // Steel guardrail with timber cap and recessed amber markers.
    place(
      blocks,
      coast(a, 0.045, 0.628),
      yaw,
      tangent.length() * 1.025,
      0.023,
      0.032,
      0xab8058,
    );
    place(
      blocks,
      coast(a, 0.045, 0.536),
      yaw,
      tangent.length() * 1.025,
      0.012,
      0.017,
      0x405369,
    );
    if (i % 2 === 0)
      place(blocks, coast(a, 0.045, 0.536), yaw, 0.024, 0.2, 0.024, 0x25364a);
    if (i % 6 === 1)
      place(bulbs, coast(a, 0.022, 0.609), yaw, 0.105, 0.019, 0.016, 0xffcd86);
    const r = 1.24 + random() * 0.43;
    if (i % 9 === 0) {
      const seat = coast(a, 0.96, 0.515);
      place(blocks, seat, yaw, 0.48, 0.034, 0.145, 0xd18a52);
      place(blocks, coast(a, 1.027, 0.6), yaw, 0.48, 0.09, 0.028, 0xa65f38);
      for (const side of [-1, 1]) {
        const support = seat
          .clone()
          .addScaledVector(tangent.clone().normalize(), side * 0.18);
        support.y = 0.46;
        place(blocks, support, yaw, 0.034, 0.09, 0.13, 0x233349);
      }
      const bin = seat
        .clone()
        .addScaledVector(tangent.clone().normalize(), 0.34);
      place(blocks, bin, yaw, 0.106, 0.19, 0.106, 0x304254);
      bin.y = 0.622;
      place(blocks, bin, yaw, 0.116, 0.018, 0.116, 0x98aabb);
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
  // Each nine-piece crown bends as a unit. The trunk stays rooted.
  const rest = leaves.instanceMatrix.array.slice(0, leaves.count * 16);
  leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const walk = pedestrians(scene, westExit);
  return (time: number) => {
    walk(time);
    const matrices = leaves.instanceMatrix.array;
    for (let i = 0; i < rest.length; i += 9 * 16) {
      const phase = rest[i + 12] * 0.48 + rest[i + 14] * 0.32;
      const gust =
        0.068 * Math.sin(time * 1.25 + phase) +
        0.025 * Math.sin(time * 2.1 + phase * 1.7);
      for (let j = i; j < i + 9 * 16; j += 16) {
        const bend = gust * (rest[j + 13] - 0.42) * (westExit ? -1 : 1);
        matrices[j + 12] = rest[j + 12] + bend;
        matrices[j + 14] = rest[j + 14] + bend * 0.42;
      }
    }
    leaves.instanceMatrix.needsUpdate = true;
  };
}

// A narrow loop doubles back before each approach, with room for passing.
function pedestrianLoop(start: number, end: number) {
  const path: T.Vector3[] = [];
  const samples = Math.ceil((end - start) * 22);
  for (const sign of [1, -1]) {
    for (let i = 0; i <= samples; i++) {
      const a = T.MathUtils.lerp(
        start,
        end,
        sign === 1 ? i / samples : 1 - i / samples,
      );
      path.push(coast(a, 0.51 - sign * 0.135, 0.424));
    }
    const turn = sign === 1 ? end : start;
    path.push(coast(turn + sign * 0.016, 0.51, 0.424));
  }
  const loop = new T.CatmullRomCurve3(path, true);
  loop.arcLengthDivisions = path.length * 5;
  return loop;
}

function pedestrians(scene: T.Object3D, westExit: boolean) {
  const routes = westExit
    ? [
        { path: pedestrianLoop(0.26, 0.69), count: 4 },
        { path: pedestrianLoop(1.34, 6.01), count: 28 },
      ]
    : [{ path: pedestrianLoop(0.26, 6.01), count: 36 }];
  const people = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial({ emissive: 0x15141a }),
    36 * 12,
  );
  people.instanceMatrix.setUsage(T.DynamicDrawUsage);
  people.frustumCulled = false;
  scene.add(people);
  const body = new T.Object3D(),
    limb = new T.Object3D(),
    world = new T.Matrix4(),
    forward = new T.Vector3();
  const coats = [
    0xe9aa53, 0x457ba0, 0xf5ebd6, 0xb64c3c, 0x32776f, 0x424359, 0xb4c9d9,
  ];
  const skin = [0xc27e54, 0xffcf9f, 0x895437, 0xeab990];
  let slot = 0,
    painted = false;
  function piece(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    tilt = 0,
  ) {
    limb.position.set(x, y, z);
    limb.rotation.x = tilt;
    limb.scale.set(w, h, d);
    limb.updateMatrix();
    people.setMatrixAt(slot, world.multiplyMatrices(body.matrix, limb.matrix));
    if (!painted) people.setColorAt(slot, new T.Color(color));
    slot++;
  }
  return (time: number) => {
    slot = 0;
    for (const { path, count } of routes) {
      const speed = westExit ? 0.3 : 0.33;
      for (let i = 0; i < count; i++) {
        // Keep even gaps between groups and let companions walk together.
        const u =
          ((i + (i % 4 === 1 ? -0.82 : 0) + 0.16) / count +
            (time * speed) / path.getLength()) %
          1;
        path.getPointAt(u, body.position);
        path.getTangentAt(u, forward);
        body.rotation.y = Math.atan2(forward.x, forward.z);
        const scale = 0.9 + (0.14 * ((i * 7) % 11)) / 10;
        body.scale.setScalar(scale);
        body.updateMatrix();
        const gait = (time * speed * 18) / scale + i * 2.7;
        const stride = Math.sin(gait);
        const hip = 0.159 - 0.019 * stride * stride;
        const coat = coats[i % coats.length];
        piece(0, hip + 0.062, 0, 0.088, 0.137, 0.063, coat);
        piece(0, hip + 0.161, 0.005, 0.056, 0.065, 0.057, skin[i % 4]);
        piece(
          0,
          hip + 0.191,
          0,
          0.061,
          0.025,
          0.065,
          i % 5 === 0 ? 0xc4402c : 0x28212a,
        );
        if (i % 3 === 0)
          piece(0, hip + 0.064, -0.044, 0.067, 0.088, 0.035, 0x453031);
        for (const side of [-1, 1]) {
          const swing = side * stride;
          const lift = Math.max(0, side * Math.cos(gait)) * 0.026;
          const foot = 0.01 + lift;
          const dz = 0.078 * swing;
          piece(
            side * 0.024,
            (hip + foot) / 2,
            dz / 2,
            0.033,
            Math.hypot(hip - foot, dz),
            0.036,
            0x1d2b42,
            -Math.atan2(dz, hip - foot),
          );
          piece(side * 0.024, foot, dz + 0.01, 0.034, 0.02, 0.055, 0x191d29);
          piece(
            side * 0.055,
            hip + 0.056,
            -0.026 * swing,
            0.025,
            0.118,
            0.032,
            coat,
            0.45 * swing,
          );
        }
      }
    }
    people.count = slot;
    people.instanceMatrix.needsUpdate = true;
    painted = true;
  };
}
