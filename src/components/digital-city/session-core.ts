import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A single fixed assembly. Only the signal travelling out from the session
// depends on scroll. Both branches stay live at the reading position.
export function sessionCore() {
  const group = new T.Group();
  group.position.z = -30;
  const parts: T.BufferGeometry[] = [];
  const steel = 0x51637a,
    dark = 0x13263c,
    brass = 0xb07742,
    light = 0xffac48,
    white = 0xffe6ae;
  function add(shape: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
    const tint = new T.Color(color);
    const values = new Float32Array(shape.attributes.position.count * 3);
    for (let i = 0; i < values.length; i += 3) tint.toArray(values, i);
    shape.translate(x, y, z);
    shape.setAttribute("color", new T.BufferAttribute(values, 3));
    parts.push(shape);
  }
  function drum(r: number, h: number, y: number, color: number, x = 0, z = 0) {
    add(new T.CylinderGeometry(r, r, h, 64), color, x, y, z);
  }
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
    add(new T.BoxGeometry(w, h, d).rotateY(angle), color, x, y, z);
  }
  function ring(r: number, y: number, color: number, t = 0.018) {
    add(new T.TorusGeometry(r, t, 6, 80).rotateX(Math.PI / 2), color, 0, y);
  }
  // Recessed gallery, cable trunks and work lights behind the glass.
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.62;
    box(x, 0, -4, 0.59, 12, 0.32, dark);
    box(x - 0.27, 0, -3.78, 0.036, 10, 0.08, steel);
    if (i % 3 === 0) box(x, 0, -3.8, 0.025, 7, 0.05, 0x89daff);
    for (let j = 0; j < 7; j++)
      box(x, 1.8 - j * 0.56, -3.78, 0.39, 0.025, 0.06, steel);
  }
  for (const s of [-1, 1]) {
    // Side galleries frame the wide shot during the gateway crossing.
    for (let i = 0; i < 18; i++) {
      const z = -3.4 + i * 0.88;
      box(s * 8.15, 0, z, 0.28, 7.6, 0.83, dark);
      box(s * 7.95, 0, z, 0.24, 7.6, 0.085, steel);
      box(s * 7.78, 0, z, 0.07, 4, 0.028, i % 3 === 0 ? light : brass);
      box(s * 5.7, -3.69, z, 4.6, 0.09, 0.8, steel);
      box(s * 5.7, 3.69, z, 4.6, 0.09, 0.8, steel);
    }
    for (const r of [2.4, 2.52, 3.25])
      ring(r, 3.7 * s, r === 2.52 ? light : steel, 0.046);

    drum(11, 0.25, s * 3.86, dark);
    for (let i = 0; i < 5; i++) {
      const y = s * (2.2 + i * 0.38);
      box(0, y, -3.5, 20, 0.16, 0.68, steel);
      box(0, y - 0.08 * s, -3.14, 20, 0.025, 0.02, i === 0 ? light : dark);
    }
    // Layered collars and segmented locking teeth.
    drum(1.48, 0.22, s * 1.76, steel);
    drum(1.33, 0.16, s * 1.57, dark);
    drum(1.12, 0.12, s * 1.43, brass);
    drum(0.82, 0.09, s * 1.33, steel);
    ring(1.45, s * 1.635, light);
    ring(1.11, s * 1.375, white);
    ring(0.62, s * 1.266, light, 0.032);
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24;
      box(
        Math.sin(a) * 1.32,
        s * 1.56,
        Math.cos(a) * 1.32,
        0.132,
        0.16,
        0.18,
        i % 6 ? steel : brass,
        a,
      );
      box(
        Math.sin(a) * 1.48,
        s * 1.76,
        Math.cos(a) * 1.48,
        0.036,
        0.11,
        0.015,
        i % 4 ? dark : white,
        a,
      );
    }
    drum(1.01, 1.9, s * 2.85, dark);
    for (let i = 0; i < 10; i++)
      ring(1.04, s * (1.94 + i * 0.16), i === 2 ? light : steel, 0.044);
    for (let i = 0; i < 6; i++)
      box(0, s * (1.98 + i * 0.29), 0, 3.8, 0.05, 0.22, steel);
  }
  drum(0.19, 2.61, 0, white);
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9;
    box(
      0.39 * Math.sin(a),
      0,
      0.39 * Math.cos(a),
      0.038,
      2.61,
      0.045,
      light,
      a,
    );
  }
  for (let i = -5; i <= 5; i++)
    ring(0.485, i * 0.22, i % 3 ? brass : white, 0.012);
  for (const side of [-1, 1]) {
    box(0.82 * side, 0, 0, 0.088, 2.72, 0.1, steel);
    box(0.82 * side, 0, 0.06, 0.021, 2.6, 0.02, light);
    // Dedicated permanent lines to chat and notifications.
    for (const y of [-0.105, 0.105])
      box(1.47 * side, y, 0, 1.28, 0.042, 0.08, brass);
    box(1.31 * side, 0, 0, 1.76, 0.045, 0.045, light);
    for (let j = 0; j < 4; j++)
      box(side * (1.02 + j * 0.27), 0, 0, 0.042, 0.32, 0.16, steel);
    const x = side * 2.45;
    add(
      new T.CylinderGeometry(0.56, 0.56, 0.27, 48).rotateX(Math.PI / 2),
      dark,
      x,
    );
    add(new T.TorusGeometry(0.55, 0.055, 8, 64), steel, x, 0, 0.135);
    add(new T.TorusGeometry(0.47, 0.014, 6, 64), light, x, 0, 0.15);
    for (const y of [-1, 1]) box(x, y * 1.37, 0, 0.12, 1.72, 0.13, steel);
  }
  function wire(x: number, points: number[][]) {
    const path = new T.CurvePath<T.Vector3>();
    const vertices = points.map(([u, v]) => new T.Vector3(x + u, v, 0.17));
    for (let i = 1; i < vertices.length; i++)
      path.add(new T.LineCurve3(vertices[i - 1], vertices[i]));
    add(new T.TubeGeometry(path, 100, 0.024, 6, false), white);
  }
  wire(-2.45, [
    [-0.24, 0.19],
    [0.24, 0.19],
    [0.24, -0.13],
    [-0.04, -0.13],
    [-0.18, -0.25],
    [-0.18, -0.13],
    [-0.24, -0.13],
    [-0.24, 0.19],
  ]);
  wire(2.45, [
    [-0.22, -0.13],
    [-0.16, -0.05],
    [-0.15, 0.09],
    [-0.1, 0.18],
    [0, 0.22],
    [0.1, 0.18],
    [0.15, 0.09],
    [0.16, -0.05],
    [0.22, -0.13],
    [-0.22, -0.13],
  ]);
  wire(2.45, [
    [-0.055, -0.205],
    [0, -0.238],
    [0.055, -0.205],
  ]);
  const geometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  const signal = { value: 0 };
  const material = new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { signal },
    vertexShader: `varying vec3 p,n,paint;
 void main(){p=position;n=normal;paint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 p,n,paint;uniform float signal;
 void main(){
 vec3 eye=normalize(cameraPosition-vec3(0.,0.,-30.)-p);
 vec3 gold=vec3(1.,.34,.045);
 float stripe=pow(abs(dot(reflect(-eye,n),normalize(vec3(.48,.22,.85)))),20.);
 float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 float shaft=exp(-length(p.xz)*1.45)*(1.-smoothstep(1.25,2.2,abs(p.y)));
 float shell=exp(-abs(abs(p.y)-1.5)*7.-.46*length(p.xz));
 float branch=exp(-abs(p.y)*7.-abs(p.z)*4.);
 float flash=exp(-abs(abs(p.x)-signal*2.45)*6.);
 float depth=1.-.6*smoothstep(1.,3.8,abs(p.z));
 vec3 c=paint*(.22+.18*n.y+.25*n.z+1.8*stripe)*depth+rim*.026;
 c+=gold*(shaft*.93+shell*.28+branch*.18);
 if(max(paint.r,paint.b)>.81)c=paint*1.4;
 c+=branch*flash*(gold+vec3(.45))*(1.-smoothstep(.85,1.,signal));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  group.add(new T.Mesh(geometry, material));
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.745, 0.745, 2.6, 64, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 n;void main(){
 float edge=pow(abs(n.x),6.);
 float gleam=exp(-abs(n.x+.68)*64.)+.4*exp(-abs(n.x-.8)*90.);
 gl_FragColor=vec4(vec3(.33,.56,.74)*(edge*.72+gleam)+vec3(.17,.062,.007),.82);
 }`,
    }),
  );
  group.add(glass);
  const glow = new T.Mesh(
    new T.PlaneGeometry(4, 4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;void main(){float a=exp(-abs(v.x)*2.5)*(1.-smoothstep(.85,1.8,abs(v.y)));gl_FragColor=vec4(1.,.49,.08,a*.42);}`,
    }),
  );
  glow.position.z = 0.86;
  group.add(glow);
  return { group, signal };
}
