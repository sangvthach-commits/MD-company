// Các bộ phận của robot, đơn vị xấp xỉ 10 cm trên bản vẽ. Trục x là bề ngang, z hướng về phía trước.
// Gộp sẵn theo nhóm cùng chuyển động, nên mỗi khung hình chỉ cần vài lệnh vẽ.
import { dia, hop } from './hinh-khoi.js';
import { dich, nhan, xoayX, xoayZ } from './ma-tran.js';

const XANH = [0, .3, .76], MUC = [.05, .11, .21], THEP = [.62, .67, .75], SANG = [.9, .925, .955], LA = [.08, .45, .27], TRANG = [.95, .965, .985], DONG = [.8, .57, .25];

// Gộp nhiều hình thành một lưới; mỗi đỉnh 10 số: vị trí, pháp tuyến, màu, độ bóng.
function gop(ds) {
  const v = [], i = [];
  for (const [hinh, mau, x, y, z, bong = .3, xoay] of ds) {
    const m = xoay ? nhan(dich(x, y, z), xoay) : dich(x, y, z), goc = v.length / 10, h = hinh.v;
    for (let k = 0; k < h.length; k += 6) for (const [q, w] of [[k, 1], [k + 3, 0]]) for (let j = 0; j < 3; j++) {
      v.push(m[j] * h[q] + m[j + 4] * h[q + 1] + m[j + 8] * h[q + 2] + m[j + 12] * w);
      if (!w && j === 2) v.push(...mau, bong);
    }
    for (const k of hinh.i) i.push(k + goc);
  }
  return { v, i };
}
const DUNG = xoayX(Math.PI / 2), NAM = xoayZ(Math.PI / 2);
const hai = (f) => [-1, 1].flatMap(f), bon = (f) => hai((a) => hai((b) => f(a, b)));
// Tấm phẳng gắn lên mặt trước (z dương): rộng w, cao h, bo góc r.
const tam = (w, h, r, day, mau, x, y, z, bong) => [hop(w, day, h, r, .02), mau, x, y, z, bong, DUNG];

