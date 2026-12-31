import * as T from "three";
import { authority } from "./authority";
import { partnerContexts } from "./partner-contexts";
import { requestRouting } from "./request-routing";
import { requestSignals } from "./request-signals";
import { architecture } from "./response-architecture";
import { sessionCore } from "./session-core";

// Ten scene units per workstation unit. Match the physical display before
// moving either half, so reversing the scroll also restores the same pixels.
export function application(screen: T.Texture, russian: boolean) {
  let response: ReturnType<typeof architecture> | undefined;
  let gate: ReturnType<typeof authority> | undefined;
  let signals: ReturnType<typeof requestSignals> | undefined;
  let routing: ReturnType<typeof requestRouting> | undefined;
  let partners: ReturnType<typeof partnerContexts> | undefined;
  let core: ReturnType<typeof sessionCore> | undefined;
  const scene = new T.Scene();
  scene.background = new T.Color(0x061325);
  const camera = new T.PerspectiveCamera(48, 1, 0.015, 50);
  const shutters = [-1, 1].map((side) => {
    const geometry = new T.PlaneGeometry(1.7, 1.9125);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setX(i, uv.getX(i) * 0.5 + (side > 0 ? 0.5 : 0));
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: screen }));
    scene.add(mesh);
    return mesh;
  });

  // Fixed architectural detail and both illuminated circuits share a draw.
  const material = new T.ShaderMaterial({
    uniforms: { unlock: { value: 0 }, travel: { value: 0 } },
    vertexShader: `uniform float unlock; varying vec3 p,n,paint;
 void main(){
 vec4 v=instanceMatrix*vec4(position,1.);
 if(abs(instanceMatrix[3].z+15.14)<.001){
   v.x+=unlock*(v.x<-.045?-1.:1.);
 }
 p=v.xyz;
 n=normalize(mat3(instanceMatrix)*normal);
 paint=instanceColor;
 gl_Position=projectionMatrix*modelViewMatrix*v;
 }`,
    fragmentShader: `varying vec3 p,n,paint;uniform float travel;
 void main(){
 if(p.z < -15.36 && length(p.xy)<.913) discard;
 if(abs(p.z+15.14)<.065 && length(p.xy)>.914)discard;
 vec3 eye=normalize(cameraPosition-p);
 float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 float rib=pow(.5+.5*cos((p.z+.5)*3.14159),6.);
 float grain=fract(sin(dot(floor(p*300.),vec3(19.2,42.7,8.1)))*243.7);
 vec3 light=mix(vec3(.12,.58,1.),vec3(1.,.4,.09),smoothstep(-1.,1.,p.x));
 float rail=exp(-abs(abs(p.x)-1.04)*6.)*exp(-abs(p.y+1.52)*2.);
 float ring=exp(-abs(length(p.xy)-1.23)*6.)*smoothstep(11.,14.,-p.z);
 vec3 reflected=reflect(-eye,n);
 float strip=pow(max(0.,1.-abs(reflected.y-.38)),18.);
 float steel=pow(abs(dot(normalize(p.xy+vec2(.0001)),vec2(.6,.8))),8.);
 float front=smoothstep(13.9,14.4,-p.z);
 float pulse=exp(-abs(p.z+travel*14.4)*3.);
 vec3 color=paint*(.15+.12*n.y+.09*n.z+.09*grain+.2*rib+.52*strip+front*steel)+rim*.028;
 color+=light*(.27*rail+.23*ring+.028*rib+.18*strip*rail);
 color*=.4+.6*smoothstep(-1.85,-.87,p.y);
 if(max(paint.r,paint.b)>.81)color=paint*1.35;
 color+=pulse*rail*(light+vec3(.8));
 gl_FragColor=vec4(mix(color,vec3(.006,.019,.042),smoothstep(1.,21.,length(cameraPosition-p))*.52),1.);
 #include <colorspace_fragment>
 }`,
  });
  const frame = new T.InstancedMesh(new T.BoxGeometry(), material, 1900);
  frame.count = 0;
  scene.add(frame);
  const m = new T.Matrix4(),
    scale = new T.Vector3();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    rotation = 0,
  ) {
    frame.setMatrixAt(
      frame.count,
      m
        .makeRotationZ(rotation)
        .scale(scale.set(w, h, d))
        .setPosition(x, y, z),
    );
    frame.setColorAt(frame.count++, new T.Color(color));
  }
  const dark = 0x101d30,
    steel = 0x435972,
    edge = 0x8195a8,
    cyan = 0x61dfff,
    amber = 0xffac50;
  box(0, -1.84, -8, 8, 0.16, 16, dark);
  box(0, 2.52, -8, 8, 0.18, 16, dark);
  box(0, 0, -15.5, 9, 6, 0.22, dark);
  for (const side of [-1, 1]) {
    const signal = side < 0 ? cyan : amber;
    box(side * 3.65, 0, -8, 0.14, 5, 16, dark);
    for (let i = 0; i < 8; i++) {
      const z = -0.5 - i * 2;
      box(side * 2.83, 0.08, z, 0.27, 3.8, 0.33, steel);
      box(side * 2.84, 0.08, z + 0.17, 0.045, 3.8, 0.02, edge);
      box(side * 2.47, 1.84, z, 1.37, 0.28, 0.34, steel, side * -0.78);
      box(
        side * 2.41,
        1.76,
        z + 0.18,
        0.79,
        0.026,
        0.018,
        signal,
        side * -0.78,
      );
      box(side * 1.04, 2.29, z, 2.14, 0.18, 0.33, steel);
      box(side * 0.85, 2.18, z, 1.12, 0.025, 0.07, 0xffedcf);
      for (let j = 0; j < 10; j++) {
        box(side * 3.32, -0.96 + j * 0.286, z - 0.71, 0.24, 0.21, 1.08, steel);
        box(
          side * 3.18,
          -0.96 + j * 0.286,
          z - 0.71,
          0.044,
          0.032,
          j % 3 === 0 ? 0.81 : 0.23,
          j % 3 === 0 ? signal : edge,
        );
      }
      box(side * 1.04, -1.55, z, 0.43, 0.36, 0.19, edge);
      for (let j = 0; j < 6; j++)
        box(side * 1.94, -1.71, z - j * 0.31, 1.18, 0.06, 0.22, steel);
    }
    for (let j = -2; j <= 2; j++) {
      box(
        side * (1.04 + j * 0.083),
        -1.48,
        -7.3,
        0.064,
        0.09,
        14.6,
        j === 0 ? signal : steel,
      );
    }
    box(side * 2.65, -0.54, -8, 0.07, 0.07, 16, signal);
    box(side * 2.72, -0.65, -8, 0.17, 0.13, 16, steel);
  }
  for (let j = 0; j < 24; j++)
    box(0, -1.76, -j * 0.64, 1.52, 0.04, 0.62, 0x26374a);

  // Segmented, recessed aperture. Left and right keep their own signal.
  for (let i = 0; i < 120; i++) {
    const a = ((i + 0.5) * Math.PI) / 60;
    const signal = Math.cos(a) < 0 ? cyan : amber;
    function segment(
      r: number,
      z: number,
      h: number,
      d: number,
      color: number,
      gap = 0.97,
    ) {
      box(
        r * Math.cos(a),
        r * Math.sin(a),
        z,
        ((r * Math.PI) / 60) * gap,
        h,
        d,
        color,
        a + Math.PI / 2,
      );
    }
    segment(1.64, -14.9, 0.45, 0.82, i % 10 === 0 ? edge : steel);
    segment(1.81, -14.45, 0.026, 0.05, edge);
    segment(1.42, -14.43, 0.04, 0.06, signal, i % 10 === 0 ? 0.2 : 1.04);
    segment(1.27, -14.62, 0.21, 0.56, dark);
    segment(
      1.27,
      -14.31,
      i % 5 === 0 ? 0.14 : 0.053,
      0.028,
      i % 5 === 0 ? signal : edge,
      0.32,
    );
    segment(1.12, -14.77, 0.06, 0.27, signal, 1.03);
    segment(1.01, -14.86, 0.13, 0.3, steel);
    segment(0.92, -14.92, 0.025, 0.12, edge);
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.095;
    box(x, 0, -15.14, 0.089, 2 * Math.sqrt(0.91 * 0.91 - x * x), 0.12, dark);
  }
  return {
    scene,
    draw(
      renderer: T.WebGLRenderer,
      width: number,
      height: number,
      mobile: boolean,
      progress: number,
      initialDistance: number,
      arrival: number,
      requests: readonly number[],
      allowed: boolean,
      elapsed: number,
    ) {
      const smooth = T.MathUtils.smoothstep;
      material.uniforms.travel.value = smooth(progress, 0.18, 0.96);
      material.uniforms.unlock.value = smooth(arrival, 0.05, 0.33);
      if (arrival > 0 && !core) {
        core = sessionCore();
        scene.add(core.group);
      }
      if (core) {
        core.group.visible = arrival > 0;
        core.signal.value = smooth(arrival, 0.67, 0.95);
      }
      const parallel = Math.max(0, arrival - 1);
      if (core && parallel > 0 && !partners) {
        partners = partnerContexts();
        core.group.add(partners.group);
      }
      partners?.update(parallel);
      const route = Math.max(0, parallel - 1);
      if (core && route > 0 && !routing) {
        routing = requestRouting();
        core.group.add(routing.group);
      }
      routing?.update(route);
      if (core && route > 2 && !signals) {
        signals = requestSignals();
        core.group.add(signals.group);
      }
      signals?.show(requests);
      const decision = Math.max(0, route - 3);
      if (core && decision > 0 && !gate) {
        gate = authority();
        core.group.add(gate.group);
      }
      gate?.update(decision, allowed);
      const open = smooth(progress, 0, 0.37);
      shutters.forEach((mesh, i) => {
        mesh.visible = open < 1;
        mesh.position.x = (i ? 1 : -1) * (0.85 + open * 2);
      });
      const settle = smooth(progress, 0.53, 1);
      const end = Math.min(
        -2,
        -14.4 +
          Math.max(
            mobile ? 6.8 : 5.85,
            ((mobile ? 5.65 : 10.5) * height) / width,
          ),
      );
      camera.position.z =
        initialDistance * (1 - smooth(progress, 0.12, 0.43)) +
        end * smooth(progress, 0.31, 1);
      camera.position.y =
        0.23 * Math.sin(Math.PI * progress) * smooth(progress, 0.15, 0.4);
      // Center the lens before passing the aperture. The final portrait
      // lens widens inside the chamber to keep both branches in view.
      const framing =
        1 - smooth(arrival, 0, 0.32) + smooth(arrival, 0.61, 0.97);
      const approach = smooth(arrival, 0.19, 0.95);
      const aspect = width / height;
      const distance = mobile ? 10 : Math.max(6.7, 16.3 / aspect);
      camera.position.z = T.MathUtils.lerp(
        camera.position.z,
        -30 + distance,
        approach,
      );
      const lens = mobile
        ? Math.max(48, (2 * Math.atan(0.38 / aspect) * 180) / Math.PI)
        : 48;
      camera.fov = T.MathUtils.lerp(48, lens, smooth(arrival, 0.66, 0.97));
      // Pull back within the chamber, then widen to keep the outer lifts
      // clear of the chapter copy and the right-hand navigation.
      const reveal = smooth(parallel, 0, 0.68);
      const span = (mobile ? 14.4 : 30) / aspect;
      const wide = Math.max(48, (2 * Math.atan(span / 24) * 180) / Math.PI);
      camera.position.z = T.MathUtils.lerp(camera.position.z, -18, reveal);
      camera.fov = T.MathUtils.lerp(camera.fov, wide, reveal);
      camera.position.y -= 1.48 * smooth(decision, 0, 0.82);
      camera.setViewOffset(
        width,
        height,
        mobile ? 0 : -width * 0.185 * settle * framing,
        mobile ? height * 0.176 * settle * framing : 0,
        width,
        height,
      );
      const journey = Math.max(0, decision - 1);
      if (journey && !response) {
        response = architecture(russian);
        scene.add(response.group);
      }
      const frameHeight = 8 * Math.tan((camera.fov * Math.PI) / 360);
      response?.update(
        journey,
        Math.min(
          frameHeight * (mobile ? (height < 760 ? 0.26 : 0.32) : 0.65),
          frameHeight * aspect * (mobile ? 0.56 : 0.3),
        ),
        elapsed,
      );
      if (response && mobile && height < 760)
        response.group.position.y +=
          frameHeight * 0.043 * smooth(journey, 0, 1);
      renderer.render(scene, camera);
    },
  };
}
