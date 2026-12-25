// Góc máy và chuyển động, tách khỏi phần vẽ để kiểm tra được bằng phép tính.
import { tuThe } from './bo-phan.js';
import { nhan, nhin, phoiCanh } from './ma-tran.js';

export const GOC_NHIN = .42;
export const DAU = { xoay: .62, cao: .3 }; // hướng nhìn lúc mới mở trang
// Hình trụ bao trọn mọi thứ cần thấy: khi có kệ (tính cả lúc nâng) và khi mở vỏ.
export const KHUNG = { dong: { r: 5.1, day: 0, dinh: 5.9 }, mo: { r: 4, day: 0, dinh: 5.4 } };

export const matNhin = (giua, kc, xoay, cao) =>
  [giua[0] + kc * Math.cos(cao) * Math.sin(xoay), giua[1] + kc * Math.sin(cao), giua[2] + kc * Math.cos(cao) * Math.cos(xoay)];

// Khoảng cách nhỏ nhất để hình trụ (bán kính r, nửa cao h) nằm trọn trong khung.
export function khoangCachVua(r, h, tiLe, cao) {
  const t = Math.tan(GOC_NHIN / 2), s = Math.sin(cao), c = Math.cos(cao);
  let kc = 0;
  for (const y of [-h, h]) for (let k = 0; k <= 32; k++) {
    const g = k / 32 * Math.PI, z = r * Math.cos(g);
    kc = Math.max(kc, y * s + z * c + Math.max(r * Math.sin(g) / tiLe, Math.abs(y * c - z * s)) / t);
  }
  return kc * 1.02;
}

// Tiến dần tới đích theo thời gian thật, nên máy 60 Hz hay 120 Hz chạy như nhau.
export function tienToi(hienTai, dich, dt) {
  const moi = dich + (hienTai - dich) * Math.exp(-5 * dt);
  return Math.abs(dich - moi) < .001 ? dich : moi;
}

// Kín màn hình: bấm thùng hàng thì nâng hoặc hạ, bấm thân robot thì mở hoặc đóng vỏ, bấm chỗ khác thì giữ nguyên.
export function viecKe(lam, trung) {
  if (trung === 'than') return lam === 'mo' ? '' : 'mo';
  if (trung === 'thung' && lam !== 'mo') return lam ? '' : 'nang';
  return lam;
}
// Bấm chứ không phải kéo: tay gần như đứng yên từ lúc ấn tới lúc thả.
export const laBam = ([x0, y0], [x, y]) => Math.hypot(x - x0, y - y0) < 8;

// Số điểm ảnh vẽ cho mỗi điểm màn hình: nét tới gấp đôi, nhưng cả hình không quá 4 triệu điểm cho nhẹ máy.
export const doNet = (rong, cao, matDo) => Math.min(matDo, 2, Math.sqrt(4e6 / (rong * cao)));

// Góc vừa phóng to: nhìn thẳng mặt trước, hơi từ trên xuống.
export const GOC_TRUOC = { xoay: 0, cao: .11 };
// Góc mở vỏ khi kín màn hình: các chấm linh kiện tách xa nhau nhất.
export const GOC_MO = { xoay: -1, cao: .4 };
// Phóng to từng linh kiện: tâm nhìn x y z, nửa bề rộng cần thấy (tam), nửa cạnh vùng giữ rõ (a b c), và hướng nhìn không bị vỏ che.
export const GAN = {
  pi: { x: 0, y: 1, z: -1.65, a: .92, b: .27, c: .55, tam: 1.15, xoay: 2.75, cao: .4 },
  stm: { x: 0, y: .95, z: 0, a: .68, b: .2, c: .34, tam: 1.2, xoay: 3.05, cao: .32 },
  lidar: { x: 0, y: 1.1, z: 1.6, a: .87, b: .375, c: .67, tam: 1.1, xoay: .4, cao: .12 },
  camera: { x: 0, y: 3.57, z: 2.59, a: .87, b: .14, c: .065, tam: 1.25, xoay: .35, cao: .08 },
  driver: { x: 1.6, y: 1.05, z: -1.6, a: .57, b: .325, c: .52, tam: 1, xoay: 2.6, cao: .25 },
  motor: { x: 1.45, y: 1.22, z: 0, a: .577, b: .485, c: .49, tam: 1.2, xoay: .5, cao: .12 },
};
// Cùng một hướng nhưng gần góc đang nhìn nhất, để khỏi quay cả vòng.
export const gocGan = (tu, den) => den + Math.round((tu - den) / (2 * Math.PI)) * 2 * Math.PI;
// Nhìn cả robot thì xoay tự do; đang phóng to thì chỉ xoay quanh linh kiện để không chui vào trong vỏ.
export function gioiHan(g, { xoay, cao }) {
  if (!g) return { xoay, cao: Math.min(.7, Math.max(.08, cao)) };
  const giua = gocGan(xoay, g.xoay);
  return { xoay: Math.min(giua + 1, Math.max(giua - 1, xoay)), cao: Math.min(.4, Math.max(.08, cao)) };
}

