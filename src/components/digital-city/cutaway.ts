import * as T from "three";
import { skyline } from "./cutaway-skyline";

export function cutaway(sky: T.Texture) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 135);
  let seed = 414;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const windows = skyline(scene, sky, random);
  const geometry = new T.BoxGeometry();
  const ink = 0x0b1725,
    steel = 0x344960,
    edge = 0x778698,
    ice = 0x83dcff,
    gold = 0xffaf55;
  // Each batch has local coordinates so the pools of light stay fixed
  // to the room as it lifts. Bright strips and monitors emit their own light.
  function batch(capacity: number, tint = 0xffc68c) {
    const material = new T.ShaderMaterial({
      uniforms: { light: { value: new T.Color(tint) }, power: { value: 1 } },
      vertexShader: `varying vec3 local;
 varying vec3 surface;
 varying vec3 paint;
 void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  local=p.xyz;
  surface=normal;
  paint=instanceColor;
  gl_Position=projectionMatrix*modelViewMatrix*p;
 }`,
      fragmentShader: `uniform vec3 light;
 uniform float power;
 varying vec3 local;
 varying vec3 surface;
 varying vec3 paint;
 void main(){
  float along=.5+.5*cos(local.x*5.24);
  float spot=pow(along,2.)*(.44+.56*cos((local.z-.74)*3.35));
  float wall=pow(along,3.)*smoothstep(.1,1.,local.y);
  float rim=pow(.5+.5*sin(local.z*3.+local.x*2.),3.);
  vec3 ambient=vec3(.26,.41,.62)*(.68+.28*surface.y+.23*surface.x);
  float incidence=max(0.,surface.y)*max(0.,spot)+max(0.,surface.z)*wall*.74;
  vec3 color=paint*(ambient+light*(.24+incidence*2.7));
  if(abs(local.y-.078)<.001){
    float row=abs(mod(local.z+.68+.76,1.52)-.76);
    color*=.35+.65*smoothstep(.12,.48,row);
  }
  color+=light*.18*exp(-abs(local.y-.93)*9.)*wall;
  color+=vec3(.008,.015,.022)*rim;
  if(max(paint.r,paint.b)>.81)color=paint*1.35;
  gl_FragColor=vec4(color*power,1.);
  #include <colorspace_fragment>
 }`,
    });
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.count = 0;
    scene.add(mesh);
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
      matrix
        .makeRotationZ(angle)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z);
      mesh.setMatrixAt(mesh.count, matrix);
      mesh.setColorAt(mesh.count++, new T.Color(color));
    }
    return { box, mesh };
  }
  const base = batch(700);
  // A visible plant floor and two parallel service runs under the offices.
  base.box(0, -0.55, 0, 9.12, 0.14, 4.1, ink);
  base.box(0, -0.46, 0, 9.1, 0.035, 4.08, edge);
  base.box(0, -0.07, 0, 9.04, 0.12, 3.8, steel);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.78;
    for (let j = -3; j <= 3; j++) {
      const u = x + j * 0.227;
      base.box(u, -0.28, 1.81, 0.208, 0.36, 0.25, ink);
      for (let k = 0; k < 6; k++) {
        base.box(u, -0.425 + k * 0.055, 1.945, 0.193, 0.011, 0.015, steel);
        base.box(
          u + 0.065,
          -0.405 + k * 0.055,
          1.945,
          0.028,
          0.012,
          0.014,
          random() < 0.2 ? gold : ice,
        );
      }
    }
    base.box(x, 0, 0, 1.71, 0.034, 3.65, 0x243849);
    for (let j = -5; j <= 5; j++)
      base.box(x + j * 0.128, 0.032, 1.36, 0.063, 0.024, 0.52, ink);
  }
  for (const side of [-1, 1]) {
    base.box(0, 0.05, side * 0.54, 8.48, 0.04, 0.055, side < 0 ? ice : gold);
    base.box(0, -0.51, side * 2.06, 9.12, 0.024, 0.02, side < 0 ? ice : gold);
  }
  // Continue the towers below the section, with a deeper service core.
  const shafts = batch(120);
  for (const side of [-1, 1]) {
    const origin = side * 2.36;
    shafts.box(origin, -6.61, 0, 3.88, 12, 3.78, ink);
    for (let i = 0; i < 16; i++) {
      const x = origin + (i - 7.5) * 0.24;
      shafts.box(x, -6.61, 1.91, 0.018, 12, 0.048, steel);
    }
    const shaft = new T.Mesh(
      new T.PlaneGeometry(3.88, 12),
      new T.ShaderMaterial({
        uniforms: {
          windows: { value: windows },
          offset: { value: side * 0.16 },
        },
        vertexShader: `varying vec2 sheet;
     void main(){sheet=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform sampler2D windows;
     uniform float offset;
     varying vec2 sheet;
     void main(){
       vec4 pane=texture2D(windows,sheet*vec2(.44444,.58594)+vec2(offset,.13));
       vec3 glass=vec3(.005,.017,.041)*(.64+.36*cos(sheet.x*13.));
       vec3 warm=pane.rgb*pane.a+texture2D(windows,sheet*vec2(.44444,.58594)+vec2(offset,.13),2.).rgb*.16;
       gl_FragColor=vec4((glass+warm*.8)*smoothstep(.48,.99,sheet.y),1.);
       #include <colorspace_fragment>
     }`,
      }),
    );
    shaft.position.set(origin, -6.61, 1.907);
    scene.add(shaft);
    for (let i = 0; i < 14; i++)
      shafts.box(origin, -0.66 - i * 0.64, 1.946, 3.91, 0.072, 0.062, steel);
  }
  const headGeometry = new T.SphereGeometry(1, 8, 6);
  const wings = [-1, 1].map((side) => {
    const accent = side < 0 ? gold : ice;
    const levels = [0, 1, 2].map((level) => {
      const { box, mesh } = batch(720, side < 0 ? 0xffbe80 : 0xc2eaff);
      const people = new T.InstancedMesh(
        headGeometry,
        new T.MeshBasicMaterial(),
        72,
      );
      people.count = 0;
      mesh.add(people);
      function person(
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: number,
      ) {
        people.setMatrixAt(
          people.count,
          new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
        );
        people.setColorAt(people.count++, new T.Color(color));
      }
      const floor = 0.08;
      box(0, 0, 0, 3.76, 0.12, 3.64, ink);
      box(0, 0.066, 0, 3.68, 0.024, 3.59, 0x586474);
      box(0, 0.035, 1.83, 3.77, 0.018, 0.036, edge);
      box(0, -0.04, 1.835, 3.77, 0.012, 0.02, accent);
      box(0, 1.02, 0, 3.74, 0.07, 3.59, ink);
      box(0, 1.055, 0, 3.69, 0.019, 3.54, steel);
      box(0, 0.52, -1.65, 3.7, 0.96, 0.08, 0x233349);
      for (let i = 0; i < 18; i++) {
        const x = (i - 8.5) * 0.202;
        box(
          x,
          0.53,
          -1.598,
          0.185,
          0.84,
          0.026,
          random() < 0.22 ? 0xb37c51 : 0x39556f,
        );
        box(x, 0.53, -1.572, 0.012, 0.9, 0.025, ink);
        box(side * 1.83, 0.54, x, 0.052, 0.96, 0.185, 0x274262);
        box(side * 1.866, 0.54, x, 0.031, 0.96, 0.017, edge);
      }
      for (const x of [-1.76, -0.62, 0.62, 1.76]) {
        box(x, 0.54, 1.65, 0.046, 0.95, 0.055, steel);
        box(x - 0.014, 0.54, 1.68, 0.009, 0.95, 0.008, edge);
      }
      for (const z of [-1.16, -0.25, 0.78, 1.48]) {
        box(0, 0.956, z, 3.62, 0.04, 0.073, steel);
        for (const x of [-1.2, 0, 1.2])
          box(x, 0.926, z, 0.94, 0.018, 0.035, 0xffe6bb);
      }
      // Shared tables alternate with rows of individual workstations.
      const meeting = side > 0 ? level !== 1 : level === 1;
      if (meeting) {
        // Acoustic timber slats and a screen behind the meeting table.
        for (let i = -16; i <= 16; i++)
          box(i * 0.076, 0.54, -1.49, 0.044, 0.86, 0.06, 0x966143);
        box(0, 0.63, -1.439, 1.08, 0.55, 0.044, ink);
        box(0, 0.63, -1.41, 0.99, 0.47, 0.02, 0x456582);
        for (let i = 0; i < 5; i++)
          box(
            -0.23 + i * 0.1,
            0.63,
            -1.39,
            0.016,
            0.28 - i * 0.033,
            0.008,
            accent,
          );
      }
      for (const z of [-0.68, 0.84]) {
        if (meeting && z > 0) {
          // A lower seating area keeps the view through to the bridge clear.
          for (const direction of [-1, 1]) {
            const center = direction * 0.88;
            box(center, 0.103, z, 1.5, 0.026, 0.97, 0x263442);
            box(center, 0.17, z, 0.62, 0.106, 0.31, 0xb19c80);
            for (const end of [-1, 1]) {
              const x = center + end * 0.54;
              box(x, 0.19, z, 0.32, 0.16, 0.79, 0x514b4c);
              box(x + end * 0.147, 0.32, z, 0.076, 0.24, 0.8, 0x635659);
              for (const cushion of [-1, 1])
                box(
                  x,
                  0.276,
                  z + cushion * 0.19,
                  0.262,
                  0.064,
                  0.361,
                  0x997e68,
                );
            }
            box(center, 0.595, z, 0.009, 0.73, 0.009, steel);
            box(center, 0.61, z, 0.21, 0.076, 0.21, 0xc39865);
            box(center, 0.564, z, 0.19, 0.018, 0.19, 0xffcb71);
          }
          continue;
        }
        const desks = meeting ? [-0.88, 0.88] : [-1.28, -0.64, 0, 0.64, 1.28];
        for (const x of desks) {
          const width = meeting ? 1.32 : 0.58;
          box(x, 0.296, z, width, 0.028, 0.36, meeting ? 0xb39472 : 0x89929a);
          for (const s of [-1, 1])
            box(x + s * width * 0.42, 0.18, z, 0.025, 0.21, 0.29, steel);
          for (const offset of meeting ? [-0.37, 0.37] : [0]) {
            const u = x + offset;
            box(u, 0.343, z, 0.033, 0.1, 0.041, ink);
            box(u, 0.422, z, 0.277, 0.16, 0.026, ink);
            box(u, 0.425, z + 0.014, 0.251, 0.135, 0.006, 0x26456a);
            for (let line = 0; line < 4; line++)
              box(
                u - 0.045 + random() * 0.04,
                0.47 - line * 0.029,
                z + 0.02,
                0.05 + random() * 0.12,
                0.008,
                0.005,
                line === 0 ? accent : 0x7f9db2,
              );
            box(u, 0.318, z + 0.112, 0.19, 0.012, 0.065, steel);
            const seat = z + 0.276 + random() * 0.054;
            box(u, 0.148, seat, 0.033, 0.14, 0.037, steel);
            box(u, 0.214, seat, 0.176, 0.035, 0.16, ink);
            box(u, 0.317, seat + 0.082, 0.167, 0.195, 0.033, 0x1d2b37);
            if (random() < 0.54) {
              const jacket = random() < 0.5 ? 0x2e4155 : 0x151f2c;
              person(u, 0.35, seat - 0.026, 0.086, 0.128, 0.063, jacket);
              person(u, 0.496, seat - 0.053, 0.046, 0.057, 0.05, 0x76513f);
              person(u, 0.519, seat - 0.046, 0.05, 0.044, 0.052, ink);
              for (const dir of [-1, 1])
                person(
                  u + dir * 0.076,
                  0.34,
                  seat - 0.09,
                  0.024,
                  0.029,
                  0.094,
                  jacket,
                );
            }
          }
        }
      }
      for (const x of [-1.57, 1.57]) {
        box(x, 0.171, 0.12, 0.19, 0.184, 0.22, 0x57534c);
        for (let i = 0; i < 17; i++)
          box(
            x + (random() - 0.5) * 0.14,
            0.36 + random() * 0.16,
            0.12 + random() * 0.1,
            0.036,
            0.15 + random() * 0.19,
            0.043,
            i % 2 ? 0x426c54 : 0x295449,
            random() * 1.8 - 0.9,
          );
      }
      for (let j = 0; j < 20; j++)
        box((j - 9.5) * 0.182, floor + 0.14, 1.786, 0.012, 0.28, 0.014, edge);
      box(0, 0.363, 1.786, 3.68, 0.012, 0.016, edge);
      return mesh;
    });
    const roof = batch(90);
    roof.box(0, 0, 0, 3.81, 0.09, 3.7, ink);
    for (let i = 0; i < 36; i++)
      roof.box(-1.75 + i * 0.1, 0.072, 0, 0.053, 0.08, 3.52, steel);
    for (const x of [-1.33, 1.33]) {
      roof.box(x, 0.13, -0.65, 0.62, 0.22, 1.36, steel);
      for (let j = 0; j < 8; j++)
        roof.box(x, 0.25, -1.2 + j * 0.157, 0.57, 0.03, 0.095, ink);
    }
    const conduit = batch(32);
    for (const z of [-0.54, 0.54]) {
      conduit.box(0, 0.5, z, 0.052, 1, 0.052, z < 0 ? ice : gold);
      for (const x of [-1.67, 1.67])
        conduit.box(x, 0.5, z, 0.085, 1, 0.085, steel);
    }
    // Reflected curtain glass retracts into the spandrels, leaving
    // low balustrades and the light spilling out of each ceiling.
    const facade = new T.Mesh(
      new T.PlaneGeometry(3.76, 3.348),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          sky: { value: sky },
          accent: { value: new T.Color(accent) },
          reveal: { value: 0 },
          power: { value: 1 },
        },
        vertexShader: `varying vec2 pane;varying vec3 world;
      void main(){pane=uv;world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
        fragmentShader: `uniform sampler2D sky;
      uniform vec3 accent;
      uniform float reveal,power;
      varying vec2 pane;varying vec3 world;
      void main(){
        float y=fract(pane.y*3.);
        vec3 ray=normalize(world-cameraPosition);
        vec3 reflection=texture2D(sky,vec2(.5-ray.x,.54+ray.y*.56)).rgb;
        float window=1.-smoothstep(.98-.015,.98,y+.69*reveal);
        float seam=abs(fract(pane.x*16.)-.5);
        vec3 glass=mix(reflection*.8+vec3(.004,.012,.03),vec3(.013,.029,.045),smoothstep(.43,.5,seam));
        float illumination=exp(-abs(y-.81)*13.)*(.63+.37*cos(pane.x*18.85-3.14));
        float edge=exp(-abs(y-.025)*29.);
        float glow=illumination*.45+edge*.43;
        float opacity=window*(.83-.59*reveal);
        vec3 light=accent*glow*power;
        gl_FragColor=vec4(glass*power+light,clamp(opacity+glow*.84,0.,1.));
        #include <colorspace_fragment>
      }`,
      }),
    );
    scene.add(facade);
    return { side, levels, facade, roof: roof.mesh, conduit: conduit.mesh };
  });
  const bridge = batch(120);
  for (const z of [-0.48, 0.48]) {
    bridge.box(0, 0, z, 1.42, 0.09, 0.07, steel);
    bridge.box(0, 0.034, z, 1.42, 0.015, 0.075, gold);
    for (let i = 0; i < 11; i++)
      bridge.box(i * 0.13 - 0.65, 0.32, z, 0.018, 0.61, 0.022, 0x829caf);
    bridge.box(0, 0.63, z, 1.42, 0.025, 0.052, ice);
  }
  bridge.box(0, -0.04, 0, 1.4, 0.08, 0.96, steel);
  bridge.box(0, 0.66, 0, 1.4, 0.049, 1.04, steel);
  const focus = new T.Vector3(),
    target = new T.Vector3(),
    view = new T.Vector3();
  return {
    scene,
    dispose: () => windows.dispose(),
    draw(
      renderer: T.WebGLRenderer,
      width: number,
      height: number,
      mobile: boolean,
      open: number,
      index: number,
      blend: number,
    ) {
      target.set(index === 1 ? 1 : 0, index === 2 ? 1 : 0, index === 3 ? 1 : 0);
      focus.lerp(target, blend);
      const { x: left, y: right, z: shared } = focus;
      const side = right - left;
      const lift = 0.12 + 0.22 * open + shared * 1.08;
      for (const wing of wings) {
        const dim = wing.side < 0 ? right : left;
        const x = wing.side * (1.9 + 0.53 * open);
        wing.conduit.position.x = x;
        wing.conduit.scale.y = lift;
        wing.levels.forEach((level, i) => {
          level.position.set(x, lift + i * 1.116, 0);
          level.material.uniforms.power.value = 1 - 0.86 * dim - 0.76 * shared;
        });
        wing.facade.position.set(x, lift + 1.674, 1.86);
        wing.facade.material.uniforms.reveal.value = T.MathUtils.smoothstep(
          open,
          0.46,
          0.95,
        );
        wing.facade.material.uniforms.power.value =
          1 - 0.86 * dim - 0.76 * shared;
        wing.roof.position.set(x, lift + 3.32, 0);
      }
      bridge.mesh.position.y = lift + 1.116;
      base.mesh.material.uniforms.power.value = 1 + shared * 0.65;
      const aspect = width / height;
      const span =
        Math.max(mobile ? 21 : 9.6, (mobile ? 12.4 : 20.8) / aspect) *
        (1 - 0.39 * Math.abs(side) - 0.035 * shared);
      const distance = span / (2 * Math.tan((Math.PI * camera.fov) / 360));
      view.set(side * 2.39, 1.31 + 0.46 * Math.abs(side) - 0.54 * shared, 0);
      camera.position
        .set(0.38 - 0.61 * open + side * 0.13, 0.19 + 0.145 * shared, 0.98)
        .setLength(distance)
        .add(view);
      camera.lookAt(view);
      camera.setViewOffset(
        width,
        height,
        mobile ? 0 : -width * 0.204,
        mobile ? height * 0.176 : 0,
        width,
        height,
      );
      renderer.render(scene, camera);
      return focus.distanceToSquared(target) > 0.00001;
    },
  };
}
