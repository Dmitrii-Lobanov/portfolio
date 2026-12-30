import * as T from "three";

// The two lifts share their geometry. Each carries its own tab and ID.
export function partnerContexts() {
  const group = new T.Group();
  const metal = new T.ShaderMaterial({
    vertexShader: `varying vec3 p,n,tint;
 void main(){
 vec4 local=instanceMatrix*vec4(position,1.);
 p=local.xyz;
 n=normalize(mat3(instanceMatrix)*normal);
 tint=instanceColor;
 gl_Position=projectionMatrix*modelViewMatrix*local;
 }`,
    fragmentShader: `varying vec3 p,n,tint;
 void main(){
 float edge=pow(1.-abs(n.z),3.);
 float seam=exp(-abs(abs(p.y)-1.31)*6.);
 float spec=pow(abs(dot(n,normalize(vec3(.48,.16,.9)))),14.);
 vec3 c=tint*(.24+.3*n.z+.17*n.y+1.6*spec)+vec3(.035,.38,.72)*(.14*edge+.36*seam);
 if(tint.b>.8)c=tint*1.6;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  const body = new T.InstancedMesh(new T.BoxGeometry(), metal, 680);
  body.count = 0;
  const m = new T.Matrix4(),
    scale = new T.Vector3();
  const dark = 0x10243b,
    steel = 0x496580,
    blue = 0x58ddff;
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    a = 0,
  ) {
    body.setMatrixAt(
      body.count,
      m
        .makeRotationY(a)
        .scale(scale.set(w, h, d))
        .setPosition(x, y, z),
    );
    body.setColorAt(body.count++, new T.Color(color));
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    const x = Math.sin(a),
      z = Math.cos(a);
    for (const side of [-1, 1]) {
      const band = (
        r: number,
        y: number,
        h: number,
        d: number,
        color: number,
        gap = 1,
      ) => {
        box(r * x, side * y, r * z, r * 0.132 * gap, h, d, color, a);
      };
      band(1.13, 1.58, 0.36, 0.32, i % 6 === 0 ? steel : dark, 0.96);
      band(1.24, 1.8, 0.084, 0.19, steel);
      band(1.16, 1.34, 0.056, 0.16, blue);
      band(1.03, 1.23, 0.12, 0.17, steel);
      band(1.3, 1.58, 0.14, 0.026, i % 6 === 0 ? blue : steel, 0.25);
      band(0.68, 1.89, 0.12, 1.35, dark);
    }
    if (i % 12 === 0 && i !== 0)
      box(1.08 * x, 0, 1.08 * z, 0.11, 2.4, 0.09, steel, a);
    if (z < 0) box(x, 0, z, 0.14, 2.4, 0.1, dark, a);
  }
  box(0, -4, 0, 1.5, 4.2, 1.46, steel);
  for (let i = 0; i < 8; i++)
    box(0, -2.05 - i * 0.21, 0, 1.73, 0.085, 1.71, i === 0 ? blue : dark);
  const glass = new T.Mesh(
    new T.CylinderGeometry(1.08, 1.08, 2.4, 64, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 n;varying float y;
 void main(){n=normal;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 n;varying float y;
 void main(){
 float rim=pow(abs(n.x),5.);
 float glow=exp(-abs(abs(y)-1.2)*4.);
 float reflection=exp(-abs(n.x+.72)*48.);
 gl_FragColor=vec4(.19,.71,1.,.07+.53*rim+.37*glow+.23*reflection);
 }`,
    }),
  );
  const plate = new T.PlaneGeometry(2.12, 1.42);
  const socket = new T.Mesh(
    new T.CylinderGeometry(1.43, 1.58, 0.16, 64),
    new T.MeshBasicMaterial({ color: dark }),
  );
  const rim = new T.Mesh(
    new T.TorusGeometry(1.44, 0.035, 6, 64).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({ color: blue }),
  );
  const docks: T.Group[] = [];
  const lifts = ["1842", "7291"].map((id, index) => {
    const lift = new T.Group();
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 344;
    const c = canvas.getContext("2d");
    if (!c) throw new Error("Missing partner context canvas");
    c.textAlign = "center";
    c.fillStyle = "#82deff";
    c.font = "bold 98px Arial";
    c.fillText(index ? "B" : "A", 256, 104);
    c.fillStyle = "#effcff";
    c.font = "bold 183px monospace";
    c.fillText(id, 256, 292);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const label = new T.Mesh(
      plate,
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    label.position.z = 0.42;
    label.renderOrder = 1;
    lift.add(index ? body.clone() : body, index ? glass.clone() : glass, label);
    lift.position.x = index ? 4.8 : -4.8;
    const dock = new T.Group();
    dock.position.set(lift.position.x, -3.62, 0);
    const ring = index ? rim.clone() : rim;
    ring.position.y = 0.075;
    dock.add(index ? socket.clone() : socket, ring);
    docks.push(dock);
    group.add(lift, dock);
    return lift;
  });
  return {
    group,
    update(t: number) {
      lifts.forEach((lift, i) => {
        const rise = T.MathUtils.smoothstep(
          t,
          0.16 + i * 0.18,
          0.73 + i * 0.18,
        );
        docks[i].position.y =
          -3.96 +
          0.38 * T.MathUtils.smoothstep(t, 0.04 + i * 0.18, 0.17 + i * 0.18);
        docks[i].visible = t > 0;
        lift.visible = rise > 0;
        lift.position.y = -5.8 * (1 - rise);
      });
    },
  };
}