// Đường mũi tên từ mép ô chú thích (x y w h) tới linh kiện, kèm hai nét đầu mũi tên.
export function muiTen({ x, y, w, h }, [tx, ty]) {
  const sx = Math.min(x + w, Math.max(x, tx)), sy = Math.min(y + h, Math.max(y, ty));
  if (sx === tx && sy === ty) return '';
  const huong = Math.atan2(sy - ty, sx - tx), so = (v) => +v.toFixed(1);
  const net = [.5, -.5].map((g) => `M${so(tx)} ${so(ty)}L${so(tx + 13 * Math.cos(huong + g))} ${so(ty + 13 * Math.sin(huong + g))}`);
  return `M${so(sx)} ${so(sy)}L${so(tx)} ${so(ty)}${net.join('')}`;
}

// Góc máy cho một tư thế: lùi vừa đủ để cả robot nằm trong khung; gan tới 1 thì tiến sát linh kiện.
export function mayQuay({ mo, xoay, cao: nghieng, gan = 0, x = 0, y = 0, z = 0, tam = 1 }, tiLe) {
  const tron = (t) => KHUNG.dong[t] + (KHUNG.mo[t] - KHUNG.dong[t]) * mo;
  const day = tron('day'), dinh = tron('dinh'), g = (tu, den) => tu + (den - tu) * gan, giua = [g(0, x), g((day + dinh) / 2, y), g(0, z)], cao = nghieng + .24 * mo;
  const kc = g(khoangCachVua(tron('r'), (dinh - day) / 2, tiLe, cao), tam / Math.tan(GOC_NHIN / 2) / Math.min(1, tiLe));
  const mat = matNhin(giua, kc, xoay, cao);
  const V = nhan(phoiCanh(GOC_NHIN, tiLe, 1, 90), nhin(mat, giua));
  // Đẩy linh kiện sang trái hoặc lên trên, chừa chỗ cho ô chú thích.
  const [hang, lech] = tiLe > 1.5 ? [0, -.24] : [1, .24];
  for (let i = 0; i < 16; i += 4) V[i + hang] += lech * gan * V[i + 3];
  return { V, mat };
}

// Những khối hộp bao quanh mô hình ở một tư thế: [tên phần, x y z nhỏ nhất, x y z lớn nhất].
function khoiBam({ nang, mo }) {
  const { vo, mam, ke } = tuThe(nang, mo), hop = (ten, x, y0, y1, z, dx = 0, dz = 0) => [ten, [dx - x, y0, dz - z], [dx + x, y1, dz + z]];
  const than = [hop('than', 3.2, .72 + vo, 2.42 + vo, 2.6), hop('than', 1.32, 2.2 + vo, mam + .08, 1.22), hop('than', 2.95, .5, 1.75, 2.3)];
  for (const x of [-2.6, 2.6]) than.push(hop('than', .32, 0, .54, 2.35, x));
  if (mo >= .5) return than; // mở vỏ thì bàn và thùng hàng đã ẩn đi
  for (const x of [-3.95, 3.95]) for (const z of [-2.35, 2.35]) than.push(hop('ban', .35, 0, 3.1 + ke, .35, x, z));
  return [...than, hop('ban', 4.3, 2.9 + ke, 3.4 + ke, 2.7), hop('thung', 2.35, 3.4 + ke, 5.02 + ke, 1.75)];
}

// Điểm bấm (u v trong khoảng -1 tới 1) chạm phần nào gần mắt nhất: 'thung', 'than', 'ban', hoặc '' nếu ra ngoài mô hình.
export function trungGi(may, tiLe, [u, v]) {
  const { V, mat } = mayQuay(may, tiLe), hang = (i) => [V[i], V[i + 4], V[i + 8]];
  const w = hang(3), [m, n] = [[0, u], [1, v]].map(([i, k]) => hang(i).map((s, j) => s - k * w[j]));
  // tia nhìn là giao của hai mặt phẳng qua mắt và điểm bấm
  let d = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
  if (d[0] * w[0] + d[1] * w[1] + d[2] * w[2] < 0) d = d.map((s) => -s);
  let gan = Infinity, trung = '';
  for (const [ten, a, b] of khoiBam(may)) {
    let vao = 0, ra = gan;
    for (let i = 0; i < 3; i++) {
      const t = 1 / (d[i] || 1e-9), p = (a[i] - mat[i]) * t, q = (b[i] - mat[i]) * t;
      vao = Math.max(vao, Math.min(p, q)); ra = Math.min(ra, Math.max(p, q));
    }
    if (vao < ra) { gan = vao; trung = ten; }
  }
  return trung;
}
