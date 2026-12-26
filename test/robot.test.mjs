import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chieu, dich, nhan, nhin, phoiCanh, xoayZ } from '../src/robot/ma-tran.js';
import { dia, hop } from '../src/robot/hinh-khoi.js';
import { DAU, GOC_NHIN, khoangCachVua, KHUNG, matNhin, mayQuay, tienToi, viecKe, laBam, doNet, GAN, GOC_MO, gocGan, gioiHan, muiTen, GOC_TRUOC, trungGi } from '../src/robot/canh.js';
import { DIEM, boPhan, tuThe } from '../src/robot/bo-phan.js';

test('ma trận: dịch, xoay, nhân đúng thứ tự', () => {
  const m = nhan(dich(1, 2, 3), xoayZ(Math.PI / 2)), p = chieu(m, [1, 0, 0]);
  [1, 3, 3].forEach((v, i) => assert.ok(Math.abs(p[i] - v) < 1e-6));
});
test('chuyển động không phụ thuộc tốc độ khung hình và không vượt đích', () => {
  let a = 0, b = 0;
  for (let i = 0; i < 60; i++) a = tienToi(a, 1, 1 / 60);
  for (let i = 0; i < 10; i++) b = tienToi(b, 1, 1 / 10);
  assert.ok(Math.abs(a - b) < .001, `${a} ${b}`); assert.ok(a > .9 && a <= 1);
  assert.equal(tienToi(.9999, 1, 1 / 60), 1);
  assert.equal(tienToi(0, 1, 5), 1);
});
test('mọi góc xoay, mọi cỡ khung: bàn, thùng và robot đều nằm trọn trong khung', () => {
  for (const ten of ['dong', 'mo']) {
    const { r, day, dinh } = KHUNG[ten];
    for (const tiLe of [.7, 1, 1.6, 2.4]) for (const cao of [.04, .3, .5, .7]) for (let xoay = 0; xoay < 6.3; xoay += .2) {
      const kc = khoangCachVua(r, (dinh - day) / 2, tiLe, cao), giua = [0, (dinh + day) / 2, 0];
      const vp = nhan(phoiCanh(GOC_NHIN, tiLe, 1, 200), nhin(matNhin(giua, kc, xoay, cao), giua));
      for (const y of [day, dinh]) for (let g = 0; g < 6.3; g += .3) {
        const [x, v] = chieu(vp, [r * Math.sin(g), y, r * Math.cos(g)]);
        assert.ok(Math.abs(x) <= 1 && Math.abs(v) <= 1, `${ten} ${tiLe} ${cao} ${xoay}: ${x} ${v}`);
      }
    }
  }
});
test('khung nhìn không quá rộng: robot chiếm phần lớn khung', () => {
  const { r, day, dinh } = KHUNG.dong;
  for (const tiLe of [.7, 1.6]) {
    const kc = khoangCachVua(r, (dinh - day) / 2, tiLe, .3), giua = [0, (dinh + day) / 2, 0];
    const vp = nhan(phoiCanh(GOC_NHIN, tiLe, 1, 200), nhin(matNhin(giua, kc, 0, .3), giua));
    let lon = 0;
    for (const y of [day, dinh]) for (let g = 0; g < 6.3; g += .05) lon = Math.max(lon, ...chieu(vp, [r * Math.sin(g), y, r * Math.cos(g)]).slice(0, 2).map(Math.abs));
    assert.ok(lon > .85, String(lon));
  }
});
test('lưới hình: chỉ số hợp lệ, pháp tuyến dài 1, đúng kích thước, mặt quay ra ngoài', () => {
  for (const [m, w, h, d] of [[dia(1, .5, .1), 2, .5, 2], [hop(6.4, 1.5, 5, .7, .2), 6.4, 1.5, 5], [hop(.4, .1, .3, 0, .03), .4, .1, .3]]) {
    const n = m.v.length / 6, P = (i) => m.v.slice(i * 6, i * 6 + 3), N = (i) => m.v.slice(i * 6 + 3, i * 6 + 6);
    assert.ok(Number.isInteger(n) && n < 65536 && m.i.length % 3 === 0 && m.v.every(Number.isFinite));
    assert.ok(m.i.every((i) => i >= 0 && i < n));
    const lon = [0, 0, 0];
    for (let i = 0; i < n; i++) { P(i).forEach((v, k) => { lon[k] = Math.max(lon[k], Math.abs(v)); }); assert.ok(Math.abs(Math.hypot(...N(i)) - 1) < 1e-6); }
    [w, h, d].forEach((v, k) => assert.ok(Math.abs(lon[k] * 2 - v) < .02 * v + 1e-9, `${lon[k] * 2} ${v}`));
    for (let t = 0; t < m.i.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => P(m.i[t + k])), u = b.map((v, k) => v - a[k]), s = c.map((v, k) => v - a[k]);
      const x = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], nn = N(m.i[t]);
      assert.ok(x[0] * nn[0] + x[1] * nn[1] + x[2] * nn[2] >= -1e-9, 'mặt bị lộn');
    }
  }
});
test('các bộ phận nằm trong khung nhìn; mâm nâng đội đúng mặt bàn; mở vỏ thì lộ hết linh kiện', () => {
  const b = boPhan();
  const cao = (m, y) => { let lo = 1e9, hi = -1e9, r = 0; for (let i = 0; i < m.v.length; i += 10) { lo = Math.min(lo, m.v[i + 1] + y); hi = Math.max(hi, m.v[i + 1] + y); r = Math.max(r, Math.hypot(m.v[i], m.v[i + 2])); } return { lo, hi, r }; };
  for (const [nang, mo, k] of [[0, 0, KHUNG.dong], [1, 0, KHUNG.dong], [0, 1, KHUNG.mo]]) {
    const t = tuThe(nang, mo);
    for (const ten of ['day', 'vo', 'mam', ...(mo ? [] : ['ke'])]) {
      const c = cao(b[ten], ten === 'day' ? 0 : t[ten]);
      assert.ok(c.lo > -.001 && c.hi <= k.dinh && c.r <= k.r, `${ten} ${JSON.stringify(c)}`);
    }
  }
  assert.equal(tuThe(0, 0).ke, 0);
  assert.ok(tuThe(1, 0).ke > .6);
  const dinhMam = (n) => cao(b.mam, tuThe(n, 0).mam).hi, dayBan = (n) => 3.1 + tuThe(n, 0).ke;
  assert.ok(dinhMam(0) < dayBan(0)); assert.ok(Math.abs(dinhMam(1) - dayBan(1)) < .02);
  assert.ok(cao(b.vo, tuThe(0, 1).vo).lo > cao(b.day, 0).hi + .8);
  assert.deepEqual(Object.keys(DIEM).sort(), ['camera', 'driver', 'lidar', 'motor', 'pi', 'stm']);
  for (const m of Object.values(b)) assert.ok(m.v.length % 10 === 0 && m.v.length / 10 < 65536 && m.i.every((i) => i < m.v.length / 10));
});

