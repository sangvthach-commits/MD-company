import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taoLuoi, timTuyen, timTuyenChac, timTuyenDan, doDai, viTri, theoY, quetTia, duongSvg, chamSvg } from '../src/duong/tuyen.js';

const O = 10;
const khoi = [{ x: 0, y: 100, w: 300, h: 80 }, { x: 100, y: 300, w: 300, h: 80 }];
const luoi = () => taoLuoi({ rong: 400, cao: 600, o: O, banKinh: 15, khoi });
const cham = ({ x, y }) => khoi.some((k) => x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h);

test('robot đi từ đầu tới cuối trang mà không cắt qua khối nội dung nào', () => {
  const t = timTuyen(luoi(), [[50, 20], [200, 580]]);
  assert.ok(t.length > 2);
  assert.deepEqual([t[0], t.at(-1)], [[50, 20], [200, 580]]);
  const d = doDai(t);
  for (let s = 0; s <= d.tong; s += 2) assert.ok(!cham(viTri(d, s)), `chạm khối ở ${s}`);
});

test('khối chắn kín bề ngang thì báo không có đường, không treo máy', () => {
  const kin = taoLuoi({ rong: 400, cao: 600, o: O, banKinh: 15, khoi: [{ x: -20, y: 200, w: 500, h: 50 }] });
  assert.equal(timTuyen(kin, [[50, 20], [200, 580]]), null);
});

test('điểm đi qua rơi vào khối nội dung thì dời sang chỗ trống gần nhất', () => {
  const t = timTuyen(luoi(), [[50, 20], [150, 140], [200, 580]]);
  const d = doDai(t);
  for (let s = 0; s <= d.tong; s += 2) assert.ok(!cham(viTri(d, s)));
});

test('đường ít khúc cua: không đi răng cưa', () => {
  const t = timTuyen(luoi(), [[50, 20], [200, 580]]);
  assert.ok(t.length <= 12, `${t.length} điểm gãy`);
});

test('cuộn xuống thì vị trí trên đường chỉ tăng, từ 0 tới hết', () => {
  const d = doDai([[0, 0], [0, 100], [50, 100], [50, 60], [90, 60], [90, 200]]);
  let truoc = -1;
  for (let y = -10; y <= 210; y += 5) { const s = theoY(d, y); assert.ok(s >= truoc, `lùi ở y=${y}`); truoc = s; }
  assert.equal(theoY(d, -10), 0);
  assert.equal(theoY(d, 999), d.tong);
});

test('vị trí trên đường cho cả hướng đầu robot', () => {
  const d = doDai([[0, 0], [0, 100], [100, 100]]);
  assert.deepEqual(viTri(d, 50), { x: 0, y: 50, goc: Math.PI / 2 });
  assert.deepEqual(viTri(d, 150), { x: 50, y: 100, goc: 0 });
  assert.deepEqual(viTri(d, 1e9), { x: 100, y: 100, goc: 0 });
});

test('tia quét dừng ở mép khối gần nhất, ngoài tầm thì không có điểm', () => {
  const kq = quetTia({ x: 50, y: 50 }, [{ x: 100, y: 0, w: 50, h: 100 }, { x: 200, y: 0, w: 50, h: 100 }], 4, 120);
  assert.deepEqual(kq.map((p) => p.map(Math.round)), [[100, 50]]);
});

test('đường vẽ bo góc, bắt đầu và kết thúc đúng chỗ', () => {
  const s = duongSvg([[0, 0], [0, 100], [100, 100]], 20);
  assert.match(s, /^M0 0L0 80Q0 100 20 100L100 100$/);
});

test('trang dài vẫn tính đường đủ nhanh', () => {
  const nhieu = Array.from({ length: 24 }, (_, i) => ({ x: i % 2 ? 0 : 500, y: 200 + i * 330, w: 780, h: 230 }));
  const l = taoLuoi({ rong: 1280, cao: 8400, o: 16, banKinh: 26, khoi: nhieu });
  const t0 = performance.now(), t = timTuyen(l, [[640, 40], [640, 8360]]), ms = performance.now() - t0;
  assert.ok(t);
  assert.ok(ms < 250, `${ms.toFixed(0)} ms`);
});

test('trạm nằm trong ngõ cụt: robot vào tận nơi rồi quay ra, không bỏ qua trạm', () => {
  const l = taoLuoi({ rong: 400, cao: 600, o: O, banKinh: 15, khoi: [] });
  const t = timTuyen(l, [[355, 205], [55, 205], [205, 205], [205, 580]]);
  const d = doDai(t);
  let gan = Infinity;
  for (let s = 0; s <= d.tong; s += 2) { const p = viTri(d, s); gan = Math.min(gan, Math.hypot(p.x - 55, p.y - 205)); }
  assert.ok(gan <= O, `chỉ tới cách trạm ${gan.toFixed(0)}px`);
});

test('robot không chạy lấn ra ngoài mép trang', () => {
  const l = taoLuoi({ rong: 400, cao: 600, o: O, banKinh: 15, mep: 20, khoi: [{ x: 40, y: 100, w: 260, h: 300 }] });
  const t = timTuyen(l, [[60, 20], [60, 580]]);
  for (const [x] of t) assert.ok(x >= 20 && x <= 380, `x = ${x}`);
});

test('khe hẹp hơn thân robot: thu nhỏ khoảng chừa để vẫn có đường, và không đi xuyên khối nào', () => {
  const khoi = [{ x: 0, y: 200, w: 180, h: 60 }, { x: 212, y: 200, w: 188, h: 60 }];
  const cau = { rong: 400, cao: 500, o: 8, mep: 10, khoi }, qua = [[200, 40], [200, 460]];
  assert.equal(timTuyen(taoLuoi({ ...cau, banKinh: 22 }), qua), null);
  const { t } = timTuyenChac({ ...cau, banKinh: 22 }, qua);
  assert.ok(t, 'phải có đường');
  for (const p of t) { const [x, y] = Array.isArray(p) ? p : [p.x, p.y]; assert.ok(!khoi.some((k) => x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h)); }
});

test('bị bịt kín hoàn toàn thì trả về không có đường, không treo', () => {
  assert.equal(timTuyenChac({ rong: 400, cao: 500, o: 8, mep: 10, banKinh: 22, khoi: [{ x: 0, y: 200, w: 400, h: 60 }] }, [[200, 40], [200, 460]]).t, null);
});

test('tính đường chia thành nhiều chặng nhỏ để trang không khựng, kết quả không đổi', () => {
  const cau = { rong: 400, cao: 600, o: O, banKinh: 15, khoi }, qua = [[50, 20], [350, 240], [50, 450], [200, 580]];
  const viec = timTuyenDan(cau, qua);
  let nghi = 0, b;
  while (!(b = viec.next()).done) nghi++;
  assert.ok(nghi >= qua.length - 1, `chỉ nghỉ ${nghi} lần`);
  assert.deepEqual(b.value.t, timTuyen(luoi(), qua));
});

test('chấm tia quét thành một nét vẽ SVG duy nhất, không cần khung vẽ riêng làm trang đứng chờ', async () => {
  assert.equal(chamSvg([[1, 2], [10.26, 20.04]]), 'M1 2h.01M10.3 20h.01');
  assert.equal(chamSvg([]), '');
  assert.doesNotMatch(await readFile(new URL('../src/duong/duong.js', import.meta.url), 'utf8'), /getContext/);
});
