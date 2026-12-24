import test from 'node:test';
import assert from 'node:assert/strict';
import { H, laKe, SAC, taoKho, TRAM, W } from '../src/kho/mo-phong.js';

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
  for (let i = 0; i < 400 && k.t.robot[0].viec !== 'lay'; i++) k.buoc(.05);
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
