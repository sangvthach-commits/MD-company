import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { H, laKe, SAC, taoKho, tenKe, TRAM, W } from '../src/kho/mo-phong.js';

const o = (x, y) => y * W + x;
// chạy từng chút như trên màn hình và soi mọi luật an toàn ở mỗi khung hình
function chay(k, giay, moiNhip = () => {}) {
  for (let i = 0; i < giay * 20; i++) {
    k.buoc(.05); moiNhip(i);
    const r = k.t.robot;
    for (let a = 0; a < r.length; a++) {
      assert.ok(!k.t.chan[r[a].o], `robot ${a} đè lên vật cản`);
      if (r[a].tai) for (const c of [r[a].o, r[a].ke]) assert.ok(!laKe(c) || c === r[a].ma, `robot ${a} chở kệ mà chui qua kệ khác`);
      for (let b = a + 1; b < r.length; b++) assert.ok(Math.abs(r[a].x - r[b].x) > .8 || Math.abs(r[a].y - r[b].y) > .8, `robot ${a} và ${b} chạm nhau lúc ${(i * .05).toFixed(1)}s`);
    }
  }
}

for (const n of [1, 5, 8]) test(`${n} robot chạy 10 phút: không chạm nhau, không robot nào bị bỏ quên`, () => {
  const k = taoKho({ so: n, hat: n }), lan = k.t.robot.map(() => 0), cu = k.t.robot.map((r) => r.viec);
  chay(k, 600, () => k.t.robot.forEach((r, i) => { if (r.viec !== cu[i]) { cu[i] = r.viec; if (r.viec === 'lay') lan[i]++; } }));
  assert.ok(Math.min(...lan.slice(0, n)) >= 6, `số lượt từng robot: ${lan}`);
  assert.equal(lan.slice(n).reduce((a, b) => a + b, 0), 0);
  assert.ok(k.t.xong >= n * 8, `mới xong ${k.t.xong}`);
});

test('đặt và bỏ vật cản liên tục, robot vẫn không đâm vào nhau và vẫn làm xong việc', () => {
  for (let hat = 1; hat <= 6; hat++) {
    const k = taoKho({ so: 8, hat }); let h = hat * 7919, dat = [];
    const ngau = (n) => (h = (h * 48271) % 2147483647) % n;
    chay(k, 240, (i) => {
      if (i % 40) return;
      if (dat.length > 3) k.datVatCan(dat.shift());
      const c = ngau(W * H); if (k.datVatCan(c) === 'dat') dat.push(c);
    });
    dat.forEach((c) => k.t.chan[c] && k.datVatCan(c));
    const truoc = k.t.xong; chay(k, 120);
    assert.ok(k.t.xong - truoc >= 10, `kho kẹt sau khi dọn vật cản (hạt ${hat}): ${k.t.xong - truoc}`);
  }
});

test('không đặt được vật cản lên kệ, trạm, ô sạc, robot, ngoài kho', () => {
  const k = taoKho({ so: 3, hat: 1 }); chay(k, 5);
  const r = k.t.robot[0];
  for (const c of [o(3, 1), TRAM[0][0], TRAM[1][2], SAC[0], r.o, r.ke, -1, W * H, NaN, o(21, 4)]) assert.equal(k.datVatCan(c), 'tu-choi', `ô ${c}`);
  assert.equal(k.datVatCan(o(11, 9)), 'dat'); assert.equal(k.datVatCan(o(11, 9)), 'bo');
});

test('gọi một kệ: robot rảnh kế tiếp chở đúng kệ đó tới trạm rồi trả về chỗ cũ', () => {
  const k = taoKho({ so: 1, hat: 4 }), c = o(8, 4);
  assert.equal(k.goiKe(o(6, 4)), false); assert.equal(k.goiKe(c), true); assert.equal(k.goiKe(c), false);
  let cho = false, toi = false;
  chay(k, 60, () => { const r = k.t.robot[0]; if (r.tai && r.ma === c) { cho = true; assert.ok(!k.t.coKe[c]); if (r.viec === 'lay') toi = true; } });
  assert.ok(cho && toi); assert.ok(k.t.coKe[c]);
});

