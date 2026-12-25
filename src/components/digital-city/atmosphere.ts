import * as T from "three";

// Paint depth layers once. The last band meets the far edge of the water plane.
export function twilight(random: () => number) {
  const sky = document.createElement("canvas");
  const width = 2048;
  sky.width = width;
  sky.height = 1024;
  const ctx = sky.getContext("2d");
  if (!ctx) throw new Error("Missing texture context");
  const gradient = ctx.createLinearGradient(0, 0, 0, 520);
  for (const [stop, color] of [
    [0, "#050e28"],
    [0.38, "#173961"],
    [0.59, "#59698f"],
    [0.685, "#c07e91"],
    [0.735, "#ffab82"],
    [1, "#193454"],
  ] as const)
    gradient.addColorStop(stop, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, 1024);
  // Soft horizontal clouds and banks of fog between the ridges.
  function mist(y: number, spread: number, color: string) {
    if (!ctx) return;
    ctx.save();
    ctx.scale(1, 0.17);
    for (let i = 0; i < 110; i++) {
      const x = random() * width,
        cy = (y + (random() - 0.5) * spread) / 0.17;
      const cloud = ctx.createRadialGradient(
        x,
        cy,
        0,
        x,
        cy,
        40 + random() * 260,
      );
      cloud.addColorStop(0, color);
      cloud.addColorStop(1, "transparent");
      ctx.fillStyle = cloud;
      ctx.fillRect(x - 300, cy - 300, 600, 600);
    }
    ctx.restore();
  }
  mist(270, 210, "#0a1f3d37");
  mist(338, 65, "#ffb49a1f");
  for (let layer = 0; layer < 4; layer++) {
    const heights = new Float32Array(width);
    // Successively finer ridgelines avoid a repeating sinusoidal horizon.
    for (let scale = 512; scale >= 4; scale /= 2) {
      let left = random() - 0.5;
      for (let x = 0; x < width; x += scale) {
        const right = random() - 0.5;
        for (let j = 0; j < scale; j++)
          heights[x + j] +=
            (left + ((right - left) * j) / scale) * scale ** 0.65;
        left = right;
      }
    }
    ctx.beginPath();
    ctx.moveTo(0, 600);
    for (let x = 0; x < width; x++)
      ctx.lineTo(x, 386 + layer * 25 + heights[x] * (1 - layer * 0.18));
    ctx.lineTo(width, 600);
    ctx.fillStyle = ["#334969", "#263d5a", "#172f4a", "#10253e"][layer];
    ctx.filter = "blur(6px)";
    ctx.fill();
    ctx.filter = "none";
    mist(396 + layer * 26, 65, "#729acc30");
  }
  const map = new T.CanvasTexture(sky);
  map.colorSpace = T.SRGBColorSpace;
  // Reuse a tile of random values at multiple scales. The GPU drifts the
  // layers independently without repainting the mountain texture.
  const pixels = Uint8Array.from({ length: 256 * 256 }, () => random() * 256);
  const grain = new T.DataTexture(pixels, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.minFilter = grain.magFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const uniforms = {
    ridge: { value: map },
    grain: { value: grain },
    elapsed: { value: 0 },
    horizon: { value: 0 },
    viewport: { value: new T.Vector2() },
    skyScale: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    vertexShader: `
      varying vec2 screen;
      void main(){
        screen=uv;
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader: `
      varying vec2 screen;
      uniform sampler2D ridge, grain;
      uniform float elapsed, horizon, skyScale;
      uniform vec2 viewport;
      float field(vec2 p){
        vec2 f=fract(p);
        return texture2D(grain,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
      }
      float cloud(vec2 p){
        float shape=.52*field(p)+.26*field(p*2.08);
        return shape+.14*field(p*4.31)+.08*field(p*8.6);
      }
      void main(){
        float height=(screen.y-horizon)*skyScale;
        vec2 p=vec2((screen.x-.5)*viewport.x/viewport.y,height);
        vec3 sky=texture2D(ridge,vec2(screen.x,.48+height)).rgb;
        float t=elapsed;
        vec2 wind=vec2(.004*t,0.);
        float high=cloud((p-wind)*vec2(4.,26.)+27.);
        float low=cloud((p-1.9*wind)*vec2(6.,35.)+high*.72+63.);
        float cover=smoothstep(.35,.76,low*.68+high*.32);
        float air=smoothstep(.125,.205,height);
        float rim=exp(-abs(height-.19)*15.);
        vec3 shade=vec3(.007,.018,.052)+vec3(.14,.051,.056)*rim;
        sky=mix(sky,shade,air*cover*.85);
        sky+=vec3(.23,.079,.034)*rim*air*high*(1.-cover);
        // A sparse field of pinpoints fades into the haze and behind clouds.
        vec2 grid=p*vec2(1.,1./skyScale)*viewport.y/31.;
        vec2 cell=floor(grid);
        float seed=field(cell+91.);
        vec2 center=.1+.8*vec2(field(cell),field(cell+36.));
        float r=length(fract(grid)-center)*31.;
        float star=exp(-r*r*1.65)+.08*exp(-r*r*.19);
        float pulse=.86+.14*sin(t*(.4+seed*.5)+seed*193.);
        sky+=vec3(.72,.84,1.)*star*smoothstep(.61,.99,seed)*pulse
          *smoothstep(.19,.35,height)*(1.-cover*.94);
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
  });
  const skyMesh = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  skyMesh.frustumCulled = false;
  // Draw at far depth after opaque geometry to skip covered sky fragments.
  skyMesh.renderOrder = 10;
  return { skyMesh, uniforms, map, grain };
}
