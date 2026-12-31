import * as T from "three";

// A shared angular scale within each comparison. One segment is a minute.
export function releaseClock(
  ru: boolean,
  inscription: (text: string, width: number, color: string) => T.Object3D,
) {
  const group = new T.Group();
  const parts = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    320,
  );
  parts.frustumCulled = false;
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(parts);
  const face = new T.Mesh(
    new T.CylinderGeometry(1.43, 1.43, 0.14, 96),
    new T.MeshBasicMaterial({ color: 0x0b243c }),
  );
  face.rotation.x = Math.PI / 2;
  group.add(face);
  const labels = [
    [20, 6],
    [90, 20],
  ].map((pair) =>
    pair.map((minutes, i) => {
      const text = inscription(
        (ru ? (i ? "После" : "До") : i ? "After" : "Before") +
          "  " +
          minutes +
          (ru ? " мин" : " min"),
        1.92,
        i ? "#8aefff" : "#ffc68b",
      );
      group.add(text);
      return text;
    }),
  );
  const matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    color = new T.Color();
  function tick(
    angle: number,
    radius: number,
    width: number,
    length: number,
    z: number,
    tint: number,
  ) {
    matrix
      .makeRotationZ(-angle)
      .scale(scale.set(width, length, 0.06))
      .setPosition(Math.sin(angle) * radius, Math.cos(angle) * radius, z);
    parts.setMatrixAt(parts.count, matrix);
    parts.setColorAt(parts.count++, color.setHex(tint));
  }
  const smooth = T.MathUtils.smoothstep;
  return {
    group,
    update(t: number) {
      group.visible = t > 0.44;
      if (!group.visible) return;
      const phase = t < 1.5 ? 0 : 1;
      const before = phase ? 90 : 20;
      const after = phase ? 20 : 6;
      const reveal =
        smooth(t, 0.44, 0.94) *
        (1 - smooth(t, 1.15, 1.5) + smooth(t, 1.5, 1.9));
      const exit = smooth(t, 2, 2.52);
      group.rotation.set(0.1, 0.34 - 0.52 * smooth(t, 0.6, 1.95), 0);
      group.scale.setScalar(0.78 + 0.22 * smooth(t, 0.44, 0.92) + exit * 0.65);
      group.position.y = -1.42 * (1 - smooth(t, 0.44, 0.9));
      labels.forEach((pair, j) => {
        pair.forEach((text, i) => {
          text.visible = j === phase;
          text.position.set(0, i ? -0.19 : 0.19, 0.19);
          text.scale.setScalar((i ? 1.09 : 1) * reveal);
        });
      });
      parts.count = 0;
      const arc = Math.PI * 1.6;
      for (let k = 0; k < 120; k++)
        tick(
          (k * Math.PI) / 60,
          1.38,
          0.013,
          k % 5 ? 0.038 : 0.092,
          0.1,
          k % 5 ? 0x365877 : 0x94b6c8,
        );
      for (let k = 0; k < before; k++) {
        const angle = ((k + 0.5) / before - 0.5) * arc;
        const lit = k < before * reveal;
        tick(
          angle,
          1.19,
          ((arc * 1.19) / before) * 0.82,
          0.17,
          0.13,
          lit ? 0xffaf68 : 0x1f3b55,
        );
        tick(
          angle,
          0.955,
          ((arc * 0.955) / before) * 0.82,
          0.17,
          0.16,
          lit && k < after * reveal ? 0x6ceaff : 0x1c425c,
        );
      }
      parts.instanceMatrix.needsUpdate = true;
      if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
    },
  };
}
