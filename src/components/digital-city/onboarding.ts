import * as T from "three";

// Ten paths illustrate the approximate incident rate. After replacement
// follow one new submission, without implying a measured success rate.
export function onboarding(
  ru: boolean,
  inscription: (text: string, width: number, color: string) => T.Object3D,
) {
  const group = new T.Group();
  group.rotation.y = Math.PI;
  group.position.z = -0.35;
  const parts = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    220,
  );
  parts.frustumCulled = false;
  parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(parts);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  function bar(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    angle = 0,
  ) {
    matrix
      .makeRotationZ(angle)
      .scale(scale.set(w, h, d))
      .setPosition(x, y, z);
    parts.setMatrixAt(parts.count, matrix);
    parts.setColorAt(parts.count++, color.setHex(tint));
  }
  const scale = new T.Vector3();
  const cyan = 0x70e2ff,
    red = 0xff785c,
    mint = 0x71ffd1;
  const labels = [
    ru ? "Сторонняя интеграция" : "Third-party integration",
    ru ? "Наше решение" : "In-house solution",
  ].map((text) => {
    const label = inscription(text, 2.85, "#e7f6ff");
    label.position.set(0, 1.15, 0.24);
    group.add(label);
    return label;
  });
  const rate = inscription("≈ 10%", 0.6, "#ff927b");
  rate.position.set(1.04, -0.205, 0.1);
  group.add(rate);
  function form(x: number, y: number, s: number, tint: number) {
    bar(x, y, 0.115, 0.14 * s, 0.175 * s, 0.035, tint);
    for (let i = 0; i < 3; i++)
      bar(
        x - 0.01 * s,
        y + (0.043 - i * 0.043) * s,
        0.137,
        (i === 2 ? 0.05 : 0.08) * s,
        0.012 * s,
        0.008,
        0x0b243c,
      );
  }
  let previous = -1;
  const smooth = T.MathUtils.smoothstep;
  return {
    group,
    update(t: number) {
      if (t === previous) return;
      previous = t;
      group.visible = t > 0.36;
      if (!group.visible) return;
      const isolate = smooth(t, 1.06, 1.34);
      const swap = smooth(t, 1.3, 1.64);
      const send = smooth(t, 1.61, 1.95);
      const fixed = swap >= 0.5;
      const pulse = fixed ? mint : red;
      parts.count = 0;
      labels[0].visible = !fixed;
      labels[1].visible = fixed;
      rate.visible = isolate < 0.45;
      // Retract the failed module before the internal one seats in the gap.
      const retraction = Math.sin(swap * Math.PI);
      const shift = -0.1 * (1 - isolate) - retraction * 0.89;
      bar(0, 0, 0.03, 3.76, 2.67, 0.04, 0x081b30);
      for (const side of [-1, 1]) {
        bar(1.86 * side, 0, 0.06, 0.02, 2.66, 0.025, 0x457087);
        bar(0, 1.32 * side, 0.06, 3.74, 0.024, 0.02, 0x55819b);
        bar(0, 1.32 * side, 0.08, 0.56, 0.024, 0.02, pulse);
      }
      const gateHeight = (2.18 - isolate * 0.84) * (1 - retraction);
      if (gateHeight > 0.12) {
        bar(0, shift, 0.15, 0.39, gateHeight, 0.09, 0x1b4058);
        for (const side of [-1, 1]) {
          bar(
            side * 0.19,
            shift,
            0.205,
            0.022,
            gateHeight,
            0.025,
            fixed ? mint : 0xffbc79,
          );
          bar(
            0,
            shift + side * (gateHeight / 2 - 0.055),
            0.21,
            0.34,
            0.05,
            0.025,
            0x56859c,
          );
        }
        if (fixed) {
          for (const side of [-1, 1]) {
            for (let k = 1; k <= 4; k++) {
              bar(
                0,
                shift + side * gateHeight * (0.09 + k * 0.07),
                0.21,
                0.23,
                0.022,
                0.02,
                0x538598,
              );
            }
          }
        }
      }
      for (let i = 0; i < 10; i++) {
        const broken = i === 5;
        if (!broken && isolate === 1) continue;
        const y = (0.82 - i * 0.205) * (broken ? 1 - isolate : 1);
        const s = broken ? 1 + isolate * 2 : 1 - isolate;
        const tint = broken ? pulse : cyan;
        const travel = smooth(t, 0.54 + i * 0.012, 0.84 + i * 0.012);
        const intact = !broken || fixed;
        bar(-0.93, y, 0.08, 1.47, 0.014 * s, 0.02, 0x33637a);
        if (intact) bar(0.93, y, 0.08, 1.47, 0.014 * s, 0.02, 0x33637a);
        form(-1.59, y, s, broken && !fixed ? red : cyan);
        const x = broken
          ? fixed
            ? -1.59 + 3.06 * send
            : -1.59 + 1.3 * travel
          : -1.59 + 3.06 * travel;
        bar((x - 1.59) / 2, y, 0.099, x + 1.59, 0.019 * s, 0.012, tint);
        if (intact) {
          if (x > -1.45) form(x, y, s, tint);
        } else {
          for (const sign of [-1, 1])
            bar(
              0.36,
              y,
              0.14,
              0.15 * s,
              0.026 * s,
              0.02,
              red,
              (sign * Math.PI) / 4,
            );
        }
        if (retraction < 0.1) bar(0, y, 0.21, 0.23, 0.055 * s, 0.022, tint);
      }
      if (send > 0.93) {
        bar(0.81, 0.25, 0.16, 0.17, 0.047, 0.03, mint, -0.79);
        bar(0.97, 0.31, 0.16, 0.34, 0.047, 0.03, mint, 0.79);
      }
      parts.instanceMatrix.needsUpdate = true;
      if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
    },
  };
}
