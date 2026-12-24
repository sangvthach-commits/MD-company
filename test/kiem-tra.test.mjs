import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { kiemTraDist } from '../cong-cu/kiem-tra.mjs';

let d;
const html = (b) => writeFile(join(d, 'index.html'), `<!doctype html><title>x</title><body>${b}</body>`);
beforeEach(async () => { d = await mkdtemp(join(tmpdir(), 'mddist-')); });
afterEach(() => rm(d, { recursive: true, force: true }));

test('trang sạch thì không có lỗi', async () => {
  await writeFile(join(d, 'a.webp'), 'x');
  await html('<h2 id="nhom">N</h2><a href="#nhom">x</a><img src="a.webp">');
  assert.deepEqual((await kiemTraDist(d, { dang: true })).loi, []);
});
test('bắt link nội bộ hỏng và file thiếu', async () => {
  await html('<a href="#khong-co">x</a><img src="mat.webp">');
  const { loi } = await kiemTraDist(d, { dang: false });
  assert.ok(loi.some((l) => l.includes('#khong-co'))); assert.ok(loi.some((l) => l.includes('mat.webp')));
});
test('bắt mã lấy từ trang khác', async () => {
  await html('<script src="https://cdn.example.com/a.js"></script>');
  assert.match((await kiemTraDist(d, { dang: false })).loi.join(), /cdn\.example\.com/);
});
test('quá dung lượng thì báo lỗi', async () => {
  await html('x'); await writeFile(join(d, 'robot3d-A1.js'), randomBytes(11 * 1024));
  assert.match((await kiemTraDist(d, { dang: false })).loi.join(), /Robot 3D.*10/);
});
test('ảnh có nhiều cỡ: khách chỉ tải một cỡ nên chỉ tính cỡ lớn nhất', async () => {
  await writeFile(join(d, 'to.webp'), randomBytes(40 * 1024)); await writeFile(join(d, 'nho.webp'), randomBytes(20 * 1024));
  await html('<img src="to.webp" srcset="nho.webp 640w, to.webp 1000w">');
  const kb = (await kiemTraDist(d, { dang: false })).bang[0].kb;
  assert.ok(kb >= 40 && kb < 42, `${kb} KB`);
});
test('còn nhãn cần bổ sung thì chỉ chặn lúc đăng', async () => {
  await html('<mark class="thieu">cần bổ sung</mark>');
  assert.deepEqual((await kiemTraDist(d, { dang: false })).loi, []);
  assert.match((await kiemTraDist(d, { dang: true })).loi.join(), /cần bổ sung/);
});
