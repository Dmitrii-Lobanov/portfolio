import * as T from "three";

// The RGB channels hold interior light. Alpha controls the glass tint, so
// dark offices can reflect the sky without dimming the illuminated floors.
export function curtainWall(
  rows: number,
  cols: number,
  bright: boolean,
  random: () => number,
  elapsed: T.IUniform<number>,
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
        room.addColorStop(1, "#ad591f");
        g.globalAlpha = intensity + random() * 0.1;
        g.fillStyle = room;
        g.fillRect(x + 1, y + 1, 11, 13);
        g.fillStyle = "#fff4c2";
        g.fillRect(x + 2, y + 2, 8, 1);
        g.fillStyle = "#291b21a8";
        g.fillRect(x + 2, y + 11 + random() * 3, random() * 10, 5);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = (i + j * 7) % 11 < 3 ? "#14354f45" : "#06122135";
        g.fillRect(x + 1, y + 1, 11, 13);
      }
    }
  }
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new T.ShaderMaterial({
    uniforms: {
      windows: { value: map },
      elapsed,
      grid: { value: new T.Vector2(cols, rows) },
      office: { value: bright ? 0 : 1 },
    },
    vertexShader: `
 #include <common>
 varying vec2 pane;
 varying vec2 building;
 varying vec3 point;
 varying vec3 outward;
 void main(){
 pane=uv;
 building=modelMatrix[3].xz+modelMatrix[3].y*vec2(.17,.53)+normal.xz*17.;
 point=(modelMatrix*vec4(position,1.)).xyz;
 outward=normalize(transformDirectionByInverseViewMatrix(normalMatrix*normal,viewMatrix));
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`,
    fragmentShader: `
 uniform sampler2D windows;
 uniform float elapsed, office;
 uniform vec2 grid;
 float hash(vec2 cell){
   vec3 p=fract(cell.xyx*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 varying vec2 pane;
 varying vec2 building;
 varying vec3 point;
 varying vec3 outward;
 void main(){
 vec3 eye=normalize(cameraPosition-point);
 vec3 ray=reflect(-eye,outward);
 vec4 room=texture2D(windows,pane);
 float edge=pow(max(0.,1.-abs(dot(eye,outward))),3.);
 // Narrow sky reflections graze the side elevations and upper panes.
 float sky=smoothstep(-.05,.24,ray.y);
 float ribbon=exp(-abs(ray.y-.16)*26.);
 float sheen=.5+.5*cos(13.*ray.x+6.*ray.z);
 vec3 glass=vec3(.002,.007,.017)+vec3(.014,.035,.075)*sky*sheen;
 glass+=vec3(.095,.16,.24)*edge+vec3(.09,.11,.14)*ribbon*(.1+edge);
 // Narrow bands of reflected twilight vary across the glazing as the camera turns.
 float sunset=exp(-abs(ray.y-.045)*24.);
 float stripe=pow(.5+.5*sin(18.*ray.x+11.*ray.z),6.);
 glass+=vec3(.035,.088,.155)*(.15+.85*stripe)*(.32+sky);
 glass+=vec3(.075,.036,.023)*sunset*(.24+sheen);
 // Small suites share a schedule. Keep the retail floors illuminated.
 vec2 suite=floor(pane*grid/vec2(2.,1.));
 vec2 origin=floor(building*32.+.5);
 float seed=hash(suite+origin);
 float cycle=elapsed/(25.+seed*21.)+hash(suite+origin+53.);
 float occupied=smoothstep(-.36,.26,cos(cycle*6.283185));
 float switching=office*step(.23,suite.y/grid.y)*step(.65,seed);
 float power=mix(1.,occupied,switching);
 vec3 light=room.rgb*room.a*1.9*power;
 vec3 color=glass*(1.-room.a*.85*mix(1.,power,smoothstep(.03,.12,room.r)))+light*(.74+.26*abs(outward.z));
 // Sample broader mip levels to spread warm light across the mullions.
 vec4 halo=texture2D(windows,pane,2.4);
 color+=halo.rgb*halo.a*vec3(.32,.23,.14)*power;
 if(abs(outward.y)>.9)color=vec3(.018,.035,.056);
 // A darkened foot anchors the building to its podium.
 color*=smoothstep(.0,.68,point.y);
 float haze=smoothstep(18.,112.,distance(cameraPosition,point));
 float low=1.-smoothstep(0.,13.,point.y);
 color=mix(color,vec3(.053,.102,.19),haze*(.13+.19*low));
 gl_FragColor=vec4(color,1.);
 #ifdef ARRIVAL
 if(point.z>.30 && abs(point.x-.5)<.59 && abs(point.y-4.2)<.415) discard;
 #endif
 #include <colorspace_fragment>
 }`,
  });
  return { map, material };
}
