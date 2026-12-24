import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { xuLyAnh } from '../cong-cu/anh.mjs';

sharp.cache(false); // chỉ để dọn được thư mục tạm trên Windows
let d;
before(async () => { d = await mkdtemp(join(tmpdir(), 'mdanh-')); });
after(() => rm(d, { recursive: true, force: true }));

test('ảnh điện thoại xoay bằng EXIF ra đúng chiều', async () => {
  const xanh = await sharp({ create: { width: 1000, height: 2000, channels: 3, background: '#0000ff' } }).png().toBuffer();
  const f = join(d, 'xoay.jpg');
  await sharp({ create: { width: 2000, height: 2000, channels: 3, background: '#ff0000' } })
    .composite([{ input: xanh, left: 1000, top: 0 }]).withMetadata({ orientation: 6 }).jpeg().toFile(f);
  const k = await xuLyAnh(f, d);
  const { data, info } = await sharp(join(d, k.webp)).raw().toBuffer({ resolveWithObject: true });
  const mau = (x, y) => data[(y * info.width + x) * info.channels];
  assert.ok(mau(info.width >> 1, 10) > 200, 'phía trên phải đỏ');
  assert.ok(mau(info.width >> 1, info.height - 10) < 60, 'phía dưới phải xanh');
  assert.equal(info.width, k.rong); assert.equal(info.height, k.cao);
});
test('ảnh rất lớn, nhiều chi tiết vẫn dưới 60 KB', async () => {
  const f = join(d, 'to.jpg');
  await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#888', noise: { type: 'gaussian', mean: 128, sigma: 60 } } }).jpeg({ quality: 95 }).toFile(f);
  const k = await xuLyAnh(f, d);
  assert.ok((await stat(join(d, k.webp))).size <= 60 * 1024);
  assert.equal((await sharp(join(d, k.webp)).metadata()).exif, undefined, 'không được giữ vị trí chụp');
});
test('file iPhone HEIC không đọc được thì chỉ cách đổi', async () => {
  const f = join(d, 'a.heic'); await writeFile(f, 'khong phai anh');
  await assert.rejects(xuLyAnh(f, d), /a\.heic.*JPG/s);
});
test('không có file ảnh thì nói rõ tên', () => assert.rejects(xuLyAnh(join(d, 'mat.jpg'), d), /mat\.jpg/));
