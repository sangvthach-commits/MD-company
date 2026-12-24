// Mọi hình của robot đều sinh từ một công thức: hộp bo góc r (nhìn từ trên) và vát mép e.
// Mỗi đỉnh 6 số: vị trí x y z, pháp tuyến x y z.
const VAT = 3;
export function hop(w, h, d, r, e) {
  r = Math.max(r, e);
  const v = [], i = [], buoc = r > .3 ? 8 : 3, vien = [];
  for (let g = 0; g < 4; g++) for (let k = 0; k <= buoc; k++) {
    const a = (g + k / buoc) * Math.PI / 2, x = Math.sin(a), z = Math.cos(a);
    vien.push([g < 2 ? w / 2 - r : r - w / 2, g % 3 ? r - d / 2 : d / 2 - r, x, z]);
  }
  const n = vien.length;
  for (const phia of [-1, 1]) for (let k = 0; k <= VAT; k++) {
    const a = (phia < 0 ? k - VAT : k) / VAT * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), q = r - e + e * c;
    for (const [cx, cz, x, z] of vien) v.push(cx + x * q, phia * (h / 2 - e) + e * s, cz + z * q, x * c, s, z * c);
  }
  const vong = 2 * VAT + 2, day = vong * n, nap = day + 1;
  v.push(0, -h / 2, 0, 0, -1, 0, 0, h / 2, 0, 0, 1, 0);
  for (let k = 0; k < n; k++) {
    const t = (k + 1) % n;
    for (let j = 0; j < vong - 1; j++) { const a = j * n + k, b = j * n + t; i.push(a, b, a + n, b, b + n, a + n); }
    i.push(day, t, k, nap, (vong - 1) * n + k, (vong - 1) * n + t);
  }
  return { v, i };
}
export const dia = (r, h, e) => hop(2 * r, h, 2 * r, r, e);
