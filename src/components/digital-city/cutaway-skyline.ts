import * as T from "three";
import { curtainWall } from "./glass";

// Distant offices use the waterfront's window generator. Reuse one atlas
// across the skyline and vary the crop on each facade.
export function skyline(scene: T.Scene, sky: T.Texture, random: () => number) {
  const windows = curtainWall(64, 72, false, random, { value: 0 });
  windows.material.dispose();
  windows.map.wrapS = windows.map.wrapT = T.RepeatWrapping;
  const horizon = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { sky: { value: sky } },
      depthWrite: false,
      vertexShader: `varying vec2 screen;
  void main(){screen=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `uniform sampler2D sky;
  varying vec2 screen;
  void main(){
   vec3 tint=texture2D(sky,vec2(screen.x,.48+max(0.,screen.y-.68)*1.25)).rgb;
   gl_FragColor=vec4(mix(vec3(.002,.01,.026),tint*.64,smoothstep(.15,.83,screen.y)),1.);
   #include <colorspace_fragment>
  }`,
    }),
  );
  horizon.frustumCulled = false;
  horizon.renderOrder = -2;
  scene.add(horizon);
  const towers = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.ShaderMaterial({
      uniforms: { windows: { value: windows.map } },
      vertexShader: `varying vec2 sheet;
 varying float shade;
 varying float depth;
 void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
   depth=-p.z;
   vec2 dim=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
   sheet=uv*dim*vec2(.064,.037)+instanceMatrix[3].xz;
   shade=.48+.45*normal.z;
   gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `uniform sampler2D windows;
 varying vec2 sheet;
 varying float shade;
 varying float depth;
 void main(){
   vec4 pane=texture2D(windows,sheet,1.);
   vec3 color=vec3(.009,.028,.056)*shade+pane.rgb*pane.a*shade*.36;
   float haze=smoothstep(22.,82.,depth);
   gl_FragColor=vec4(mix(color,vec3(.037,.069,.12),haze*.88),1.);
   #include <colorspace_fragment>
 }`,
    }),
    160,
  );
  towers.count = 0;
  for (let row = 0; row < 4; row++) {
    for (let i = -16; i <= 16; i++) {
      const w = 2 + random() * 3;
      const h = 9 + row * 1.7 + random() * 10;
      towers.setMatrixAt(
        towers.count++,
        new T.Matrix4()
          .makeScale(w, h + 38, w)
          .setPosition(
            i * 5 + random() * 2,
            h / 2 - 38,
            -11 - row * 12 - random() * 6,
          ),
      );
    }
  }
  scene.add(towers);
  return windows.map;
}