test('bị vây kín thì báo kẹt, dọn đi thì chạy tiếp', () => {
  const k = taoKho({ so: 1, hat: 2 });
  for (let i = 0; i < 900 && k.t.robot[0].viec !== 'lay'; i++) k.buoc(.05);
  const [x, y] = [20, TRAM.findIndex((s) => s[0] === k.t.robot[0].o) * 3 + 1];
  for (const c of [o(x, y - 1), o(x, y + 1)]) assert.equal(k.datVatCan(c), 'dat');
  for (let i = 0; i < 100; i++) k.buoc(.05);
  const b = k.t.robot[0].o; // lùi được qua làn chờ nên phải chặn nốt lối đó
  assert.notEqual(b, -1);
  for (let c = 0; c < W * H; c++) if (!laKe(c) && c !== b) k.datVatCan(c);
  chay(k, 6); assert.equal(k.t.ket, 1);
  for (let c = 0; c < W * H; c++) if (k.t.chan[c]) k.datVatCan(c);
  const n = k.t.xong; chay(k, 60); assert.equal(k.t.ket, 0); assert.ok(k.t.xong > n);
});

test('giảm số robot: robot thừa làm nốt việc rồi về ô sạc; pin yếu thì tự về sạc', () => {
  const k = taoKho({ so: 8, hat: 3 }); chay(k, 30); k.datSo(2); chay(k, 90);
  k.t.robot.slice(2).forEach((r, i) => assert.equal(r.o, SAC[i + 2]));
  assert.ok(k.t.coKe.filter(Boolean).length >= 70);
  let sac = 0; chay(k, 500, () => { if (k.t.robot[0].viec === 'sac') sac++; });
  assert.ok(sac > 0); assert.ok(k.t.robot[0].pin > 0);
});

test('tab ngủ lâu rồi mở lại không làm treo trang', () => {
  const k = taoKho({ so: 8, hat: 1 }), t = performance.now(); k.buoc(3600);
  assert.ok(performance.now() - t < 50); assert.ok(k.t.robot.every((r) => Number.isFinite(r.x)));
});

test('mỗi chỗ để kệ có một mã riêng theo khu, từ A1 đến I8', () => {
  const ma = Array.from({ length: W * H }, (_, c) => c).filter(laKe).map(tenKe);
  assert.deepEqual([o(2, 1), o(5, 1), o(2, 2), o(7, 1), o(2, 4), o(15, 8)].map(tenKe), ['A1', 'A4', 'A5', 'B1', 'D1', 'I8']);
  assert.equal(new Set(ma).size, 72);
});

test('robot đứng yên nhận lệnh từ hệ thống, rồi tới đúng kệ và đúng trạm ghi trong lệnh', () => {
  const k = taoKho({ so: 5, hat: 9 }), nho = k.t.robot.map(() => ({})); let nhan = 0, nang = 0, lay = 0;
  chay(k, 240, () => k.t.robot.forEach((r, i) => {
    const c = nho[i];
    if (r.viec === 'nhan') {
      if (c.viec !== 'nhan') { nhan++; Object.assign(c, { o: r.o, ma: r.ma, tram: r.tram, gui: 0 }); }
      assert.equal(r.o, c.o); assert.ok(r.tram >= 0); assert.ok(k.daGui(r) >= c.gui && k.daGui(r) <= 1); c.gui = k.daGui(r);
    } else if (c.viec === 'nhan') { assert.equal(r.viec, 'toiKe'); assert.ok(c.gui > .85, `lệnh mới bay được ${c.gui}`); }
    if (r.viec === 'nang') { nang++; assert.equal(r.o, c.ma); }
    if (r.viec === 'lay') { lay++; assert.equal(r.o, TRAM[c.tram][0]); assert.equal(r.ma, c.ma); }
    c.viec = r.viec;
  }));
  assert.ok(nhan > 10 && nang && lay);
});

