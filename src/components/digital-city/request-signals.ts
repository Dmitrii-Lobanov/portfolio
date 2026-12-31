import * as T from "three";

// Four independent clocks let an individual action overlap any other one.
export function requestSignals() {
  const group = new T.Group();
  const arcs = [-1, 1, -1, 1].map((side, i) => {
    const partner = i < 2;
    const color = partner ? 0x74eaff : 0xffae51;
    const halo = new T.Mesh(
      new T.TorusGeometry(partner ? 1.18 : 0.68, 0.052, 8, 64),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    const glow = new T.Mesh(
      new T.TorusGeometry(partner ? 1.18 : 0.68, 0.17, 8, 64),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    halo.add(glow);
    const pulse = new T.Mesh(
      new T.SphereGeometry(0.145, 16, 12),
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    const tail = new T.Mesh(
      new T.SphereGeometry(0.25, 16, 12),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    pulse.add(tail);
    group.add(halo, pulse);
    return (progress: number) => {
      const active = progress >= 0;
      halo.visible = active;
      pulse.visible = active && progress < 0.78;
      if (!active) return;
      const t = T.MathUtils.smoothstep(progress, 0, 0.78);
      if (partner) {
        halo.rotation.x = Math.PI / 2;
        halo.position.set(side * 4.8, 1.42 - 2.85 * t, 0);
        pulse.position.set(
          side * (4.17 + 0.63 * t),
          1.85 - 3.28 * t,
          1.84 - 0.68 * t,
        );
      } else {
        pulse.position.set(side * (0.4 + 2.05 * t), 0, 0.28);
        halo.position.set(side * 2.45, 0, 0.24);
        halo.scale.setScalar(0.9 + 0.16 * Math.sin(Math.PI * t));
      }
      halo.material.opacity = 0.6 + 0.4 * Math.sin(Math.PI * t);
      glow.material.opacity = 0.15 + 0.22 * Math.sin(Math.PI * t);
    };
  });
  return {
    group,
    show(progress: readonly number[]) {
      arcs.forEach((draw, i) => {
        draw(progress[i]);
      });
    },
  };
}
