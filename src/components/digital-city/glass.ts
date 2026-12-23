import * as T from "three";

// The RGB channels hold interior light. Alpha controls the glass tint, so
// dark offices can reflect the sky without dimming the illuminated floors.
export function curtainWall(
  rows: number,
  cols: number,
  bright: boolean,
  random: () => number,
) {
  const sheet = document.createElement("canvas");
  sheet.width = cols * 14;
  sheet.height = rows * 18;
  const g = sheet.getContext("2d");
  if (!g) throw new Error("Missing texture context");
  const lit = bright ? 0.92 : 0.11 + random() * 0.2;
  for (let j = 0; j < rows; j++) {
    const floor = lit + (random() - 0.5) * 0.24 + (j > rows * 0.83 ? 0.22 : 0);
    let on = false;
    for (let i = 0; i < cols; i++) {
      const x = i * 14,
        y = j * 18;
      if (i === 0 || random() < 0.57) on = random() < floor;
      g.fillStyle = "#101b29ee";
      g.fillRect(x, y, 14, 18);
      g.clearRect(x + 1, y + 1, 13, 16);
      if (on) {
        const room = g.createLinearGradient(x, y, x, y + 18);
        room.addColorStop(0, "#ffefa9");
        room.addColorStop(0.24, "#ffb453");
        room.addColorStop(1, "#b64c15");
        g.globalAlpha = 0.38 + random() * 0.62;
        g.fillStyle = room;
        g.fillRect(x + 1, y + 1, 13, 16);
        g.fillStyle = "#291b21a8";
        g.fillRect(x + 2, y + 11 + random() * 3, random() * 10, 5);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = "#0a17253a";
        g.fillRect(x + 1, y + 1, 13, 16);
      }
    }
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new T.ShaderMaterial({
    uniforms: { windows: { value: map } },
    vertexShader: `
 varying vec2 pane;
 varying vec3 point;
 varying vec3 outward;
 void main(){
 pane=uv;
 point=(modelMatrix*vec4(position,1.)).xyz;
 outward=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`,
    fragmentShader: `
 uniform sampler2D windows;
 varying vec2 pane;
 varying vec3 point;
 varying vec3 outward;
 void main(){
 vec3 eye=normalize(cameraPosition-point);
 vec3 ray=reflect(-eye,outward);
 vec4 room=texture2D(windows,pane);
 float edge=pow(1.-abs(dot(eye,outward)),3.);
 float sky=smoothstep(-.16,.22,ray.y);
 float ribbon=pow(max(0.,1.-abs(ray.y-.025)*13.),2.);
 float sheen=.68+.32*sin(7.*ray.x+3.*ray.z);
 vec3 glass=mix(vec3(.002,.009,.023),vec3(.058,.136,.235),sky)*sheen;
 glass+=vec3(.16,.077,.054)*ribbon+vec3(.043,.092,.14)*edge;
 vec3 light=room.rgb*room.a*1.65;
 float facing=.68+.32*abs(outward.z);
 vec3 color=glass*(1.-room.a*.82)+light*facing;
 color+=vec3(.025,.037,.057)*pow(abs(dot(eye,outward)),8.);
 // A darkened foot anchors the building to its podium.
 color*=smoothstep(.0,.68,point.y);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
  });
  return { map, material };
}
