import * as T from "three";

// The maps are painted once. The screen contains only the two example IDs.
function surface(
  width: number,
  height: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Missing workstation canvas");
  paint(c);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function display(russian: boolean) {
  return surface(1024, 576, (c) => {
    const rect = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
    ) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const text = (
      value: string,
      x: number,
      y: number,
      size: number,
      color = "#eaf7ff",
    ) => {
      c.font = `500 ${size}px Arial`;
      c.fillStyle = color;
      c.fillText(value, x, y);
    };
    const amber = "#ffbb65",
      blue = "#73d8ff";
    rect(0, 0, 1024, 576, "#0a1a2e");
    for (const [i, id] of ["1842", "7291"].entries()) {
      const x = 12 + i * 245;
      rect(x, 10, 240, 54, i ? "#142943" : "#244460");
      text((russian ? "Партнёр " : "Partner ") + id, x + 22, 46, 24);
    }
    rect(12, 61, 240, 3, blue);
    text(russian ? "Менеджер" : "Manager", 828, 45, 22, amber);
    rect(0, 64, 1024, 50, "#244460");
    text(
      "‹    ›      /     1842    /    " +
        (russian ? "Статистика" : "Statistics"),
      30,
      97,
      23,
    );
    rect(0, 114, 84, 462, "#10263d");
    for (let i = 0; i < 6; i++)
      rect(29, 154 + i * 65, 26, 22, i ? "#44617e" : amber);
    text(russian ? "Конверсии" : "Conversions", 128, 187, 34);
    text("1842", 856, 187, 30, blue);
    for (let i = 0; i < 5; i++) rect(128, 235 + i * 48, 832, 2, "#243c55");
    c.beginPath();
    for (let i = 0; i < 48; i++) {
      const y =
        390 - 2.6 * i + 20 * Math.sin(i * 0.72) + 11 * Math.cos(i * 1.6);
      rect(130 + i * 17.6, y + 15, 10, 424 - y, "#224d70");
      c.lineTo(135 + i * 17.6, y);
    }
    c.lineWidth = 5;
    c.strokeStyle = blue;
    c.stroke();
    for (let i = 0; i < 3; i++) {
      rect(130 + i * 290, 488, 210, 7, "#35506d");
      rect(130 + i * 290, 517, 140 - i * 28, 10, i ? blue : amber);
    }
    const sheen = c.createLinearGradient(0, 0, 1000, 576);
    sheen.addColorStop(0, "#addfff26");
    sheen.addColorStop(0.58, "#ffffff00");
    sheen.addColorStop(1, "#ffaa5522");
    c.fillStyle = sheen;
    c.fillRect(0, 0, 1024, 576);
  });
}

