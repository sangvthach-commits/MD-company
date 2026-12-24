// Vẽ robot lên một vùng vẽ WebGL2. Chạy được cả ở luồng nền lẫn luồng chính.
import { choBienDich } from './bien-dich.js';
import { boPhan, tuThe } from './bo-phan.js';
import { mayQuay } from './canh.js';
import { dich, nhan, xoayZ } from './ma-tran.js';

const DINH = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 m;
uniform mat4 V,M;out vec3 N,W;out vec4 C;
void main(){vec4 w=M*vec4(p,1);W=w.xyz;N=mat3(M)*n;C=m;gl_Position=V*w;}`;
// B, H: tâm và nửa cạnh vùng giữ rõ; ngoài vùng đó thì mờ đi theo G. T.x: độ đậm. T.y: 1 là mặt sàn (chỉ vẽ bóng), 0 là vật. S: bóng của thân robot và của kệ.
const DIEM_ANH = `#version 300 es
precision highp float;in vec3 N,W;in vec4 C;uniform vec3 E,L,B,H;uniform vec2 T,S;uniform float G;out vec4 o;
float bong(vec2 b,float s){vec2 q=smoothstep(-s,s,b-abs(W.xz));return q.x*q.y;}
void main(){
if(T.y>.5){float d=length(W.xz)/5.2,a=1.-(1.-.5*S.x*bong(vec2(3.1,2.4),.7))*(1.-.34*S.y*bong(vec2(4.1,2.6),1.5));
float g=.16*pow(max(0.,1.-d),2.);o=vec4(vec3(g*(1.-a))+vec3(0,.03,.1)*a,a+g*(1.-a));return;}
vec3 n=normalize(N),v=normalize(E-W),h=normalize(L+v);
float k=max(dot(n,L),0.),f=pow(1.-max(dot(n,v),0.),4.);
vec3 c=C.rgb*(mix(vec3(.46,.53,.68),vec3(.68,.7,.74),.5+.5*n.y)+k*.38);
c*=mix(.7,1.,smoothstep(0.,1.6,W.y));
c+=C.a*(pow(max(dot(n,h),0.),50.)*.4+f*.2);
vec3 q=abs(W-B)-H;float m=G*smoothstep(0.,.02,max(q.x,max(q.y,q.z)));
c=mix(min(c,1.),vec3(dot(min(c,1.),vec3(.3,.6,.1))),m*.8);o=vec4(c,1)*T.x*(1.-.78*m);}`;

function chuongTrinh(gl) {
  const p = gl.createProgram();
  for (const [loai, ma] of [[gl.VERTEX_SHADER, DINH], [gl.FRAGMENT_SHADER, DIEM_ANH]]) {
    const s = gl.createShader(loai);
    gl.shaderSource(s, ma); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return p;
}

function bien(gl, p) {
  gl.useProgram(p);
  return Object.fromEntries(['V', 'M', 'E', 'L', 'T', 'S', 'B', 'H', 'G'].map((t) => [t, gl.getUniformLocation(p, t)]));
}

function dayLen(gl, { v, i }) {
  const mang = gl.createVertexArray();
  gl.bindVertexArray(mang);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [[3, 0], [3, 12], [4, 24]].forEach(([so, cach], k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, so, gl.FLOAT, false, 40, cach); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW);
  return [mang, i.length];
}
const SAN = { v: [[-1, -1], [-1, 1], [1, 1], [1, -1]].flatMap(([x, z]) => [x * 9, 0, z * 9, 0, 1, 0, 0, 0, 0, 0]), i: [0, 1, 2, 0, 2, 3] };

// bao('mat'): máy vừa thu lại vùng vẽ; bao('lai'): đã dựng lại xong, cần vẽ lại.
export async function taoVe(tranh, bao) {
  const gl = tranh.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) throw new Error('Máy không hỗ trợ WebGL2');
  let u, hinh, lan = 0;

  const khoiTao = async () => {
    const lanNay = ++lan, p = chuongTrinh(gl);
    u = null;
    try { await choBienDich(gl, p); } catch (loi) { if (lanNay === lan) throw loi; }
    if (lanNay !== lan || gl.isContextLost()) return;
    u = bien(gl, p);
    hinh = Object.fromEntries(Object.entries({ ...boPhan(), san: SAN }).map(([t, h]) => [t, dayLen(gl, h)]));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };
  tranh.addEventListener('webglcontextlost', (e) => { e.preventDefault(); u = null; bao('mat'); });
  tranh.addEventListener('webglcontextrestored', () => { khoiTao().then((duoc) => { if (duoc) bao('lai'); }, (loi) => console.warn(loi)); });
  await khoiTao();

  return ({ gio, rong, dai }) => {
    if (!u || gl.isContextLost()) return;
    if (tranh.width !== rong || tranh.height !== dai) { tranh.width = rong; tranh.height = dai; }
    const { nang, mo } = gio, ke = 1 - mo, tu = tuThe(nang, mo), { V, mat } = mayQuay(gio, rong / dai);
    // Đèn đi theo người xem, nên xoay góc nào mặt trước cũng đủ sáng.
    const g = gio.xoay - .75, s = 1 / Math.hypot(.62, 1);
    gl.viewport(0, 0, rong, dai);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.V, false, V);
    gl.uniform3fv(u.E, mat);
    gl.uniform3f(u.L, .62 * Math.sin(g) * s, s, .62 * Math.cos(g) * s);
    gl.uniform2f(u.S, 1, ke * (1 - .35 * nang));
    gl.uniform3f(u.B, gio.x, gio.y, gio.z);
    gl.uniform3f(u.H, gio.a, gio.b, gio.c);
    gl.uniform1f(u.G, gio.gan);
    // Vật đặc không hoà màu: phần mờ chỉ để lộ nền, không lộ các lớp phía sau chồng lên nhau.
    const hinhVe = (t, M, dam = 1) => {
      gl[t === 'san' || dam < 1 ? 'enable' : 'disable'](gl.BLEND);
      gl.uniformMatrix4fv(u.M, false, M);
      gl.uniform2f(u.T, dam, t === 'san' ? 1 : 0);
      gl.bindVertexArray(hinh[t][0]);
      gl.drawElements(gl.TRIANGLES, hinh[t][1], gl.UNSIGNED_SHORT, 0);
    };
    gl.depthMask(false); hinhVe('san', dich(0, 0, 0)); gl.depthMask(true);
    hinhVe('day', dich(0, 0, 0));
    hinhVe('vo', dich(0, tu.vo, 0));
    for (const a of [-1, 1]) for (const b of [-1, 1]) hinhVe('tay', nhan(dich(0, tu.tayY, a * .85 + b * .07), xoayZ(b * tu.goc)));
    hinhVe('mam', dich(0, tu.mam, 0));
    if (ke > .01) hinhVe('ke', dich(0, tu.ke, 0), ke);
    return true;
  };
}
