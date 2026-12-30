import * as T from "three";

// The cylinders always show the intended partner. The moving readouts
// show which partner a request would actually use.
export function requestRouting() {
  const group = new T.Group();
  const unit = new T.BoxGeometry();
  const steel = new T.MeshBasicMaterial({ color: 0x48617b });
  const dark = new T.MeshBasicMaterial({ color: 0x091929 });
  const signal = new T.MeshBasicMaterial({ color: 0x75deff });
  function bar(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: T.Material,
  ) {
    const mesh = new T.Mesh(unit, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const rail = new T.Group();
  group.add(rail);
  for (const sign of [-1, 1]) {
    bar(rail, 0, sign * 0.15, 0, 9.76, 0.08, 0.14, steel);
    bar(rail, sign * 4.8, -0.4, 0, 0.15, 1, 0.15, steel);
  }
  const bus = bar(rail, 0, 0, 0.09, 9.6, 0.062, 0.06, signal);
  const displays = [-1, 1].map((side) => {
    const carriage = new T.Group();
    rail.add(carriage);
    bar(carriage, 0, 0, 0.2, 3.54, 1.08, 0.32, dark);
    for (const s of [-1, 1]) {
      bar(carriage, 0, s * 0.54, 0.2, 3.6, 0.054, 0.4, steel);
      bar(carriage, s * 1.77, 0, 0.2, 0.04, 1.08, 0.4, steel);
    }
    bar(carriage, 0, -0.48, 0.38, 3.42, 0.035, 0.02, signal);
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 192;
    const c = canvas.getContext("2d");
    if (!c) throw new Error("Missing request readout");
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const face = new T.Mesh(
      new T.PlaneGeometry(3.4, 0.85),
      new T.MeshBasicMaterial({ map }),
    );
    face.position.z = 0.37;
    carriage.add(face);
    let previous = "";
    return (split: number, overwritten: boolean) => {
      carriage.position.x = side * (1.82 + 2.35 * split);
      const id = side === 1 || overwritten ? "7291" : "1842";
      const key = id + String(split > 0.66);
      if (key === previous) return;
      previous = key;
      c.fillStyle = "#091929";
      c.fillRect(0, 0, 768, 192);
      c.font = "bold 150px monospace";
      c.fillStyle = overwritten && side < 0 ? "#ff876d" : "#a6ebff";
      c.fillText(side < 0 ? "A" : "B", 22, 149);
      c.fillText(id, 337, 149);
      c.lineWidth = 15;
      c.strokeStyle = c.fillStyle;
      c.beginPath();
      if (split > 0.66) {
        c.arc(174, 96, 32, 0, 2 * Math.PI);
        c.moveTo(206, 96);
        c.lineTo(298, 96);
        c.lineTo(298, 128);
        c.moveTo(264, 96);
        c.lineTo(264, 123);
      } else {
        c.moveTo(138, 96);
        c.lineTo(289, 96);
        c.moveTo(244, 49);
        c.lineTo(291, 96);
        c.lineTo(244, 143);
      }
      c.stroke();
      if (overwritten && side < 0) c.fillText("!", 679, 149);
      map.needsUpdate = true;
    };
  });
  const packet = bar(
    rail,
    0,
    0,
    0.14,
    0.56,
    0.14,
    0.07,
    new T.MeshBasicMaterial({ color: 0xffe6c1 }),
  );
  return {
    group,
    update(t: number) {
      const smooth = T.MathUtils.smoothstep;
      group.visible = t > 0;
      if (!group.visible) return;
      const split = smooth(t, 1.16, 1.84);
      const lower = smooth(t, 0.03, 0.43);
      rail.position.set(0, 3.55 - 1.21 * lower, 1.35);
      rail.scale.y = lower;
      rail.visible = lower > 0;
      const overwrite = t > 0.65 && split < 0.5;
      const pulse = smooth(t, 0.42, 0.8);
      packet.visible = pulse > 0 && pulse < 1;
      packet.position.x = 4.8 - 9.6 * pulse;
      packet.position.y = -0.48;
      packet.position.z = 0.41;
      bus.scale.x = 9.6 * (1 - split);
      bus.visible = split < 1;
      signal.color.set(overwrite ? 0xff7357 : 0x75deff);
      for (const draw of displays) draw(split, overwrite);
    },
  };
}
