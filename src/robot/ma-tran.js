// Ma trận 4×4 xếp theo cột, đúng thứ tự WebGL cần.
export const nhan = (a, b) => {
  const m = [];
  for (let c = 0; c < 4; c++) for (let h = 0; h < 4; h++) m.push(a[h] * b[c * 4] + a[h + 4] * b[c * 4 + 1] + a[h + 8] * b[c * 4 + 2] + a[h + 12] * b[c * 4 + 3]);
  return m;
};
export const dich = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const xoayX = (g) => { const c = Math.cos(g), s = Math.sin(g); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
export const xoayZ = (g) => { const c = Math.cos(g), s = Math.sin(g); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
export const phoiCanh = (goc, tiLe, gan, xa) => {
  const f = 1 / Math.tan(goc / 2), k = 1 / (gan - xa);
  return [f / tiLe, 0, 0, 0, 0, f, 0, 0, 0, 0, (xa + gan) * k, -1, 0, 0, 2 * xa * gan * k, 0];
};
const chuan = (v) => { const d = Math.hypot(...v); return v.map((x) => x / d); };
const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const nhin = (mat, giua) => {
  const z = chuan(mat.map((v, i) => v - giua[i])), x = chuan(cheo([0, 1, 0], z)), y = cheo(z, x);
  const t = (a) => -(a[0] * mat[0] + a[1] * mat[1] + a[2] * mat[2]);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, t(x), t(y), t(z), 1];
};
export const chieu = (m, [x, y, z]) => {
  const h = (i) => m[i] * x + m[i + 4] * y + m[i + 8] * z + m[i + 12], w = h(3);
  return [h(0) / w, h(1) / w, h(2) / w];
};
