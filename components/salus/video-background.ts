import { salusMotion } from "./motion-config";
import { backgroundPlate } from "./video-background-plate";

/** Continue the native background in one colour pipeline, without keying or filtering artwork. */
export function createVideoBackground(canvas: HTMLCanvasElement, video: HTMLVideoElement, stage: HTMLElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const vertex = `attribute vec2 position; varying vec2 uv;
    void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
  const fragment = `precision highp float;
    varying vec2 uv;
    uniform sampler2D frame;
    uniform vec2 viewport;
    uniform vec4 stage;
    uniform vec4 crop;
    uniform vec3 plate[15];
    float extend(float p){
      float a=abs(p);
      if(a<=.85)return p;
      float e=exp(-2.*(a-.85)/.3);
      return sign(p)*(.85+.3*(1.-e)/(1.+e));
    }
    vec3 background(vec2 p){
      float x=extend(p.x*2.-1.),y=extend(p.y*2.-1.),xx=x*x,yy=y*y;
      return plate[0]+plate[1]*x+plate[2]*y+plate[3]*xx+plate[4]*x*y+plate[5]*yy
        +plate[6]*xx*x+plate[7]*xx*y+plate[8]*x*yy+plate[9]*yy*y
        +plate[10]*xx*xx+plate[11]*xx*x*y+plate[12]*xx*yy+plate[13]*x*yy*y+plate[14]*yy*yy;
    }
    void main(){
      vec2 pixel=vec2(uv.x,1.-uv.y)*viewport;
      vec2 local=(pixel-stage.xy)/stage.zw;
      vec2 p=(crop.xy+local*crop.zw)/vec2(1280.,720.);
      vec3 backdrop=background(p);
      if(local.x<0.||local.x>1.||local.y<0.||local.y>1.){gl_FragColor=vec4(backdrop/255.,1.);return;}
      vec3 original=texture2D(frame,vec2(p.x,1.-p.y)).rgb*255.;
      // Blend background fitting/compression noise across a soft border.
      // High-contrast artwork bypasses this blend, including moving bars.
      vec2 edge=min(local,1.-local)*crop.zw;
      float coverage=smoothstep(0.,32.,min(edge.x,edge.y));
      vec3 difference=abs(original-backdrop);
      float foreground=smoothstep(6.,12.,max(difference.r,max(difference.g,difference.b)));
      gl_FragColor=vec4(mix(backdrop,original,max(coverage,foreground))/255.,1.);
    }`;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); throw new Error("Video background shader could not compile"); }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram()!;
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Video background compositor could not link");
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.uniform3fv(gl.getUniformLocation(program, "plate[0]"), new Float32Array(backgroundPlate.flat()));
  gl.uniform1i(gl.getUniformLocation(program, "frame"), 0);
  const crop = salusMotion.videoFrame;
  gl.uniform4f(gl.getUniformLocation(program, "crop"), crop.x, crop.y, crop.width, crop.height);
  const viewport = gl.getUniformLocation(program, "viewport"), stageUniform = gl.getUniformLocation(program, "stage");
  gl.clearColor(191/255,186/255,174/255,1); gl.clear(gl.COLOR_BUFFER_BIT);
  return {
    draw() {
      if (video.readyState < 2 || !video.videoWidth) return;
      const width=canvas.clientWidth, height=canvas.clientHeight;
      if (canvas.width!==width || canvas.height!==height) { canvas.width=width; canvas.height=height; }
      const box=stage.getBoundingClientRect();
      gl.viewport(0,0,width,height);
      gl.useProgram(program);
      const canvasBox=canvas.getBoundingClientRect();
      gl.uniform2f(viewport,width,height); gl.uniform4f(stageUniform,box.left-canvasBox.left,box.top-canvasBox.top,box.width,box.height);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
      gl.drawArrays(gl.TRIANGLES,0,6);
    },
    destroy() { gl.deleteTexture(texture); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); },
  };
}
