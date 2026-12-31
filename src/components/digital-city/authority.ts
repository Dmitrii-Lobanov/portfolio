import * as T from "three";

// A mechanical illustration of the backend decision. The request keeps
// the same actor and partner even when the simulated permission changes.
export function authority() {
  const group = new T.Group();
  const gateway = new T.Group();
  group.add(gateway);
  const housing = new T.ShaderMaterial({
    vertexShader: `varying vec3 tint,n,p;
 void main(){
 vec4 v=instanceMatrix*vec4(position,1.);
 tint=instanceColor;n=normalize(mat3(instanceMatrix)*normal);p=v.xyz;
 gl_Position=projectionMatrix*modelViewMatrix*v;
 }`,
    fragmentShader: `varying vec3 tint,n,p;
 void main(){
 float edge=pow(abs(dot(normalize(p.xy+vec2(.0001)),vec2(.6,.8))),8.);
 float grain=fract(sin(dot(floor(p*320.),vec3(19.2,42.7,8.1)))*243.7);
 vec3 c=tint*(.16+.2*n.z+.09*grain+.72*edge)+.036*abs(n.y);
 c+=vec3(.024,.065,.09)*exp(-abs(length(p.xy)-1.51)*9.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  const body = new T.InstancedMesh(new T.BoxGeometry(), housing, 520);
  body.count = 0;
  const matrix = new T.Matrix4(),
    scale = new T.Vector3();
  for (let i = 0; i < 96; i++) {
    const a = (i * Math.PI) / 48;
    function band(
      r: number,
      z: number,
      h: number,
      d: number,
      tint: number,
      width = 1,
    ) {
      body.setMatrixAt(
        body.count,
        matrix
          .makeRotationZ(a)
          .scale(scale.set(h, r * 0.066 * width, d))
          .setPosition(r * Math.cos(a), r * Math.sin(a), z),
      );
      body.setColorAt(body.count++, new T.Color(tint));
    }
    band(1.43, 0, 0.62, 0.46, 0x243b51);
    band(1.69, 0.2, 0.08, 0.14, 0x9caabe);
    band(1.53, 0.24, 0.18, 0.07, i % 8 ? 0x586579 : 0x9eacbd, 0.91);
    band(1.31, 0.27, i % 8 ? 0.06 : 0.135, 0.05, 0xc0d4df, 0.33);
    band(1.19, 0.25, 0.07, 0.07, 0x7896ac);
  }
  gateway.add(body);
  const lamp = new T.MeshBasicMaterial();
  const ring = new T.Mesh(new T.TorusGeometry(1.39, 0.031, 6, 96), lamp);
  ring.position.z = 0.29;
  gateway.add(ring);
  const disk = new T.Mesh(
    new T.CircleGeometry(1.24, 80),
    new T.MeshBasicMaterial({ color: 0x07192c }),
  );
  disk.position.z = 0.12;
  gateway.add(disk);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Missing authority display");
  c.textAlign = "center";
  c.font = "bold 130px monospace";
  c.fillStyle = "#a6eaff";
  c.fillText("1842", 256, 372);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(
    new T.PlaneGeometry(2.4, 2.4),
    new T.MeshBasicMaterial({ transparent: true, map }),
  );
  face.position.z = 0.15;
  gateway.add(face);
  const mark = [-1, 1].map(() => {
    const slash = new T.Mesh(new T.BoxGeometry(1, 0.092, 0.04), lamp);
    gateway.add(slash);
    return slash;
  });
  // Follow tab A into the decision as the camera descends.
  const line = new T.CatmullRomCurve3([
    new T.Vector3(-4.8, -1.34, 1.08),
    new T.Vector3(-4.8, -2.14, 1.7),
    new T.Vector3(-3.9, -1.94, 3.8),
    new T.Vector3(-1.52, -1.94, 4),
  ]);
  const conduit = new T.Mesh(
    new T.TubeGeometry(line, 56, 0.06, 8, false),
    new T.MeshBasicMaterial({ color: 0x68d5ff }),
  );
  const packet = new T.Mesh(
    new T.SphereGeometry(0.16, 16, 12),
    new T.MeshBasicMaterial({ color: 0xe6fcff }),
  );
  packet.add(
    new T.Mesh(
      new T.SphereGeometry(0.29, 16, 12),
      new T.MeshBasicMaterial({
        color: 0x67d9ff,
        transparent: true,
        opacity: 0.46,
        blending: T.AdditiveBlending,
      }),
    ),
  );
  group.add(conduit, packet);
  return {
    group,
    update(t: number, allowed: boolean) {
      const smooth = T.MathUtils.smoothstep;
      group.visible = t > 0;
      if (!group.visible) return;
      const raised = smooth(t, 0.02, 0.56);
      gateway.position.set(0, -6 + 4.06 * raised, 4);
      gateway.scale.setScalar(0.04 + 0.88 * raised);
      const travel = smooth(t, 0.4, 0.9);
      conduit.geometry.setDrawRange(0, Math.floor(56 * travel) * 8 * 6);
      packet.visible = travel > 0 && travel < 1;
      line.getPointAt(travel, packet.position);
      const decided = travel >= 0.99;
      lamp.color.set(decided ? (allowed ? 0x6fffd1 : 0xff785e) : 0x6096ae);
      mark.forEach((bar, i) => {
        bar.visible = decided;
        bar.rotation.z = i ? Math.PI / 4 : -Math.PI / 4;
        bar.scale.x = allowed ? (i ? 0.88 : 0.44) : 0.84;
        bar.position.set(
          allowed ? (i ? 0.15 : -0.31) : 0,
          allowed && !i ? 0.36 : 0.52,
          0.21,
        );
      });
    },
  };
}
