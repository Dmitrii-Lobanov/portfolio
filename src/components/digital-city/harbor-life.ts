import * as T from "three";

export function harborLife(scene: T.Scene, roads: T.CatmullRomCurve3[]) {
  // A single batch for the vehicles and their running lights.
  const pieces = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    256,
  );
  pieces.instanceMatrix.setUsage(T.DynamicDrawUsage);
  pieces.frustumCulled = false;
  scene.add(pieces);
  const pose = new T.Object3D(),
    part = new T.Object3D(),
    matrix = new T.Matrix4();
  const point = new T.Vector3(),
    tangent = new T.Vector3();
  let index = 0,
    painted = false;
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    yaw = 0,
  ) {
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.y = yaw;
    part.updateMatrix();
    pieces.setMatrixAt(
      index,
      matrix.multiplyMatrices(pose.matrix, part.matrix),
    );
    if (!painted) pieces.setColorAt(index, new T.Color(color));
    index++;
  }

  const channels = [
    [
      [-4, 14],
      [-12, 10],
      [-26, 13],
      [-31, 22],
      [-19, 25],
      [-7, 22],
    ],
    [
      [-36, 45],
      [-24, 49],
      [-4, 46],
      [15, 43],
      [20, 22],
      [26, 36],
      [16, 52],
      [-14, 56],
      [-35, 52],
    ],
    [
      [13, 8],
      [21, -4],
      [32, 3],
      [28, 15],
      [19, 19],
    ],
  ].map(
    (points) =>
      new T.CatmullRomCurve3(
        points.map(([x, z]) => new T.Vector3(x, 0, z)),
        true,
      ),
  );

  // Four stern positions per channel give the water a curved six-unit trail.
  const trail = Array.from(
    { length: channels.length * 4 },
    () => new T.Vector2(),
  );
  const heading = new T.Vector3();
  return (seconds: number) => {
    index = 0;
    for (const [i, road] of roads.entries()) {
      for (const side of [-1, 1]) {
        for (const [j, phase] of [0, 0.28, 0.66].entries()) {
          const travel =
            (phase +
              i * 0.19 +
              (side === 1 ? 0.1 : 0.34) +
              (seconds * (1.55 + side * 0.13)) / road.getLength()) %
            1;
          const u = side === 1 ? travel : 1 - travel;
          road.getPointAt(u, point);
          road.getTangentAt(u, tangent).multiplyScalar(side);
          pose.position.set(
            point.x + 0.33 * tangent.z,
            point.y + 0.11,
            point.z - 0.33 * tangent.x,
          );
          pose.rotation.set(
            -Math.asin(tangent.y),
            Math.atan2(tangent.x, tangent.z),
            0,
            "YXZ",
          );
          // Ease into the terminal buildings at either end of the road.
          pose.scale.setScalar(
            T.MathUtils.smoothstep(Math.min(u, 1 - u), 0, 0.045),
          );
          pose.updateMatrix();
          box(
            0,
            0.1,
            0,
            0.33,
            0.16,
            0.73,
            [0xd3e0ee, 0x597797, 0xbd5032][(i + j) % 3],
          );
          box(0, 0.212, -0.025, 0.286, 0.115, 0.41, 0x142a43);
          box(0, 0.28, -0.04, 0.268, 0.032, 0.32, 0x96aabd);
          for (const s of [-1, 1]) {
            box(s * 0.105, 0.14, 0.374, 0.108, 0.088, 0.052, 0xffffee);
            box(s * 0.105, 0.14, -0.374, 0.108, 0.074, 0.052, 0xff2914);
          }
          box(0, 0.041, 0.59, 0.22, 0.012, 0.39, 0xffdda1);
        }
      }
    }
    for (const [i, path] of channels.entries()) {
      const u =
        ([0.9, 0.13, 0.81][i] +
          (seconds * (0.76 + i * 0.16)) / path.getLength()) %
        1;
      path.getPointAt(u, pose.position);
      path.getTangentAt(u, tangent);
      pose.position.y = 0.018 * Math.sin(seconds * 1.6 + i);
      pose.rotation.set(
        0,
        Math.atan2(tangent.x, tangent.z),
        0.028 * Math.sin(seconds + i),
      );
      pose.scale.setScalar(i === 1 ? 1.18 : 0.93);
      for (let k = 0; k < 4; k++) {
        const past = (1 + u - (2 * k) / path.getLength()) % 1;
        path.getPointAt(past, point);
        path.getTangentAt(past, heading);
        point.addScaledVector(heading, -0.94 * pose.scale.x);
        trail[4 * i + k].set(point.x, point.z);
      }
      pose.updateMatrix();
      box(0, 0.1, -0.15, 0.85, 0.29, 1.98, 0x264664);
      box(0, 0.27, -0.15, 0.88, 0.12, 2, 0xe4e9e9);
      for (let k = 0; k < 5; k++)
        box(0, 0.17, 0.89 + k * 0.11, 0.82 - 0.15 * k, 0.32, 0.115, 0xd1dde4);
      box(0, 0.48, -0.09, 0.67, 0.34, 1.24, 0x20364d);
      box(0, 0.69, -0.09, 0.78, 0.09, 1.4, 0xf4f3e5);
      box(0, 0.88, -0.36, 0.046, 0.34, 0.046, 0x879cab);
      box(0, 1.06, -0.36, 0.096, 0.09, 0.096, 0xffe9aa);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++)
          box(s * 0.34, 0.5, -0.51 + k * 0.29, 0.02, 0.17, 0.21, 0xffca70);
        box(
          s * 0.38,
          0.7,
          0.54,
          0.08,
          0.08,
          0.08,
          s === 1 ? 0x60ffd7 : 0xff4933,
        );
      }
    }
    pieces.count = index;
    pieces.instanceMatrix.needsUpdate = true;
    painted = true;
    return trail;
  };
}
