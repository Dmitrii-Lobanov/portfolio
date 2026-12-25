import { type CatmullRomCurve3, MathUtils, Vector3 } from "three";

// Measure both translation relative to subject distance and rotation. Equal
// spline intervals otherwise whip past the bend between the two bridges.
export function cameraTiming(
  eye: CatmullRomCurve3,
  aim: CatmullRomCurve3,
  start = 0,
  end = 1,
) {
  const count = 240;
  const cumulative = [0];
  const previous = eye.getPoint(start);
  const direction = aim.getPoint(start).sub(previous).normalize();
  const point = new Vector3(),
    ray = new Vector3();
  for (let i = 1; i <= count; i++) {
    const t = MathUtils.lerp(start, end, i / count);
    eye.getPoint(t, point);
    aim.getPoint(t, ray).sub(point);
    const travel = point.distanceTo(previous) / Math.max(4, ray.length());
    const turn = direction.angleTo(ray);
    cumulative.push(cumulative[i - 1] + travel + 1.65 * turn);
    previous.copy(point);
    direction.copy(ray);
  }
  // Retain some of the original pacing for the landmark reveals.
  const table = cumulative.map((v, i) =>
    MathUtils.lerp(i / count, v / cumulative[count], 0.84),
  );
  return (progress: number) => {
    // A short reading pause and quadratic ramps leave each join at rest.
    const u = MathUtils.clamp((progress - 0.02) / 0.96, 0, 1);
    const ramp = 0.17;
    const distance =
      u < ramp
        ? (u * u) / (2 * ramp)
        : u > 1 - ramp
          ? 1 - ramp - (1 - u) ** 2 / (2 * ramp)
          : u - ramp / 2;
    const fraction = distance / (1 - ramp);
    let low = 0,
      high = count;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (table[mid] < fraction) low = mid;
      else high = mid;
    }
    const mix = MathUtils.inverseLerp(table[low], table[high], fraction);
    return MathUtils.lerp(start, end, (low + mix) / count);
  };
}
