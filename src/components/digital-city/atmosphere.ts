import * as T from "three";

// Paint depth layers once. The last band meets the far edge of the water plane.
export function twilight(random: () => number) {
  const sky = document.createElement("canvas");
  const width = 2048;
  sky.width = width;
  sky.height = 1024;
  const ctx = sky.getContext("2d");
  if (!ctx) throw new Error("Missing texture context");
  const gradient = ctx.createLinearGradient(0, 0, 0, 520);
  for (const [stop, color] of [
    [0, "#03172d"],
    [0.38, "#183454"],
    [0.59, "#455678"],
    [0.685, "#9e677d"],
    [0.735, "#ba7380"],
    [1, "#193454"],
  ] as const)
    gradient.addColorStop(stop, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, 1024);
  // Soft horizontal clouds and banks of fog between the ridges.
  function mist(y: number, spread: number, color: string) {
    if (!ctx) return;
    ctx.save();
    ctx.scale(1, 0.17);
    for (let i = 0; i < 110; i++) {
      const x = random() * width,
        cy = (y + (random() - 0.5) * spread) / 0.17;
      const cloud = ctx.createRadialGradient(
        x,
        cy,
        0,
        x,
        cy,
        40 + random() * 260,
      );
      cloud.addColorStop(0, color);
      cloud.addColorStop(1, "transparent");
      ctx.fillStyle = cloud;
      ctx.fillRect(x - 300, cy - 300, 600, 600);
    }
    ctx.restore();
  }
  mist(270, 210, "#0a1f3d37");
  mist(338, 65, "#ffb49a1f");
  for (let layer = 0; layer < 4; layer++) {
    const heights = new Float32Array(width);
    // Successively finer ridgelines avoid a repeating sinusoidal horizon.
    for (let scale = 512; scale >= 4; scale /= 2) {
      let left = random() - 0.5;
      for (let x = 0; x < width; x += scale) {
        const right = random() - 0.5;
        for (let j = 0; j < scale; j++)
          heights[x + j] +=
            (left + ((right - left) * j) / scale) * scale ** 0.65;
        left = right;
      }
    }
    ctx.beginPath();
    ctx.moveTo(0, 600);
    for (let x = 0; x < width; x++)
      ctx.lineTo(x, 365 + layer * 31 + heights[x] * (1 - layer * 0.18));
    ctx.lineTo(width, 600);
    ctx.fillStyle = ["#334969", "#263d5a", "#172f4a", "#10253e"][layer];
    ctx.filter = "blur(6px)";
    ctx.fill();
    ctx.filter = "none";
    mist(396 + layer * 26, 65, "#729acc30");
  }
  ctx.shadowColor = "#ff9442";
  ctx.shadowBlur = 6;
  for (let i = 0; i < 1300; i++) {
    ctx.fillStyle = random() > 0.14 ? "#ffbd76" : "#d6edff";
    ctx.globalAlpha = random() * 0.88;
    const x = random() * width;
    ctx.fillRect(
      x,
      479 + Math.sin(x * 0.022) * 4 - random() ** 3 * 16,
      1 + random() * 3,
      1 + random() * 2,
    );
  }
  const map = new T.CanvasTexture(sky);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
