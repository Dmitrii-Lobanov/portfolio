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
  const lit = bright ? 0.92 : 0.06 + random() * 0.12;
  for (let j = 0; j < rows; j++) {
    // Shared office floors and brighter street-facing retail levels.
    const floor =
      lit + (random() < 0.13 ? 0.57 : 0) + (j > rows * 0.78 ? 0.38 : 0);
    const intensity = 0.55 + random() * 0.35;
    let on = false;
    for (let i = 0; i < cols; i++) {
      const x = i * 14,
        y = j * 18;
      if (i === 0 || random() < 0.38) on = random() < floor;
      g.fillStyle = "#060d17ee";
      g.fillRect(x, y, 14, 18);
      g.clearRect(x + 1, y + 1, 11, 13);
      if (on) {
        const room = g.createLinearGradient(x, y, x, y + 18);
        room.addColorStop(0, "#ffefa9");
        room.addColorStop(0.24, "#ffb453");
        room.addColorStop(1, "#d4771a");
        g.globalAlpha = intensity + random() * 0.1;
        g.fillStyle = room;
        g.fillRect(x + 1, y + 1, 11, 13);
        g.fillStyle = "#291b21a8";
        g.fillRect(x + 2, y + 11 + random() * 3, random() * 10, 5);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = "#06122135";
        g.fillRect(x + 1, y + 1, 11, 13);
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
 // Narrow sky reflections graze the side elevations and upper panes.
 float sky=smoothstep(-.05,.24,ray.y);
 float ribbon=exp(-abs(ray.y-.16)*26.);
 float sheen=.5+.5*cos(13.*ray.x+6.*ray.z);
 vec3 glass=vec3(.002,.007,.017)+vec3(.014,.035,.075)*sky*sheen;
 glass+=vec3(.095,.16,.24)*edge+vec3(.09,.11,.14)*ribbon*(.1+edge);
 vec3 light=room.rgb*room.a*1.9;
 vec3 color=glass*(1.-room.a*.85)+light*(.74+.26*abs(outward.z));
 // A darkened foot anchors the building to its podium.
 color*=smoothstep(.0,.68,point.y);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
  });
  return { map, material };
}