export function workstation(russian: boolean) {
  const room = new T.Group();
  const screen = display(russian);
  const notice = surface(512, 120, (c) => {
    c.fillStyle = "#ffbc6c";
    c.fillRect(0, 0, 512, 120);
    c.fillStyle = "#10243a";
    c.font = "bold 36px Arial";
    c.fillText(russian ? "Чат менеджера" : "Manager chat", 26, 49);
    c.font = "31px Arial";
    c.fillText(russian ? "Новое сообщение" : "New message", 26, 91);
    c.beginPath();
    c.arc(465, 38, 12, 0, Math.PI * 2);
    c.fill();
  });
  const chat = new T.Mesh(
    new T.PlaneGeometry(0.154, 0.036),
    new T.MeshBasicMaterial({
      map: notice,
      transparent: true,
      depthWrite: false,
    }),
  );
  chat.position.set(0.085, 0.096, 0.0086);
  room.add(chat);
  const wood = surface(1024, 512, (c) => {
    c.fillStyle = "#a77c5c";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1100; i++) {
      c.strokeStyle = i % 3 ? "#45271415" : "#f5c19620";
      c.beginPath();
      const y = i * 0.47;
      c.moveTo(0, y);
      c.bezierCurveTo(
        340,
        y + 12 * Math.sin(i * 0.12),
        740,
        y - 15,
        1024,
        y + 6 * Math.cos(i * 0.31),
      );
      c.stroke();
    }
    // Contact shadows in desk UV coordinates.
    for (const [x, y, w, h] of [
      [0, 0, 0.24, 0.085],
      [0, 0.124, 0.29, 0.07],
      [0.19, 0.13, 0.06, 0.085],
      [0.316, 0.064, 0.08, 0.08],
      [-0.35, -0.06, 0.105, 0.1],
      [-0.24, 0.108, 0.125, 0.15],
    ]) {
      c.save();
      c.translate((x / 0.92 + 0.5) * 1024, (y / 0.42 + 0.5) * 512);
      c.scale(w * 1113, h * 1219);
      const g = c.createRadialGradient(0, 0, 0.25, 0, 0, 0.8);
      g.addColorStop(0, "#100e11de");
      g.addColorStop(1, "#100e1100");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  });
  const metal = new T.MeshStandardMaterial({
    roughness: 0.48,
    metalness: 0.18,
  });
  const blocks = new T.InstancedMesh(new T.BoxGeometry(), metal, 132);
  blocks.count = 0;
  room.add(blocks);
  const matrix = new T.Matrix4();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    angle = 0,
  ) {
    blocks.setMatrixAt(
      blocks.count,
      matrix
        .makeRotationY(angle)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z),
    );
    blocks.setColorAt(blocks.count++, new T.Color(color));
  }
  const black = 0x172334,
    silver = 0x929eab;
  box(0, -0.013, 0, 0.92, 0.026, 0.42, 0x714931);
  for (const x of [-0.395, 0.395]) box(x, -0.128, 0, 0.03, 0.21, 0.35, black);
  const top = new T.Mesh(
    new T.PlaneGeometry(0.92, 0.42),
    new T.MeshStandardMaterial({ map: wood, roughness: 0.52 }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.0001;
  room.add(top);
  box(0, 0.004, 0, 0.214, 0.008, 0.083, silver);
  box(0, 0.077, -0.02, 0.04, 0.14, 0.026, silver);
  box(0, 0.164, 0, 0.352, 0.208, 0.016, black);
  box(0, 0.065, 0.008, 0.352, 0.008, 0.002, silver);
  const panel = new T.Mesh(
    new T.PlaneGeometry(0.34, 0.19125),
    new T.MeshBasicMaterial({ map: screen }),
  );
  panel.position.set(0, 0.167, 0.0082);
  room.add(panel);
  box(0, 0.005, 0.124, 0.274, 0.009, 0.079, black);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 16; col++) {
      if (row === 4 && col > 3 && col < 10) continue;
      const space = row === 4 && col === 3;
      box(
        (col - 7.5 + (space ? 3 : 0)) * 0.0165,
        0.011,
        0.095 + row * 0.0145,
        space ? 0.113 : 0.014,
        0.006,
        0.012,
        row === 0 && col === 0 ? 0xfaa759 : 0x435268,
      );
    }
  box(-0.244, 0.008, 0.106, 0.114, 0.014, 0.15, 0xeee1c6, -0.13);
  box(-0.244, 0.017, 0.106, 0.119, 0.004, 0.152, 0x21425c, -0.13);
  box(-0.23, 0.023, 0.104, 0.007, 0.006, 0.127, 0xc0ad8e, -0.35);
  function detail(
    geometry: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    color: number,
    glow = false,
  ) {
    const mesh = new T.Mesh(
      geometry,
      glow
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshStandardMaterial({ color, roughness: 0.38 }),
    );
    mesh.position.set(x, y, z);
    room.add(mesh);
    return mesh;
  }
  detail(new T.SphereGeometry(1, 20, 12), 0.19, 0.004, 0.13, silver).scale.set(
    0.028,
    0.017,
    0.042,
  );
  box(0.19, 0.02, 0.119, 0.004, 0.003, 0.012, black);
  detail(
    new T.CylinderGeometry(0.036, 0.031, 0.081, 32),
    0.316,
    0.041,
    0.064,
    0xe6dbca,
  );
  detail(
    new T.CylinderGeometry(0.033, 0.033, 0.001, 32),
    0.316,
    0.082,
    0.064,
    0x331d17,
  );
  detail(
    new T.TorusGeometry(0.022, 0.005, 8, 24),
    0.354,
    0.044,
    0.064,
    0xe6dbca,
  );
  detail(
    new T.CylinderGeometry(0.054, 0.055, 0.009, 32),
    -0.35,
    0.005,
    -0.06,
    black,
  );
  box(-0.35, 0.143, -0.06, 0.009, 0.28, 0.009, black);
  box(-0.31, 0.279, -0.06, 0.088, 0.009, 0.009, 0xcba974);
  detail(
    new T.CylinderGeometry(0.034, 0.06, 0.053, 32),
    -0.27,
    0.255,
    -0.06,
    black,
  );
  detail(
    new T.CylinderGeometry(0.058, 0.058, 0.004, 32),
    -0.27,
    0.227,
    -0.06,
    0xffdb94,
    true,
  );
  const lamp = new T.PointLight(0xffba70, 0.16, 0.66);
  lamp.position.set(-0.27, 0.203, -0.048);
  const spill = new T.PointLight(0x74cfff, 0.068, 0.43);
  spill.position.set(0, 0.146, 0.11);
  room.add(lamp, spill, new T.HemisphereLight(0xd0e6ff, 0xa36948, 1.4));
  return {
    room,
    screen,
    notify(amount: number) {
      chat.visible = amount > 0;
      chat.material.opacity = amount;
    },
    dispose() {
      notice.dispose();
      wood.dispose();
      screen.dispose();
    },
  };
}
