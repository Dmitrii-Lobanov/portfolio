import * as T from "three";

// Time shares a scale within each comparison. CLS is a score, so the
// displaced page outlines illustrate the symptom without assigning pixels.
export function performanceScene(
  ru: boolean,
  inscription: (text: string, width: number, color: string) => T.Object3D,
) {
  const group = new T.Group();
  const cube = new T.BoxGeometry();
  const parts = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), 160);
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  parts.frustumCulled = false;
  group.add(parts);
  const matrix = new T.Matrix4(),
    tint = new T.Color();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    matrix.makeScale(w, h, d).setPosition(x, y, z);
    parts.setMatrixAt(parts.count, matrix);
    parts.setColorAt(parts.count++, tint.setHex(color));
  }
  const captions = ru
    ? [
        ["6 с", "2 с"],
        ["500 мс", "150 мс"],
        ["0,3", "0,1"],
        ["100%", "65%"],
      ]
    : [
        ["6 s", "2 s"],
        ["500 ms", "150 ms"],
        ["0.3", "0.1"],
        ["100%", "65%"],
      ];
  const names = ru ? ["До", "После"] : ["Before", "After"];
  const colors = [0xffae68, 0x68e9ff];
  const labels = names.map((name, i) => {
    const title = inscription(name, 0.84, "#ecf6ff");
    group.add(title);
    const values = captions.map((pair) => {
      const text = inscription(pair[i], 0.86, i ? "#8af5ff" : "#ffc687");
      group.add(text);
      return text;
    });
    return { title, values };
  });
  const smooth = T.MathUtils.smoothstep;
  let last = -1,
    previousTime = -1;
  return {
    group,
    update(t: number, elapsed: number) {
      if (t === last && previousTime === elapsed) return;
      last = t;
      previousTime = elapsed;
      group.visible = t > 0.24 && t < 4.5;
      if (!group.visible) return;
      const step = Math.max(0, Math.round(t) - 1);
      const enter = smooth(t, 0.24, 0.92);
      const transition = Math.sin(Math.PI * smooth(t % 1, 0.14, 0.86));
      const reveal = Number.isFinite(elapsed) ? 1 : 1 - transition;
      group.position.y = (1 - enter) * 2.65 + smooth(t, 4.04, 4.5) * 3;
      group.rotation.set(
        0.16 + 0.13 * transition,
        -0.17 + 0.28 * transition,
        0,
      );
      parts.count = 0;
      labels.forEach(({ title, values }, i) => {
        const y = 0.63 - i * 1.22;
        const color = colors[i];
        const z = i * 0.16;
        const base = 0x102d44;
        box(0, y, z, 3.55, 1.08, 0.12, base);
        box(0, y - 0.54, z, 3.54, 0.022, 0.13, 0x396581);
        box(-1.77, y, z, 0.025, 1.08, 0.15, color);
        title.position.set(-1.19, y + 0.32, z + 0.075);
        values.forEach((v, j) => {
          v.visible = j === step;
          v.position.set(1.19, y + 0.32, z + 0.075);
          v.scale.setScalar(reveal);
        });
        if (step < 2) {
          const total = step === 0 ? 6000 : 500;
          const target = i === 0 ? total : step === 0 ? 2000 : 150;
          const amount = (Math.min(elapsed, target) / total) * reveal;
          const ticks = step === 0 ? 12 : 10;
          for (let k = 0; k <= ticks; k++)
            box(
              -1.52 + (k * 3.04) / ticks,
              y - 0.31,
              z + 0.082,
              0.012,
              k % 2 ? 0.06 : 0.12,
              0.02,
              0x59809b,
            );
          box(0, y - 0.12, z + 0.08, 3.04, 0.04, 0.025, 0x31516a);
          box(
            -1.52 + 1.52 * amount,
            y - 0.12,
            z + 0.12,
            3.04 * amount,
            0.065,
            0.09,
            color,
          );
          const x = -1.52 + 3.04 * amount;
          box(x, y - 0.12, z + 0.16, 0.035, 0.36, 0.045, color);
          box(x, y - 0.12, z + 0.19, 0.085, 0.085, 0.04, 0xffffff);
        } else if (step === 2) {
          // Ghost baseline and settled text, with reserved space on the second page.
          const shift = (i ? 0.03 : 0.23) * reveal;
          const start = y + (i ? -0.14 : 0.06);
          const top = start - shift;
          box(0, y - 0.13, z + 0.09, 3.04, 0.56, 0.04, 0x07192b);
          const imageHeight = 0.24 * reveal;
          box(
            -0.22,
            y + 0.11 - imageHeight / 2,
            z + 0.13,
            2.32,
            imageHeight,
            0.03,
            0x275674,
          );
          for (let k = 0; k < 8; k++) {
            const h = imageHeight * (0.22 + 0.08 * k);
            box(
              -1.22 + k * 0.28,
              y + 0.11 - imageHeight + h / 2,
              z + 0.16,
              0.17,
              h,
              0.02,
              0x5485a1,
            );
          }
          box(-0.22, top, z + 0.18, 2.32, 0.045, 0.02, color);
          box(-0.55, top - 0.1, z + 0.18, 1.66, 0.025, 0.02, 0x87a5bc);
          box(1.23, start - shift / 2, z + 0.15, 0.02, shift, 0.02, color);
          box(1.23, start, z + 0.16, 0.22, 0.02, 0.02, 0xe7eff8);
          box(1.23, top, z + 0.17, 0.22, 0.026, 0.02, color);
        } else {
          // Twenty equal units normalize the original unnecessary render count.
          for (let k = 0; k < 20; k++) {
            const x = -1.47 + k * 0.155;
            const active = k < (i ? 13 : 20) * reveal;
            box(
              x,
              y - 0.12,
              z + 0.1,
              0.112,
              0.39,
              active ? 0.13 : 0.025,
              active ? color : 0x28485c,
            );
            if (active)
              box(x, y + 0.075, z + 0.113, 0.112, 0.014, 0.14, 0xd1faff);
          }
        }
      });
      parts.instanceMatrix.needsUpdate = true;
      if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
    },
  };
}
