// Góc máy và chuyển động, tách khỏi phần vẽ để kiểm tra được bằng phép tính.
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

// Bấm vào robot thì đổi lần lượt: đang nâng hàng, xem bên trong, hạ hàng, rồi lại nâng.
export const viecKe = (dangLam) => ({ nang: 'mo', mo: '', '': 'nang' })[dangLam];
// Bấm chứ không phải kéo: tay gần như đứng yên từ lúc ấn tới lúc thả.
export const laBam = ([x0, y0], [x, y]) => Math.hypot(x - x0, y - y0) < 8;

// Góc máy cho một tư thế: lùi vừa đủ để cả robot nằm trong khung.
export function mayQuay({ mo, xoay, cao: nghieng }, tiLe) {
  const tron = (t) => KHUNG.dong[t] + (KHUNG.mo[t] - KHUNG.dong[t]) * mo;
  const day = tron('day'), dinh = tron('dinh'), giua = [0, (day + dinh) / 2, 0], cao = nghieng + .24 * mo;
  const mat = matNhin(giua, khoangCachVua(tron('r'), (dinh - day) / 2, tiLe, cao), xoay, cao);
  return { V: nhan(phoiCanh(GOC_NHIN, tiLe, 1, 90), nhin(mat, giua)), mat };
}