test('bấm thùng hàng thì nâng rồi hạ, bấm thân thì mở rồi đóng, bấm chỗ khác thì giữ nguyên', () => {
  assert.equal(viecKe('', 'thung'), 'nang'); assert.equal(viecKe('nang', 'thung'), '');
  assert.equal(viecKe('', 'than'), 'mo'); assert.equal(viecKe('nang', 'than'), 'mo'); assert.equal(viecKe('mo', 'than'), '');
  for (const lam of ['', 'nang', 'mo']) for (const ngoai of ['', 'ban']) assert.equal(viecKe(lam, ngoai), lam);
  assert.equal(viecKe('mo', 'thung'), 'mo'); // đang mở vỏ thì chỉ thân robot mới đóng được
});
test('kéo để xoay không bị tính là bấm, tay run nhẹ vẫn là bấm', () => {
  assert.ok(laBam([100, 100], [104, 103]));
  assert.ok(!laBam([100, 100], [112, 100]));
  assert.ok(!laBam([100, 100], [100, 91]));
});
test('mở vỏ trên điện thoại: các chấm linh kiện đủ xa nhau để ngón tay chạm trúng', () => {
  const { V } = mayQuay({ mo: 1, ...DAU }, 1.25), p = Object.entries(DIEM).map(([ma, d]) => [ma, chieu(V, d)]);
  for (const [a, m] of p) for (const [b, n] of p) if (a < b) {
    const xa = Math.hypot((m[0] - n[0]) * 390 / 2, (m[1] - n[1]) * 312 / 2);
    assert.ok(xa >= 24, `${a} và ${b} cách ${xa.toFixed(1)} điểm ảnh`);
  }
});

