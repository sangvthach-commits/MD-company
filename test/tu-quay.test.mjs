import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NGHI, taoTuQuay, TOC } from '../src/robot/tu-quay.js';

function dung(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = { ban: false, chay: 0 };
  s.q = taoTuQuay(() => s.ban, () => { s.chay++; });
  s.qua = (ms) => t.mock.timers.tick(ms);
  s.q.cham(); s.q.thay(true); s.qua(NGHI);
  return s;
}

test('robot trang chủ tự xoay chậm: một vòng mất từ 25 tới 60 giây', (t) => {
  const s = dung(t), vong = 2 * Math.PI / s.q.buoc(1);
  assert.ok(s.q.dang() && s.chay > 0);
  assert.equal(s.q.buoc(1), TOC);
  assert.ok(vong >= 25 && vong <= 60, `${vong} giây`);
});

test('mở trang là robot xoay ngay, không phải đợi', () => {
  const q = taoTuQuay(() => false, () => {});
  q.thay(true);
  assert.ok(q.dang());
});

test('người xem chạm vào thì dừng xoay ngay, để yên một lúc mới xoay lại', (t) => {
  const s = dung(t);
  s.q.cham();
  assert.equal(s.q.buoc(1), 0);
  s.qua(NGHI - 1); s.q.cham(); s.qua(NGHI - 1); // chạm tiếp thì tính lại từ đầu
  assert.equal(s.q.dang(), false);
  const truoc = s.chay;
  s.qua(1);
  assert.ok(s.q.dang() && s.chay > truoc);
});

test('đang giữ tay hoặc đang mở vỏ thì không tự xoay dù đã hết giờ nghỉ', (t) => {
  const s = dung(t);
  s.ban = true; s.q.cham(); const truoc = s.chay; s.qua(NGHI * 5);
  assert.equal(s.q.buoc(1), 0);
  assert.equal(s.chay, truoc);
});

test('cuộn qua chỗ khác thì ngừng xoay cho nhẹ máy, cuộn lại thì xoay tiếp', (t) => {
  const s = dung(t);
  s.q.thay(false);
  assert.equal(s.q.buoc(1), 0);
  const truoc = s.chay;
  s.q.thay(true);
  assert.ok(s.q.dang() && s.chay > truoc);
});
