import * as T from "three";
import { onboarding } from "./onboarding";
import { performanceScene } from "./performance-scene";
import { releaseClock } from "./release-clock";

// Draw each inscription once. Only the transforms change during travel.
function inscription(text: string, width: number, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 480);
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new T.Group();
  ctx.font = "600 64px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, canvas.width / 2, 69, canvas.width);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const label = new T.Mesh(
    new T.PlaneGeometry(width, 0.2),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  label.renderOrder = 3;
  return label;
}

export function architecture(ru: boolean) {
  const group = new T.Group();
  group.position.set(0, -1.48, -22);
  const shade = new T.Mesh(
    new T.PlaneGeometry(60, 40),
    new T.MeshBasicMaterial({
      color: 0x031125,
      transparent: true,
      depthWrite: false,
    }),
  );
  shade.renderOrder = 2;
  shade.position.z = -1.2;
  group.add(shade);
  const rack = new T.Group();
  group.add(rack);
  const cube = new T.BoxGeometry();
  function block(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    const mesh = new T.Mesh(cube, new T.MeshBasicMaterial({ color }));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const cyan = 0x75edff;
  const gold = 0xffb76b;
  // Smoked backplane conceals the access gate as the response comes forward.
  block(rack, 0, 0, -0.28, 3.8, 2.7, 0.12, 0x071829);
  for (const side of [-1, 1]) {
    block(rack, 0, side * 1.35, -0.2, 3.8, 0.025, 0.1, 0x37657d);
    block(rack, side * 1.89, 0, -0.2, 0.03, 2.7, 0.1, 0x49859c);
    block(rack, side * 1.89, 1.12, -0.14, 0.03, 0.35, 0.025, gold);
  }
  for (let i = 0; i < 9; i++)
    block(rack, 0, -1 + i * 0.25, -0.21, 3.48, 0.006, 0.01, 0x183550);
  const titles = [
    "1842   /   RTK Query",
    ru ? "1842   /   Конверсии" : "1842   /   Conversions",
    ru ? "Состояние" : "State",
  ].map((text) => {
    const label = inscription(text, 2.7, "#aff6ff");
    label.position.set(0, 1.16, -0.12);
    rack.add(label);
    return label;
  });
  const days = ru
    ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const rows = [3, 0, 4, 1, 6, 2, 5].map((day) => {
    const count = [12, 19, 14, 25, 32, 21, 28][day];
    const strip = new T.Group();
    rack.add(strip);
    const bar = block(strip, 0, 0, 0, 1, 1, 0.12, 0x126187);
    const edge = block(strip, 0, 0, 0, 1, 1, 0.01, cyan);
    const cap = block(strip, 0, 0, 0, 1, 1, 0.13, gold);
    const date = inscription(days[day], 0.29, "#c6ebff");
    const number = inscription(String(count), 0.29, "#ffcf95");
    strip.add(date, number);
    return { strip, bar, edge, cap, date, number, day, count };
  });
  const layers = [
    "RTK Query",
    ru ? "Вкладка и память" : "Tab + memory",
    "Redux",
    "React",
  ].map((text, i) => {
    const layer = new T.Group();
    rack.add(layer);
    const tint = [cyan, gold, 0x93afff, 0x61e5bc][i];
    block(layer, 0, 0, 0, 3.12, 0.28, 0.62, 0x143650);
    block(layer, 0, -0.14, 0, 3.12, 0.014, 0.63, tint);
    block(layer, -1.44, 0, 0.32, 0.045, 0.15, 0.02, tint);
    const label = inscription(text, 2.15, "#edf9ff");
    label.position.z = 0.325;
    layer.add(label);
    for (let j = 0; j < 5; j++)
      block(
        layer,
        1.15 + j * 0.07,
        0,
        0.32,
        0.025,
        0.095,
        0.01,
        j <= i ? tint : 0x26546c,
      );
    return layer;
  });
  let clock: ReturnType<typeof releaseClock> | undefined;
  let metrics: ReturnType<typeof performanceScene> | undefined;
  let incident: ReturnType<typeof onboarding> | undefined;
  const { smoothstep, lerp } = T.MathUtils;
  return {
    group,
    update(t: number, size: number, elapsed: number) {
      group.visible = t > 0;
      if (!group.visible) return;
      const emerge = smoothstep(t, 0, 0.88);
      shade.material.opacity = 0.84 * emerge;
      group.scale.setScalar((size / 3) * emerge);
      group.position.y = -1.48 - 0.46 * (1 - emerge);
      const handoff = smoothstep(t, 6.08, 6.72);
      rack.visible = handoff < 1;
      rack.position.y = -3.4 * handoff;
      if (t > 6 && !metrics) {
        metrics = performanceScene(ru, inscription);
        group.add(metrics.group);
      }
      if (t > 10 && !clock) {
        clock = releaseClock(ru, inscription);
        group.add(clock.group);
      }
      clock?.update(t - 10);
      metrics?.update(t - 6, elapsed);
      if (!rack.visible) return;
      const chart = smoothstep(t, 1.12, 1.88);
      const split = smoothstep(t, 2.2, 2.94);
      rack.rotation.y = lerp(-0.36, 0.16, chart) - split * 0.44;
      rack.rotation.x = 0.1 + split * 0.17;
      // Turn the state rack over to expose the submission paths.
      const turn = smoothstep(t, 4.08, 4.65);
      rack.rotation.y += turn * (Math.PI + 0.38);
      rack.rotation.x -= turn * 0.17;
      rack.scale.setScalar(1 - 0.42 * Math.sin(turn * Math.PI));
      if (t > 4 && !incident) {
        incident = onboarding(ru, inscription);
        rack.add(incident.group);
      }
      incident?.update(t - 4);
      titles.forEach((title, i) => {
        title.visible = turn < 0.5 && i === Math.min(2, Math.round(t) - 1);
      });
      rows.forEach(({ strip, bar, edge, cap, date, number, day, count }, i) => {
        const length = count * 0.048;
        const height = lerp(0.125, 0.25, chart);
        strip.visible = split < 1;
        strip.scale.setScalar(
          (1 - smoothstep(split, 0, 0.52)) *
            (1 - 0.7 * Math.sin(Math.PI * chart)),
        );
        strip.position.set(
          lerp(-1.17, (day - 3) * 0.455, chart),
          lerp(0.78 - i * 0.29, -0.82, chart),
          0.05 * Math.sin(chart * Math.PI) * (i - 3),
        );
        const angle = (chart * Math.PI) / 2;
        for (const mesh of [bar, edge, cap]) mesh.rotation.z = angle;
        bar.scale.set(length, height, 0.12);
        edge.scale.set(length, 0.014, 0.01);
        cap.scale.set(0.026, height, 0.13);
        bar.position.set(
          (length / 2) * Math.cos(angle),
          (length / 2) * Math.sin(angle),
          0,
        );
        edge.position
          .copy(bar.position)
          .add(
            new T.Vector3(
              (-height / 2) * Math.sin(angle),
              (height / 2) * Math.cos(angle),
              0.065,
            ),
          );
        cap.position.set(length * Math.cos(angle), length * Math.sin(angle), 0);
        date.position.set(-0.31 * (1 - chart), -0.22 * chart, 0.09);
        number.position.set(
          (length + 0.22) * Math.cos(angle),
          (length + 0.15) * Math.sin(angle),
          0.09,
        );
      });
      layers.forEach((layer, i) => {
        layer.visible = split > 0 && turn < 0.5;
        const focus = smoothstep(t, 3.18, 3.82);
        const selected = i < 2 ? 1 - focus : focus;
        layer.scale.setScalar(
          smoothstep(split, 0.5, 1) * (0.83 + 0.17 * selected),
        );
        layer.position.set(0, (1.5 - i) * 0.51 * split, 0.02 + 0.36 * selected);
      });
    },
  };
}