test('toàn màn hình: vẽ nét theo màn hình nhưng không quá 4 triệu điểm ảnh', () => {
  assert.equal(doNet(600, 480, 1), 1);
  assert.equal(doNet(390, 844, 3), 2, 'điện thoại 3x chỉ cần gấp đôi');
  for (const [r, c, d] of [[3840, 2160, 1], [2560, 1440, 2], [1920, 1080, 2]]) {
    const n = doNet(r, c, d);
    assert.ok(r * c * n * n <= 4e6 + 1, `${r}x${c}`);
    assert.ok(n > .65, 'vẫn đủ nét');
  }
});

const TI_LE = { 'máy tính': [1440, 812], 'điện thoại': [390, 756], 'trong trang': [390, 312] };
test('toàn màn hình: mở vỏ ra là các chấm tách rời nhau', () => {
  for (const [ten, can] of [['máy tính', 80], ['điện thoại', 44]]) {
    const [r, c] = TI_LE[ten], { V } = mayQuay({ mo: 1, ...GOC_MO }, r / c), p = Object.values(DIEM).map((d) => chieu(V, d));
    for (const a of p) for (const b of p) if (a !== b) {
      const xa = Math.hypot((a[0] - b[0]) * r / 2, (a[1] - b[1]) * c / 2);
      assert.ok(xa >= can, `${ten}: hai chấm cách ${xa.toFixed(1)}`);
    }
  }
});
test('phóng to linh kiện: nằm giữa khung, to ít nhất gấp đôi, vỏ không che', () => {
  assert.deepEqual(Object.keys(GAN).sort(), Object.keys(DIEM).sort());
  for (const [ma, g] of Object.entries(GAN)) for (const [ten, [r, c]] of Object.entries(TI_LE)) {
    const co = (may) => { // chiều cao trên màn hình của một đoạn dài 0,2 tại linh kiện
      const { V } = mayQuay(may, r / c), [x, y, z] = DIEM[ma];
      return Math.abs(chieu(V, [x, y + .1, z])[1] - chieu(V, [x, y - .1, z])[1]);
    };
    const gan = { mo: 1, gan: 1, ...g }, { V, mat } = mayQuay(gan, r / c), [x, y] = chieu(V, DIEM[ma]);
    const [cx, cy] = r / c > 1.5 ? [-.24, 0] : [0, .24]; // chừa chỗ cho ô chú thích: bên phải, hoặc bên dưới
    assert.ok(Math.abs(x - cx) < .5 && Math.abs(y - cy) < .5, `${ma}, ${ten}: lệch giữa ${x.toFixed(2)}, ${y.toFixed(2)}`);
    assert.ok(co(gan) >= 2 * co({ mo: 1, xoay: g.xoay, cao: g.cao }), `${ma}, ${ten}: chưa to gấp đôi`);
    for (let k = .02; k < 1; k += .02) {
      const [a, b, d] = DIEM[ma].map((v, i) => v + (mat[i] - v) * k);
      assert.ok(!(Math.abs(a) < 3.2 && b > 3.32 && b < 4.82 && Math.abs(d) < 2.5), `${ma}, ${ten}: bị vỏ che`);
    }
  }
});
test('phóng to linh kiện: xoay hết cỡ cho phép vẫn không chui vào trong robot', () => {
  for (const [ma, g] of Object.entries(GAN)) for (const them of [-9, 0, 9]) for (const them2 of [-9, 9]) for (const [r, c] of Object.values(TI_LE)) {
    const { mat: [x, y, z] } = mayQuay({ mo: 1, gan: 1, ...g, ...gioiHan(g, { xoay: g.xoay + them, cao: them2 }) }, r / c);
    assert.ok(Math.abs(x) > 3.3 || Math.abs(z) > 2.6 || y > 5, `${ma}: máy quay ở ${[x, y, z].map((v) => v.toFixed(1))}`);
  }
});
test('làm mờ: mỗi linh kiện có một vùng giữ rõ riêng, không lẫn sang nhau hay sang tấm sàn', () => {
  const ds = Object.entries(GAN), nua = (g) => [g.a, g.b, g.c], tam = (g) => [g.x, g.y, g.z];
  for (const [ma, g] of ds) {
    assert.ok(DIEM[ma].every((v, i) => Math.abs(v - tam(g)[i]) <= nua(g)[i] + .06), `${ma}: chấm nằm ngoài vùng rõ`);
    assert.ok(g.y - g.b > .72, `${ma}: dính tấm sàn`);
    for (const [kia, k] of ds) if (kia !== ma) assert.ok(tam(g).some((v, i) => Math.abs(v - tam(k)[i]) >= nua(g)[i] + nua(k)[i]), `${ma} lẫn ${kia}`);
  }
});
test('mũi tên: đi từ mép ô chú thích tới đúng linh kiện', () => {
  const o = { x: 100, y: 200, w: 80, h: 40 };
  assert.match(muiTen(o, [140, 50]), /^M140 200L140 50M/); // ô ở dưới thì đi thẳng lên
  assert.match(muiTen(o, [20, 220]), /^M100 220L20 220M/); // ô ở bên phải thì đi ngang sang
  const so = muiTen(o, [20, 220]).match(/-?[\d.]+/g).map(Number);
  assert.equal(so.length, 12);
  assert.ok(so[6] > 20 && so[10] > 20 && (so[7] - 220) * (so[11] - 220) < 0, 'đầu mũi tên xoè về phía ô');
  assert.equal(muiTen(o, [120, 210]), '', 'linh kiện nằm dưới ô thì không vẽ');
});
test('giới hạn xoay: nhìn cả robot thì xoay tự do, đang phóng to thì chỉ quanh linh kiện', () => {
  assert.deepEqual(gioiHan(undefined, { xoay: 50, cao: 3 }), { xoay: 50, cao: .7 });
  const h = gioiHan(GAN.pi, { xoay: GAN.pi.xoay + 2 * Math.PI + .5, cao: .2 });
  assert.ok(Math.abs(h.xoay - GAN.pi.xoay - 2 * Math.PI - .5) < 1e-9, 'đã quay nhiều vòng vẫn đúng');
  assert.ok(Math.abs(gioiHan(GAN.pi, { xoay: GAN.pi.xoay + 1.5, cao: .2 }).xoay - GAN.pi.xoay - 1) < 1e-9);
});
test('xoay tới linh kiện theo đường ngắn nhất', () => {
  assert.ok(Math.abs(gocGan(.6, .6 + 4 * Math.PI) - .6) < 1e-9);
  assert.ok(Math.abs(gocGan(-3, 3) - (3 - 2 * Math.PI)) < 1e-9);
  assert.ok(Math.abs(gocGan(20, .5) - 20) <= Math.PI);
});