export const boPhan = () => ({
  day: gop([
    [hop(5.9, .2, 4.6, .4, .05), MUC, 0, .62, 0, .15],
    ...hai((s) => [
      [dia(.72, .5, .1), MUC, s * 2.5, .72, 0, .1, NAM], [dia(.4, .54, .04), THEP, s * 2.5, .72, 0, .6, NAM],
      [hop(1.15, .95, .95, .12, .08), THEP, s * 1.45, 1.22, 0, .6], [hop(.3, .5, .5, .05, .04), MUC, s * 2.1, 1.1, 0],
      [hop(1.1, .55, 1, .08, .05), MUC, s * 1.6, 1, -1.6, .3],
      ...[-.3, -.1, .1, .3].map((k) => [hop(1, .1, .07, 0, .02), THEP, s * 1.6, 1.31, -1.6 + k]),
    ]),
    ...bon((a, b) => [[dia(.27, .24, .05), MUC, a * 2.6, .27, b * 1.95, .1, NAM], [hop(.16, .3, .3, .04, .03), THEP, a * 2.6, .42, b * 1.95]]),
    [hop(1.7, .2, 1.3, .15, .04), THEP, 0, .82, 1.6], [dia(.62, .34, .08), MUC, 0, 1.08, 1.6, .9], [dia(.5, .22, .06), MUC, 0, 1.36, 1.6, .9], [dia(.52, .05, .02), XANH, 0, 1.26, 1.6, .9],
    [hop(1.7, .08, 1.15, .1, .02), LA, 0, .9, -1.65], [hop(.42, .1, .42, .02, .02), THEP, -.25, .98, -1.65, .8], [hop(.26, .07, .3, .02, .02), MUC, .25, .97, -1.6],
    ...[-1.95, -1.5].map((z) => [hop(.42, .32, .34, .02, .02), THEP, .68, 1.09, z, .7]), [hop(1.3, .14, .1, 0, .02), MUC, -.1, 1, -1.17],
    [hop(1.3, .08, .62, .04, .02), XANH, 0, .9, 0], [hop(.3, .08, .3, .02, .02), MUC, .05, .97, 0, .7], [hop(.2, .14, .28, .02, .02), THEP, -.52, .99, 0, .7],
    ...hai((s) => [[hop(1.2, .08, .06, 0, .01), DONG, 0, .97, s * .25, .7]]),
  ]),
  vo: gop([
    [hop(6.4, 1.5, 5, .35, .16), TRANG, 0, 1.47, 0, .45],
    [hop(6.415, .03, 5.015, .36, .01), MUC, 0, 2, 0, .1],
    ...bon((a, b) => [[dia(.1, .14, .04), MUC, a * 2.95, 2.26, b * 2.25]]),
    ...bon((a, b) => [
      [hop(.78, .06, .92, .1, .02), MUC, a * 2.36, 1.38, b * 2.5, .1, DUNG],
      ...[0, 1, 2, 3, 4, 5].map((k) => [hop(.6, .05, .06, 0, .02), SANG, a * 2.36, 1.06 + k * .128, b * 2.525, .4]),
    ]),
    tam(1.3, .72, .18, .08, XANH, 0, 1.53, 2.5, .3), tam(1.06, .5, .11, .04, MUC, 0, 1.53, 2.535, 1), tam(.42, .05, .02, .03, [.45, .7, 1], 0, 1.53, 2.552, 0),
    tam(1.7, .26, .13, .06, MUC, 0, .97, 2.5, 1), tam(.15, .15, .075, .05, THEP, .56, .97, 2.53, .8), tam(.08, .08, .04, .05, MUC, .56, .97, 2.545, 1),
    [hop(2.4, .2, 2.3, .1, .04), MUC, 0, 2.32, 0],
  ]),
  mam: gop([[hop(2.6, .12, 2.4, .1, .04), THEP, 0, 0, 0, .6]]),
  tay: gop([[hop(2.2, .13, .13, .06, .03), THEP, 0, 0, 0, .6]]),
  ke: gop([
    [hop(8.6, .3, 5.4, .08, .04), MUC, 0, 3.25, 0, .25],
    ...bon((a, b) => [[hop(.34, 3.05, .34, .05, .03), MUC, a * 3.95, 1.585, b * 2.35, .2], [hop(.5, .12, .5, .08, .03), MUC, a * 3.95, .06, b * 2.35, .1]]),
    ...hai((b) => [[hop(7.6, .2, .12, .03, .02), MUC, 0, 3, b * 2.35, .2]]),
    [hop(4.4, 1.4, 3.2, .2, .08), TRANG, 0, 4.1, 0, .2], [hop(4.65, .22, 3.45, .22, .07), SANG, 0, 4.88, 0, .3],
    ...bon((a, b) => [[hop(.09, 1.15, .1, .02, .02), SANG, a * 1.75, 4.1, b * 1.62], [hop(.09, 1.15, .1, .02, .02), SANG, a * 1.55, 4.1, b * 1.62]]),
    ...hai((b) => [[hop(1.25, .1, .42, .19, .03), MUC, 0, 4.35, b * 1.58, .2, DUNG], [hop(1.02, .13, .24, .1, .03), TRANG, 0, 4.31, b * 1.58, .1, DUNG]]),
  ]),
});

const DAI_TAY = 2.2, DAY_XEP = 2.44, DAY_BAN = 3.1;
// nang, mo từ 0 tới 1. vo, mam, ke là độ cao của từng nhóm; goc và tayY là tư thế tay xếp chữ X.
export function tuThe(nang, mo) {
  const vo = 2.6 * mo, h = .22 + 1.2 * nang, mam = DAY_XEP + h + .06 + vo;
  return { vo, mam, ke: Math.max(0, mam + .06 - vo - DAY_BAN), goc: Math.asin(h / DAI_TAY), tayY: DAY_XEP + h / 2 + vo };
}
// Chỗ đặt nút chạm của từng linh kiện khi mở vỏ (camera nằm trên vỏ nên đã cộng độ nâng vỏ).
export const DIEM = { pi: [-.25, 1.03, -1.65], stm: [.05, 1.02, 0], lidar: [0, 1.48, 1.6], camera: [.56, 3.57, 2.56], driver: [1.6, 1.36, -1.6], motor: [-1.45, 1.7, 0] };
