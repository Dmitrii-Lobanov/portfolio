import * as T from "three";
import { application } from "./application";
import { skyline } from "./cutaway-skyline";
import { workstation } from "./workstation";

export function cutaway(sky: T.Texture, russian: boolean) {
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
  const desk = workstation(russian);
  let passage: ReturnType<typeof application> | undefined;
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
      const office = side < 0 && level === 2;
      if (office) {
        desk.room.position.set(0, 0.31, -0.68);
        mesh.add(desk.room);
        for (let i = -3; i <= 3; i++) {
          box(i * 0.54 + 0.24, 0.53, -1.62, 0.023, 0.96, 0.04, steel);
          box(i * 0.54 + 0.25, 0.53, -1.595, 0.004, 0.96, 0.01, edge);
        }
        box(0, 0.17, -1.62, 3.7, 0.18, 0.08, ink);
        for (const x of [-0.54, 0.54]) {
          box(x, 0.52, -0.65, 0.014, 0.87, 0.018, steel);
          box(x, 0.52, 0.22, 0.014, 0.87, 0.018, steel);
          const glass = new T.Mesh(
            new T.PlaneGeometry(0.87, 0.86),
            new T.MeshBasicMaterial({
              color: 0x9bdcff,
              transparent: true,
              opacity: 0.085,
              depthWrite: false,
              side: T.DoubleSide,
            }),
          );
          glass.rotation.y = Math.PI / 2;
          glass.position.set(x, 0.52, -0.215);
          mesh.add(glass);
        }
      }
      if (!office) box(0, 0.52, -1.65, 3.7, 0.96, 0.08, 0x233349);
      for (let i = 0; i < 18; i++) {
        const x = (i - 8.5) * 0.202;
        if (!office)
          box(
            x,
            0.53,
            -1.598,
            0.185,
            0.84,
            0.026,
            random() < 0.22 ? 0xb37c51 : 0x39556f,
          );
        if (!office) box(x, 0.53, -1.572, 0.012, 0.9, 0.025, ink);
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
          if (office && (x === 0 || (z < 0 && Math.abs(x) < 1))) continue;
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
  // The bridge meets the finished floor on each side. Its illuminated
  // handrails lead from operations to self-service as the camera crosses.
  const bridge = batch(160);
  for (const z of [-0.48, 0.48]) {
    bridge.box(0, 0, z, 1.42, 0.09, 0.07, steel);
    bridge.box(0, 0.65, z, 1.42, 0.045, 0.052, edge);
    for (const side of [-1, 1]) {
      bridge.box(side * 0.54, 0.32, z, 0.045, 0.63, 0.054, steel);
      bridge.box(
        side * 0.54,
        0.32,
        z + 0.029,
        0.012,
        0.59,
        0.008,
        side < 0 ? gold : ice,
      );
    }
    for (let i = -3; i <= 3; i++)
      bridge.box(i * 0.13, 0.32, z, 0.012, 0.61, 0.018, 0x829caf);
  }
  bridge.box(0, -0.04, 0, 1.4, 0.08, 0.96, steel);
  bridge.box(0, 0.66, 0, 1.4, 0.049, 1.04, steel);
  for (let i = -5; i <= 5; i++) {
    bridge.box(i * 0.105, 0.01, 0, 0.099, 0.009, 0.91, 0x496078);
    bridge.box(i * 0.105, 0.62, 0, 0.016, 0.018, 0.88, 0x8c979e);
  }
  const glazing = new T.Mesh(
    new T.PlaneGeometry(1.12, 0.66),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { crossing: { value: 0 }, travel: { value: 0 } },
      vertexShader: `varying vec2 pane;
    void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 pane;
    uniform float crossing,travel;
    void main(){
      float x=pane.x;
      float y=min(pane.y,1.-pane.y);
      vec3 signal=mix(vec3(1.,.38,.065),vec3(.18,.67,1.),smoothstep(.26,.74,x));
      float beam=exp(-abs(x-travel)*13.)*crossing;
      float rail=abs(y-.07);
      float halo=exp(-rail*22.);
      vec3 reflection=vec3(.055,.105,.17)*(.68+.32*cos(x*17.+pane.y*4.));
      vec3 color=reflection+signal*halo*(.86+beam*3.)+vec3(1.,.9,.64)*beam*halo;
      gl_FragColor=vec4(color,min(1.,.23+halo+beam*.27));
      #include <colorspace_fragment>
    }`,
    }),
  );
  glazing.position.set(0, 0.33, 0.495);
  bridge.mesh.add(glazing);
  // Five service bays feed the same two risers. The exposed deck stays
  // attached to the tower shafts while the offices and bridge lift together.
  const services = batch(180);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.78;
    services.box(x, 0.13, 0, 1.36, 0.18, 0.59, ink);
    services.box(x, 0.23, 0, 1.26, 0.023, 0.49, steel);
    for (let j = -5; j <= 5; j++)
      services.box(x + j * 0.1, 0.25, 0, 0.05, 0.024, 0.39, 0x69819a);
    for (const side of [-1, 1]) {
      const color = side < 0 ? ice : gold;
      services.box(x, 0.14, side * 0.4, 0.043, 0.036, 0.3, color);
      services.box(x, 0.093, side * 0.54, 0.045, 0.12, 0.045, color);
      services.box(x, 0.224, side * 0.3, 1.22, 0.016, 0.018, color);
    }
  }
  const anchor = new T.Vector3();
  const view = new T.Vector3();
  return {
    scene,
    dispose: () => {
      passage?.scene.traverse((item) => {
        if (item instanceof T.Mesh) {
          item.geometry.dispose();
          if (item.material.map !== desk.screen) item.material.map?.dispose();
          item.material.dispose();
          if (item instanceof T.InstancedMesh) item.dispose();
        }
      });
      windows.dispose();
      desk.dispose();
    },
    draw(
      renderer: T.WebGLRenderer,
      width: number,
      height: number,
      mobile: boolean,
      open: number,
      pose: number,
      requests: readonly number[],
      allowed: boolean,
      elapsed: number,
    ) {
      const chapter = Math.min(3, pose);
      const entry = Math.min(1, pose - chapter);
      const focus = T.MathUtils.smoothstep(pose, 4, 4.42);
      // The display covers the viewport at the cut, even in portrait.
      const screenDistance = Math.min(0.195, (0.37 * height) / width);
      if (pose >= 4.42) {
        passage ??= application(desk.screen, russian);
        passage.draw(
          renderer,
          width,
          height,
          mobile,
          Math.min(1, (pose - 4.42) / 0.58),
          screenDistance * 10,
          Math.max(0, pose - 5),
          requests,
          allowed,
          elapsed,
        );
        return anchor;
      }
      // Interpolate adjacent poses, including the return journey.
      const weight = (stop: number) =>
        Math.max(0, 1 - Math.abs(chapter - stop));
      const left = weight(1),
        right = weight(2),
        shared = weight(3);
      const side = right - left;
      const smooth = T.MathUtils.smoothstep;
      const travel = T.MathUtils.clamp(chapter - 1, 0, 1);
      const crossing = Math.sin(Math.PI * travel) ** 2;
      const separation = smooth(shared, 0.18, 0.93);
      desk.notify(smooth(entry, 0.86, 0.97) * (1 - smooth(focus, 0.38, 0.99)));
      const rise = smooth(entry, 0, 0.55);
      const lift = 0.12 + 0.22 * open + separation * 1.37;
      const wingCenter = 1.9 + 0.53 * open;
      services.mesh.material.uniforms.power.value = 0.18 + separation * 1.45;
      for (const wing of wings) {
        const dim = wing.side < 0 ? right : left;
        const x = wing.side * wingCenter;
        wing.conduit.position.x = x;
        wing.conduit.scale.y = lift;
        wing.levels.forEach((level, i) => {
          level.position.set(x, lift + i * 1.116, 0);
          level.material.uniforms.power.value =
            1 -
            0.86 * dim -
            0.76 * separation +
            (wing.side < 0 && i === 2 ? 0.76 * rise : 0);
        });
        wing.facade.position.set(x, lift + 1.674, 1.86);
        wing.facade.material.uniforms.reveal.value = T.MathUtils.smoothstep(
          open,
          0.46,
          0.95,
        );
        wing.facade.material.uniforms.power.value =
          1 - 0.86 * dim - 0.76 * separation;
        wing.roof.position.set(x, lift + 3.32, 0);
      }
      bridge.mesh.position.y = lift + 1.116 + 0.078;
      // Scale from the actual inner slab edges throughout the opening.
      bridge.mesh.scale.x = (wingCenter - 1.88) / (2.43 - 1.88);
      glazing.material.uniforms.crossing.value = crossing;
      glazing.material.uniforms.travel.value = travel;
      base.mesh.material.uniforms.power.value = 1 + separation * 0.48;

      // Track the middle floor between wings, then descend to the shared
      // deck. Keep the optical axis square to the bridge at mid-crossing.
      const aspect = width / height;
      const framing = Math.max(
        mobile ? 21 : 9.6,
        (mobile ? 12.4 : 20.8) / aspect,
      );
      const approach = left + right;
      const span =
        framing *
        (1 -
          0.39 * approach -
          (mobile ? 0.21 : 0.27) * crossing -
          0.035 * shared);
      camera.fov = 32;
      const distance = span / (2 * Math.tan((Math.PI * camera.fov) / 360));
      const descent = smooth(shared, 0, 0.76);
      view.set(
        side * 2.39,
        1.31 + 0.46 * approach - 0.42 * descent + 0.24 * separation,
        0,
      );
      camera.position
        .set(
          (0.38 - 0.61 * open + side * 0.13) * (1 - crossing) + 0.33 * shared,
          0.19 - 0.166 * crossing - 0.1 * descent + 0.31 * separation,
          0.98,
        )
        .setLength(distance)
        .add(view);
      // Rise to the top floor before crossing the balustrade. Slow down
      // over the last metre so the desk stays in frame on the return trip.
      if (entry > 0) {
        const floor = lift + 2 * 1.116;
        const align = smooth(entry, 0, 0.62);
        const z = camera.position.z;
        camera.fov += mobile ? 16 * smooth(entry, 0.35, 0.85) : 0;
        const end = Math.max(0.29, (mobile ? 0.77 : 1.88) / aspect - 0.68);
        const dolly = smooth(entry, 0.04, 1);
        camera.position.x =
          T.MathUtils.lerp(camera.position.x, -wingCenter, align) -
          0.095 * entry;
        camera.position.y =
          T.MathUtils.lerp(camera.position.y, floor + 0.64, align) -
          0.041 * entry;
        camera.position.z = T.MathUtils.lerp(z, end, 1 - (1 - dolly) ** 2);
        view.lerp(anchor.set(-wingCenter, floor + 0.426, -0.68), rise);
      }
      camera.near = T.MathUtils.lerp(0.1, 0.01, focus);
      if (focus > 0) {
        camera.fov = T.MathUtils.lerp(camera.fov, 48, focus);
        const center = anchor.set(
          -wingCenter,
          lift + 2 * 1.116 + 0.31 + 0.167,
          -0.68 + 0.0082,
        );
        view.lerp(center, focus);
        camera.position.lerp(center, focus);
        camera.position.z += screenDistance * focus;
      }
      camera.lookAt(view);
      camera.setViewOffset(
        width,
        height,
        mobile ? 0 : -width * (0.204 - 0.022 * rise) * (1 - focus),
        mobile ? height * 0.176 * (1 - focus) : 0,
        width,
        height,
      );
      renderer.render(scene, camera);
      // The bridge, each middle office and the central service bay.
      return anchor
        .set(side * wingCenter, shared ? 0.25 : lift + 1.55, 0)
        .project(camera);
    },
  };
}
