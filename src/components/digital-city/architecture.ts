import * as T from "three";

// Wrap a single window sheet around a chamfered floor plate. Separate normals
// on each facet keep the reflection breaks crisp, including on narrow towers.
export function facade(corner: number, taper = 1) {
  const r = 0.5 - corner;
  const outline = [
    [-r, 0.5],
    [r, 0.5],
    [0.5, r],
    [0.5, -r],
    [r, -0.5],
    [-r, -0.5],
    [-0.5, -r],
    [-0.5, r],
  ];
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (const [i, [x, z]] of outline.entries()) {
    const [u, v] = outline[(i + 1) % outline.length];
    const start = positions.length / 3;
    positions.push(
      x,
      -0.5,
      z,
      u,
      -0.5,
      v,
      u * taper,
      0.5,
      v * taper,
      x * taper,
      0.5,
      z * taper,
    );
    const span = Math.hypot(u - x, v - z);
    uv.push(0, 0, span, 0, span, 1, 0, 1);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  for (const y of [-0.5, 0.5]) {
    const base = positions.length / 3;
    const k = y > 0 ? taper : 1;
    for (const [x, z] of outline) {
      positions.push(x * k, y, z * k);
      uv.push(x + 0.5, z + 0.5);
    }
    for (let i = 1; i < outline.length - 1; i++)
      indices.push(
        base,
        base + i + (y < 0 ? 1 : 0),
        base + i + (y < 0 ? 0 : 1),
      );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// A distant, low-contrast shore surrounds the navigable islands. One cutout
// cylinder gives the skyline parallax without modelling hundreds of interiors.
export function farShore(scene: T.Scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 192;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("Missing texture context");
  let seed = 217;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < canvas.width; ) {
      const w = 5 + Math.floor(random() * 15);
      const cluster = 0.5 + 0.5 * Math.cos(x * 0.023) * Math.sin(x * 0.012);
      const h = Math.round(
        (8 + cluster * (24 + random() ** 3 * 82)) * (layer === 0 ? 1 : 0.48),
      );
      const y = canvas.height - h;
      g.fillStyle = layer === 0 ? "#233e5d" : "#102943";
      g.fillRect(x, y, w, h);
      g.fillRect(x + w * 0.2, y - 3, w * 0.5, 4);
      g.fillStyle = "#426180";
      g.fillRect(x, y, 1, h);
      if (h > 60) {
        g.fillRect(x + w * 0.5, y - 11, 1, 10);
        g.fillStyle = "#ffa978";
        g.fillRect(x + w * 0.5, y - 12, 1.3, 1.3);
      }
      for (let j = y + 2; j < 192; j += 3)
        for (let k = x + 2; k < x + w - 1; k += 3) {
          if (random() > 0.25) continue;
          g.fillStyle = random() > 0.48 ? "#dfa16a" : "#7094ac";
          g.fillRect(k, j, 1.4, 1.2);
        }
      x += w + Math.floor(random() * 5);
    }
  }
  g.shadowColor = "#ff993d";
  g.shadowBlur = 3;
  for (let i = 0; i < 1150; i++) {
    g.fillStyle = random() > 0.3 ? "#ffb566" : "#84bdd9";
    g.fillRect(
      random() * canvas.width,
      188 + random() * 3,
      1 + random() * 2,
      0.95,
    );
  }
  // Keep the skyline cutout intact while softening its lower floors.
  g.shadowBlur = 0;
  g.globalCompositeOperation = "source-atop";
  const mist = g.createLinearGradient(0, 83, 0, 192);
  mist.addColorStop(0, "#6888b018");
  mist.addColorStop(1, "#6888b03d");
  g.fillStyle = mist;
  g.fillRect(0, 0, canvas.width, canvas.height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const shore = new T.Mesh(
    new T.CylinderGeometry(146, 146, 25, 128, 1, true),
    new T.MeshBasicMaterial({
      map,
      side: T.BackSide,
      alphaTest: 0.35,
      fog: false,
    }),
  );
  shore.position.y = 12.4;
  scene.add(shore);
  return map;
}
