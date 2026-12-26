/**
 * The light along the edge of a capture, from the app
 * (src/renderer/design/edgeLightRenderer.ts). A copy, because a change to the
 * app must not break this site, which is only built when docs/ changes.
 *
 * WebGL, with a 2D fallback that draws the same colors and the same tide.
 */
/** How far outside the box the outward light may reach, in CSS pixels. */
export const EDGE_LIGHT_MARGIN = 70;

const HUES = ["#FF3B6B", "#FF7A2E", "#FFB02E", "#2FC97A", "#14BBC4", "#2E8BFF", "#6C5CFF", "#D946E8"];
const PERIODS = [4.6, 5.7, 4.1, 6.2, 5.1, 4.4, 5.9, 4.9];
const PHASES = [0, 2.3, 4.4, 1.2, 3.5, 5.6, 0.7, 2.9];

const LINEAR_HUES = HUES.map((hex) =>
  [1, 3, 5].map((start) => Math.pow(parseInt(hex.slice(start, start + 2), 16) / 255, 2.2))
);

const VERTEX_SHADER = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 uRes; uniform vec4 uBox; uniform float uR; uniform float uIn; uniform float uOn; uniform float uK;
uniform vec4 uP[8]; uniform vec3 uC[8];
float box(vec2 p){vec2 q=abs(p-uBox.xy)-uBox.zw+uR;return length(max(q,0.))+min(max(q.x,q.y),0.)-uR;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/DPR;
 float d=box(p),e=1.;vec2 g=vec2(box(p+vec2(e,0.))-box(p-vec2(e,0.)),box(p+vec2(0.,e))-box(p-vec2(0.,e)));g/=max(length(g),1e-4);
 // Outward: the nearest point on the edge. Inward: right here, so corners have no seam.
 vec2 q=mix(p-g*d,p,uIn);
 // Depth inside, rounded where two sides meet.
 vec2 a=uBox.zw-abs(p-uBox.xy);float sk=clamp(min(uBox.z,uBox.w)*.15,6.,18.),hk=max(sk-abs(a.x-a.y),0.)/sk,di=min(a.x,a.y)-hk*hk*sk*.2;
 // Most of the canvas is out of reach of the light.
 float D=mix(d,-d,uIn),o=max(mix(d,di,uIn),0.);
 if(o>=69.||D<=mix(-2.2,-.6,uIn)){gl_FragColor=vec4(0.);return;}
 // Which colors are here, and how high the tide stands at this place.
 vec3 c=vec3(0.);float w=0.,h=0.,s=0.;
 for(int i=0;i<8;i++){vec2 v=q-uP[i].xy;float x=exp(-dot(v,v)/(uK*uK));float y=pow(x*(.35+uP[i].z),1.55);c+=uC[i]*y;w+=y;float z=exp(-dot(v,v)/(uK*uK*1.55));h+=z*uP[i].z;s+=z;}
 c/=w+1e-6;h=smoothstep(.06,.84,h/(s+1e-4))*uOn;
 float r=mix(1.2,mix(16.5,clamp(min(uBox.z,uBox.w)*.094,4.,11.5),uIn),h*h*(1.6-.6*h));
 float line=exp(-d*d/1.4)*(.30+.62*h),body=exp(-o/(r*.42))*(.16+.66*h),air=exp(-o*o/(r*r*4.4))*.36*h;
 float al=(1.-exp(-(line+body+air)*1.35))*mix(smoothstep(-2.2,-.4,D),smoothstep(-.6,.3,D),uIn)*(1.-smoothstep(50.,69.,o))*smoothstep(0.,.22,uOn);
 vec3 k=pow(mix(c,vec3(1.),line*.10*h),vec3(1./2.2));
 gl_FragColor=vec4(k*al,al);
}`;

export interface EdgeLightOptions {
  canvas: HTMLCanvasElement;
  /** The size of what is lit, in CSS pixels. */
  box: { w: number; h: number };
  /** Light falls into the box instead of out of it. */
  inside?: boolean;
  radius?: number;
}

type Point = [number, number];

interface Hue {
  /** Where on the edge, 0..1 clockwise from the top left. */
  at: number;
  /** How strongly it shines now. */
  level: number;
}

export class EdgeLight {
  private readonly canvas: HTMLCanvasElement;
  private readonly inside: boolean;
  private readonly margin: number;
  private readonly radius: number;
  private readonly dpr = Math.min(2, window.devicePixelRatio || 1);
  private readonly gl: WebGLRenderingContext | null;
  private readonly plain: CanvasRenderingContext2D | null;
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};
  private readonly hues: Hue[] = HUES.map((_, index) => ({ at: index / 8, level: 0 }));
  private buffer: HTMLCanvasElement | null = null;
  private box: { w: number; h: number };
  private time = 0;
  private want = 0;
  private level = 0;
  private on = 0;

  constructor({ canvas, box, inside = false, radius = 6 }: EdgeLightOptions) {
    this.canvas = canvas;
    this.inside = inside;
    this.margin = inside ? 0 : EDGE_LIGHT_MARGIN;
    this.radius = radius;
    this.box = box;
    this.resize(box);
    this.gl = this.setup();
    this.plain = this.gl ? null : canvas.getContext("2d");
  }

  resize(box: { w: number; h: number }): void {
    this.box = box;
    const around = this.margin * 2;
    this.canvas.width = Math.max(1, Math.round((box.w + around) * this.dpr));
    this.canvas.height = Math.max(1, Math.round((box.h + around) * this.dpr));
  }

  /** Rises to full in 0.9s. */
  start(): void {
    this.want = 1;
  }

  /** Falls to nothing in 0.6s. */
  finish(): void {
    this.want = 0;
  }

  get isDark(): boolean {
    return this.want === 0 && this.level === 0;
  }

  /** Releases the GL context at once: browsers keep only a few of them. */
  dispose(): void {
    // A canvas keeps its context for life, so one that is still in the page
    // (a new light takes over) must not lose it.
    setTimeout(() => {
      if (!this.canvas.isConnected) this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    });
  }

  step(seconds: number): void {
    // In small steps, so a slow frame lands where a fast one would.
    const steps = Math.max(1, Math.ceil(seconds * 90));
    for (let index = 0; index < steps; index++) this.advance(seconds / steps);
  }

  private advance(dt: number): void {
    const time = (this.time += dt);
    this.level = Math.max(0, Math.min(1, this.level + (this.want ? dt / 0.9 : -dt / 0.6)));
    this.on = this.level * this.level * (3 - 2 * this.level);
    // A shared slow swell, and every color a little ahead of or behind it.
    const sea = 0.5 + 0.5 * Math.sin((time * 6.283) / 5.4 - 1.2);
    this.hues.forEach((hue, index) => {
      const own = 0.5 + 0.5 * Math.sin((time * 6.283) / PERIODS[index] + PHASES[index]);
      const swell = 0.34 * sea + 0.66 * own;
      hue.level = swell * swell * (3 - 2 * swell);
      hue.at = index / 8 + 0.06 + 0.016 * Math.sin(time * 0.37 + PHASES[index]);
    });
  }

  draw(): void {
    const { w, h } = this.box;
    const reach = Math.max(44, Math.min(150, (w + h) * 0.15));
    if (!this.gl) {
      this.drawPlain(reach);
      return;
    }
    const { gl, uniforms, margin } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(uniforms.uRes, this.canvas.width, this.canvas.height);
    gl.uniform4f(uniforms.uBox, margin + w / 2, margin + h / 2, w / 2, h / 2);
    gl.uniform1f(uniforms.uR, this.radius);
    gl.uniform1f(uniforms.uIn, this.inside ? 1 : 0);
    gl.uniform1f(uniforms.uOn, this.on);
    gl.uniform1f(uniforms.uK, reach);
    gl.uniform4fv(
      uniforms.uP,
      this.hues.flatMap(({ at, level }) => {
        const [x, y] = this.pointAt(at);
        return [x + margin, y + margin, level, 0];
      })
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private setup(): WebGLRenderingContext | null {
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = this.canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    } catch {
      return null;
    }
    if (!gl) return null;
    const context = gl;
    const program = context.createProgram();
    const attach = (type: number, source: string) => {
      const shader = context.createShader(type);
      if (!shader || !program) return;
      context.shaderSource(shader, source);
      context.compileShader(shader);
      context.attachShader(program, shader);
    };
    attach(context.VERTEX_SHADER, VERTEX_SHADER);
    attach(context.FRAGMENT_SHADER, FRAGMENT_SHADER.replace("DPR", this.dpr.toFixed(4)));
    if (!program) return null;
    context.linkProgram(program);
    // A canvas keeps the first context it gave out, so there is no 2D fallback past this point.
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      console.error("Edge light:", context.getProgramInfoLog(program));
      return context;
    }
    context.useProgram(program);
    context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
    const position = context.getAttribLocation(program, "a");
    context.enableVertexAttribArray(position);
    context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
    for (const name of ["uRes", "uBox", "uR", "uIn", "uOn", "uK", "uP", "uC"]) {
      this.uniforms[name] = context.getUniformLocation(program, name);
    }
    context.uniform3fv(this.uniforms.uC, LINEAR_HUES.flat());
    return context;
  }

  /** The place `at` of the way around the edge, clockwise from the top left. */
  private pointAt(at: number): Point {
    const { w, h } = this.box;
    let along = (((at % 1) + 1) % 1) * 2 * (w + h);
    if (along < w) return [along, 0];
    along -= w;
    if (along < h) return [w, along];
    along -= h;
    if (along < w) return [w - along, h];
    return [0, h - (along - w)];
  }

  private drawPlain(reach: number): void {
    const { plain: target, margin, dpr } = this;
    if (!target) return;
    const { w, h } = this.box;
    const { width, height } = this.canvas;
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.clearRect(0, 0, width, height);
    if (this.on < 0.01) return;

    const buffer = (this.buffer ??= document.createElement("canvas"));
    buffer.width = width;
    buffer.height = height;
    const glow = buffer.getContext("2d");
    if (!glow) return;

    const count = 120;
    const places = this.hues.map(({ at }) => this.pointAt(at));
    const segments = Array.from({ length: count }, (_, index) => {
      const [x, y] = this.pointAt((index + 0.5) / count);
      const mixed = [0, 0, 0];
      let weight = 0;
      let tide = 0;
      let near = 0;
      places.forEach(([px, py], hue) => {
        const closeness = Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (reach * reach));
        const share = Math.pow(closeness * (0.35 + this.hues[hue].level), 1.55);
        weight += share;
        near += closeness;
        tide += closeness * this.hues[hue].level;
        LINEAR_HUES[hue].forEach((channel, position) => {
          mixed[position] += channel * share;
        });
      });
      const level = Math.min(1, Math.max(0, (tide / (near + 1e-4) - 0.06) / 0.78));
      const color = mixed.map((channel) => Math.round(255 * Math.pow(channel / (weight + 1e-6), 1 / 2.2)));
      return { index, color: `rgb(${color.join(",")})`, level: level * level * (3 - 2 * level) * this.on };
    });

    const place = (context: CanvasRenderingContext2D) =>
      context.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr);
    const trace = (
      context: CanvasRenderingContext2D,
      size: (level: number) => number,
      alpha: (level: number) => number
    ) => {
      place(context);
      segments.forEach(({ index, color, level }) => {
        context.strokeStyle = color;
        context.lineWidth = size(level);
        context.globalAlpha = alpha(level);
        context.beginPath();
        context.moveTo(...this.pointAt(index / count));
        context.lineTo(...this.pointAt((index + 1) / count - 1e-6));
        context.stroke();
      });
    };

    const scale = this.inside ? 0.6 : 1;
    trace(glow, (level) => (4 + 26 * level) * scale, (level) => this.on * (0.2 + 0.8 * level));
    target.save();
    place(target);
    target.beginPath();
    if (!this.inside) target.rect(-margin, -margin, w + margin * 2, h + margin * 2);
    target.roundRect(0, 0, w, h, this.radius);
    target.clip("evenodd");
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.filter = `blur(${10 * scale * dpr}px)`;
    target.drawImage(buffer, 0, 0);
    target.filter = "none";
    trace(target, () => 2.4, (level) => this.on * (0.4 + 0.5 * level));
    target.restore();
  }
}