// Điểm trong không gian nằm ở đâu trên màn hình, rồi hỏi xem bấm vào đó là trúng gì.
const bamVao = (may, tiLe, diem) => trungGi(may, tiLe, chieu(mayQuay(may, tiLe).V, diem));
test('bấm trúng gì: đúng thùng hàng, thân robot, bàn, hay khoảng trống, từ mọi phía và cả lúc đang nâng', () => {
  for (const [r, c] of Object.values(TI_LE)) for (const nang of [0, .5, 1]) for (let xoay = -3.1; xoay < 3.2; xoay += .31) for (const cao of [.1, .3, .7]) {
    const may = { mo: 0, nang, xoay, cao }, k = tuThe(nang, 0).ke, noi = `${r} ${nang} ${xoay.toFixed(2)} ${cao}`;
    assert.equal(bamVao(may, r / c, [0, 4.2 + k, 0]), 'thung', noi);
    for (const goc of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) assert.equal(trungGi(may, r / c, goc.map((v) => v * .97)), '', noi);
  }
  const truoc = { mo: 0, nang: 0, ...GOC_TRUOC };
  for (const [r, c] of Object.values(TI_LE)) {
    assert.equal(bamVao(truoc, r / c, [0, 1.5, 2.5]), 'than'); assert.equal(bamVao(truoc, r / c, [2.8, 1.2, 2.5]), 'than');
    assert.equal(bamVao(truoc, r / c, [3.95, 1.5, 2.5]), 'ban'); assert.equal(bamVao(truoc, r / c, [3.4, 3.4, 2]), 'ban');
    assert.equal(bamVao(truoc, r / c, [0, 5.6, 0]), '', 'phía trên thùng'); assert.equal(bamVao(truoc, r / c, [5, 1, 2.5]), '', 'bên cạnh bàn');
  }
});
test('bấm trúng gì khi mở vỏ: vỏ và khung sàn đều là thân, thùng hàng đã ẩn thì không bấm được', () => {
  for (const [r, c] of Object.values(TI_LE)) {
    const may = { mo: 1, nang: 0, ...GOC_MO };
    assert.equal(bamVao(may, r / c, [0, 4, 0]), 'than'); assert.equal(bamVao(may, r / c, [0, .7, 0]), 'than');
    // hai bên vỏ, tính theo chiều ngang của màn hình
    for (const x of [-4.4, 4.4]) assert.equal(bamVao(may, r / c, [x * Math.cos(may.xoay), 4.2, -x * Math.sin(may.xoay)]), '');
  }
});
test('vùng bấm bao trọn hình vẽ: mọi đỉnh của robot, bàn và thùng nhìn thấy được đều bấm trúng', () => {
  const b = boPhan();
  for (const [nang, mo] of [[0, 0], [1, 0], [0, 1]]) {
    const t = tuThe(nang, mo), may = { nang, mo, xoay: .5, cao: .3 };
    for (const ten of ['day', 'vo', 'mam', ...(mo ? [] : ['ke'])]) for (let i = 0; i < b[ten].v.length; i += 10) {
      const [x, y, z] = b[ten].v.slice(i, i + 3), k = .97; // lùi nhẹ vào trong để bỏ qua mép bo tròn
      assert.ok(bamVao(may, 1.6, [x * k, y + (ten === 'day' ? 0 : t[ten]), z * k]), `${ten} ${[x, y, z].map((v) => v.toFixed(2))}`);
    }
  }
});
test('vừa phóng to: nhìn thẳng mặt trước, hơi từ trên xuống', () => {
  assert.equal(GOC_TRUOC.xoay, 0);
  const { V } = mayQuay({ mo: 0, nang: 0, ...GOC_TRUOC }, 1.6), [a, b] = [-3, 3].map((x) => chieu(V, [x, 1.5, 2.5]));
  assert.ok(Math.abs(a[0] + b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9);
  assert.ok(chieu(V, [0, 3.4, -2.7])[1] > chieu(V, [0, 3.4, 2.7])[1], 'thấy mặt bàn');
  // Số đo từ ảnh nhóm gửi: mặt bàn dẹt, sâu bằng 4,9% chiều rộng
  const [t, sau] = [2.7, -2.7].map((z) => chieu(V, [4.3, 3.4, z])), det = (sau[1] - t[1]) / (2 * t[0] * 1.6);
  assert.ok(Math.abs(det - .049) < .006, `mặt bàn sâu ${det}`);
});

test('bấm vào robot thì luôn thấy chuyển động, kể cả khi máy tắt hiệu ứng', () => {
  for (const f of ['robot3d.js', 'toan-man.js']) {
    const ma = readFileSync(new URL(`../src/robot/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(ma, /reduced-motion|it\.matches/, f);
  }
});
