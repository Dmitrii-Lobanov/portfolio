import * as T from "three";

export const headland = new T.Vector3(-25, 0, 35);

export function observatory(
  scene: T.Scene,
  glints: number[],
  random: () => number,
  textures: T.Texture[],
) {
  const site = new T.Group();
  scene.add(site);
  site.position.copy(headland);
  const steel = new T.MeshStandardMaterial({
    color: 0x68869e,
    metalness: 0.32,
    roughness: 0.36,
  });
  const stone = new T.MeshStandardMaterial({ color: 0x344354 });
  const amber = new T.MeshBasicMaterial({ color: 0xffaf50 });
  const ivory = new T.MeshBasicMaterial({ color: 0xffe6a1 });
  // A continuous strip wraps the circular gallery, with light behind the desks.
  const strip = document.createElement("canvas");
  strip.width = 1440;
  strip.height = 96;
  const g = strip.getContext("2d");
  if (!g) throw new Error("Missing texture context");
  const glow = g.createLinearGradient(0, 0, 0, 96);
  glow.addColorStop(0, "#573723");
  glow.addColorStop(0.24, "#ffaf50");
  glow.addColorStop(0.61, "#fff2bd");
  glow.addColorStop(1, "#965323");
  for (let i = 0; i < 72; i++) {
    const x = i * 20;
    g.fillStyle = glow;
    g.fillRect(x, 0, 20, 96);
    g.fillStyle = random() < 0.22 ? "#081c3288" : "#3e20181c";
    g.fillRect(x, 0, 20, 96);
    g.fillStyle = "#2a2527b0";
    g.fillRect(x, 18, 20, 3);
    g.fillRect(x, 67, 20, 4);
    g.fillRect(x + 4, 56 + random() * 15, 11, 17);
    g.fillRect(x, 84, 20, 12);
  }
  const windows = new T.CanvasTexture(strip);
  windows.colorSpace = T.SRGBColorSpace;
  textures.push(windows);
  const gallery = new T.MeshBasicMaterial({ map: windows });
  function cylinder(
    parent: T.Object3D,
    y: number,
    r: number,
    h: number,
    m: T.Material,
    bottom = r,
  ) {
    const mesh = new T.Mesh(new T.CylinderGeometry(r, bottom, h, 64), m);
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }
  cylinder(site, 0.7, 6.1, 1.9, stone, 7.2);
  cylinder(site, 1.72, 6.15, 0.16, steel);
  cylinder(site, 1.62, 6.15, 0.05, amber);
  cylinder(site, 1.96, 4.7, 0.32, stone);
  cylinder(site, 2.95, 4.45, 1.7, gallery);
  cylinder(site, 3.8, 4.75, 0.2, steel);
  cylinder(site, 3.67, 4.63, 0.085, ivory);
  cylinder(site, 3.96, 3.65, 0.18, stone);
  cylinder(site, 4.05, 3.58, 0.055, amber);

  cylinder(site, 3.98, 3.94, 0.075, steel);
  cylinder(site, 3.17, 4.51, 0.045, steel);
  cylinder(site, 2.14, 4.64, 0.045, ivory);
  cylinder(site, 1.88, 4.95, 0.09, steel);
  const transform = new T.Object3D();
  const columns = new T.InstancedMesh(new T.BoxGeometry(), stone, 72);
  const rock = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), stone, 144);
  site.add(columns, rock);
  for (let i = 0; i < 144; i++) {
    const a = (i * Math.PI) / 72,
      x = Math.sin(a),
      z = Math.cos(a);
    transform.position.set(x * 6.66, 0.35, z * 6.66);
    transform.rotation.set(random() * 0.45, a, random() * 0.35);
    transform.scale.set(
      0.4 + random() * 0.55,
      0.6 + random() * 0.77,
      0.55 + random() * 0.65,
    );
    transform.updateMatrix();
    rock.setMatrixAt(i, transform.matrix);
    if (i % 2) continue;
    transform.position.set(x * 4.48, 2.9, z * 4.48);
    transform.rotation.set(0, a, 0);
    transform.scale.set(i % 6 === 0 ? 0.16 : 0.055, 1.65, 0.17);
    transform.updateMatrix();
    columns.setMatrixAt(i / 2, transform.matrix);
    if (i % 8 === 0)
      glints.push(headland.x + x * 5.99, 1.88, headland.z + z * 5.99);
  }

  const shrubs = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ color: 0x233d35 }),
    84,
  );
  site.add(shrubs);
  shrubs.count = 0;
  for (let i = 0; i < 84; i++) {
    const angle = 0.29 + i * 0.068;
    const r = 5.28 + random() * 0.46;
    const scale = 0.1 + random() * 0.27;
    if (Math.abs(angle - 4.71) < 0.2) continue;
    transform.position.set(
      Math.sin(angle) * r,
      1.8 + scale * 0.52,
      Math.cos(angle) * r,
    );
    transform.scale.set(scale, scale * 1.35, scale);
    transform.updateMatrix();
    shrubs.setMatrixAt(shrubs.count++, transform.matrix);
  }
  // Glass panels slide under the adjacent shell on a concentric track.
  const glass = new T.MeshPhongMaterial({
    color: 0x3e84bb,
    specular: 0xb4e4ff,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const crown = new T.Group();
  site.add(crown);
  crown.position.y = 4.08;
  crown.rotation.y = -0.32;
  const halfSlot = Math.PI / 9;
  function panel(start: number, sweep: number, r: number) {
    const mesh = new T.Mesh(
      new T.SphereGeometry(
        r,
        Math.ceil((72 * sweep) / (2 * Math.PI)),
        24,
        start,
        sweep,
        0,
        Math.PI / 2,
      ),
      glass,
    );
    crown.add(mesh);
    return mesh;
  }
  panel(Math.PI + halfSlot, 2 * (Math.PI - halfSlot), 3.5);
  const left = panel(Math.PI - halfSlot, halfSlot, 3.46);
  const right = panel(Math.PI, halfSlot, 3.46);
  const ribs = new T.InstancedMesh(
    new T.TorusGeometry(3.51, 0.036, 6, 36, Math.PI / 2),
    steel,
    17,
  );
  crown.add(ribs);
  for (let i = 0; i < 17; i++)
    ribs.setMatrixAt(i, new T.Matrix4().makeRotationY(halfSlot * (i + 1)));
  // Latitude rails stop at the telescope slot.
  for (const pitch of [0.26, 0.54, 0.82, 1.1, 1.36]) {
    const rail = new T.Mesh(
      new T.TorusGeometry(
        3.52 * Math.cos(pitch),
        0.022,
        5,
        72,
        2 * (Math.PI - halfSlot),
      ),
      steel,
    );
    rail.rotation.order = "YXZ";
    rail.rotation.x = -Math.PI / 2;
    rail.rotation.y = halfSlot;
    rail.position.y = 3.52 * Math.sin(pitch);
    crown.add(rail);
  }
  cylinder(crown, 3.52, 0.19, 0.09, ivory);
  glints.push(headland.x, 7.66, headland.z);
  cylinder(crown, 0.45, 0.57, 0.9, steel, 0.95);
  cylinder(crown, 1, 0.29, 0.8, amber);
  const telescope = new T.Group();
  crown.add(telescope);
  telescope.position.y = 1.28;
  cylinder(telescope, 0.95, 0.32, 3.5, steel);
  cylinder(telescope, -0.96, 0.21, 0.46, stone);
  for (const y of [-0.56, 0.12, 1.95, 2.65])
    cylinder(telescope, y, 0.36, 0.085, ivory);
  for (const y of [2.22, 2.34, 2.46])
    cylinder(telescope, y, 0.344, 0.05, stone);
  cylinder(telescope, 2.79, 0.38, 0.2, stone);
  cylinder(
    telescope,
    2.91,
    0.32,
    0.045,
    new T.MeshBasicMaterial({ color: 0x8be4ff }),
  );
  const entrance = new T.PointLight(0xffa646, 0, 6);
  entrance.position.set(0, 2.6, 5.1);
  site.add(entrance);
  return (progress: number, highlight: boolean) => {
    const open = T.MathUtils.smoothstep(progress, 0.62, 0.9);
    left.rotation.y = -halfSlot * open;
    right.rotation.y = halfSlot * open;
    telescope.rotation.z =
      -1.52 + 0.48 * T.MathUtils.smoothstep(progress, 0.76, 1);
    entrance.intensity = highlight ? 32 : 7;
    gallery.color.setHex(highlight ? 0xffffff : 0xffdfb8);
  };
}