test('hệ thống luôn có đơn chờ, giao theo thứ tự, kệ người xem gọi được lên đầu hàng', () => {
  const k = taoKho({ so: 2, hat: 3 });
  assert.equal(k.t.don.length, 4);
  const dau = k.t.don.slice(0, 2); chay(k, 2);
  assert.deepEqual(k.t.robot.slice(0, 2).map((r) => r.ma), dau); assert.equal(k.t.don.length, 4);
  const cuoi = k.t.don[3];
  assert.equal(k.goiKe(cuoi), true); assert.equal(k.t.don[0], cuoi); assert.equal(k.t.don.length, 4);
  assert.equal(k.goiKe(cuoi), false); assert.equal(k.goiKe(dau[0]), false);
});

test('bảng lệnh nói rõ từng robot nhận lệnh gì và đang làm gì', () => {
  const k = taoKho({ so: 1, hat: 4 }), r = k.t.robot[0], thay = {};
  assert.deepEqual(k.lenh(r), ['Chưa có lệnh', 'Đang chờ hệ thống giao lệnh']);
  assert.deepEqual(k.lenh(k.t.robot[1]), ['Chưa có lệnh', 'Đang ở ô sạc']);
  k.goiKe(o(8, 4));
  chay(k, 60, () => { if (r.ma === o(8, 4)) thay[r.viec] = k.lenh(r); });
  assert.deepEqual(thay.nhan, ['Lấy kệ E2, giao trạm 1', 'Đang nhận lệnh từ hệ thống']);
  assert.equal(thay.toiKe[1], 'Đang tới kệ E2'); assert.equal(thay.nang[1], 'Đã tới E2, đang nâng kệ');
  assert.equal(thay.toiTram[1], 'Đang chở E2 tới trạm 1'); assert.equal(thay.lay[1], 'Đang lấy hàng ở trạm 1');
  assert.equal(thay.tra[1], 'Đang trả kệ về E2'); assert.equal(thay.ha[1], 'Hạ kệ xuống E2, báo đã xong');
});

test('hệ thống giao lần lượt từng robot, robot tới lượt sau đứng chờ lệnh', () => {
  const k = taoKho({ so: 5, hat: 6 }), luc = [];
  k.buoc(.45); assert.equal(k.t.robot.filter((r) => r.viec === 'nhan').length, 1);
  assert.deepEqual(k.lenh(k.t.robot[1]), ['Chưa có lệnh', 'Đang chờ hệ thống giao lệnh']);
  assert.deepEqual(k.lenh(k.t.robot[6]), ['Chưa có lệnh', 'Đang ở ô sạc']);
  for (let i = 1; i < 200; i++) { k.buoc(.05); k.t.robot.forEach((r, j) => { if (r.viec === 'nhan') luc[j] ??= i * .05; }); }
  assert.equal(luc.filter((x) => x !== undefined).length, 5);
  for (let j = 1; j < 5; j++) assert.ok(luc[j] - (luc[j - 1] ?? 0) > .7, `robot ${j + 1}: ${luc}`);
  assert.ok(luc[4] < 5);
});

test('tải trang là kho ở đúng lúc đầu: chưa giao kệ nào, robot ở ô sạc, đơn mới', () => {
  const a = taoKho({ hat: 11 }), b = taoKho({ hat: 12 });
  assert.equal(a.t.xong, 0);
  assert.ok(a.t.robot.every((r) => r.viec === 'sac' && r.o === SAC[r.i] && !r.tai));
  assert.notDeepEqual(a.t.don, b.t.don);
  const ma = readFileSync(new URL('../src/kho/kho.js', import.meta.url), 'utf8');
  assert.equal(ma.match(/k\.buoc\(/g).length, 1, 'chỉ vòng vẽ mới được cho kho chạy, không chạy ngầm trước khi hiện');
});

test('lời báo của kho chỉ dành cho máy đọc màn hình, không hiện thành ghi chú', () => {
  const kieu = readFileSync(new URL('../src/kieu.css', import.meta.url), 'utf8'), luat = [...kieu.matchAll(/(?:^|\})\.tin\{([^}]*)\}/gm)];
  assert.equal(luat.length, 1);
  assert.match(luat[0][1], /position:absolute.*width:1px.*clip-path:inset\(50%\)/);
});
