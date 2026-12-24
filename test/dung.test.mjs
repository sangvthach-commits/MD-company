import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { dung } from '../cong-cu/dung.mjs';
import { banThieu } from './ban-thieu.mjs';

const goc = banThieu();
const trongTam = async (viec) => {
  const d = await mkdtemp(join(tmpdir(), 'mdab-'));
  try { await viec(d); } finally { await rm(d, { recursive: true, force: true }); }
};
// không dùng ảnh thật của nhóm, để thêm hay đổi ảnh không làm hỏng kiểm thử
const ghi = async (d, sua = () => {}) => { const o = structuredClone(goc); for (const v of [...o.nhom.thanhVien, o.nhom.huongDan]) v.anh = ''; sua(o); await writeFile(join(d, 'noi-dung.json'), JSON.stringify(o, null, 2)); };
const dayDu = (o) => {
  for (const v of [...o.nhom.thanhVien, o.nhom.huongDan]) v.vaiTro = 'Thành viên';
  o.lienHe.email = 'nhom@example.com'; o.trang.diaChi = 'https://vi-du.example';
  for (const k of Object.keys(o.xacNhanTruocKhiDang)) o.xacNhanTruocKhiDang[k] = true;
};

test('dựng ra trang chạy được, đúng mức dung lượng, có font và hai phần tải sau', () => trongTam(async (d) => {
  await ghi(d);
  const { loi, bang, thieu } = await dung({ duAn: d, ra: join(d, 'dist') });
  assert.deepEqual(loi, []);
  assert.ok(thieu.includes('lienHe.email'));
  for (const b of bang) assert.ok(b.kb > 0 && b.kb <= b.toiDa, JSON.stringify(b));
  const ten = await readdir(join(d, 'dist/tai'));
  for (const r of [/^chu-400-\w+\.woff2$/, /^tieu-de-\w+\.woff2$/, /^tieu-de-viet-\w+\.woff2$/, /^robot-dau-\w+\.webp$/, /^robot-trong-\w+\.webp$/, /^duong-\w+\.js$/, /^chinh-\w+\.js$/, /^robot3d-\w+\.js$/, /^kho-\w+\.js$/, /^bieu-tuong-\w+\.svg$/]) assert.ok(ten.some((t) => r.test(t)), String(r));
  // robot 3D vẽ ở luồng nền: file riêng, tự đủ, và robot3d gọi đúng tên file đó
  const tho = ten.find((t) => /^robot3d-tho-\w+\.js$/.test(t)) ?? assert.fail('thiếu file vẽ nền của robot 3D');
  const goi = await Promise.all(ten.filter((t) => t.endsWith('.js') && t !== tho).map((t) => readFile(join(d, 'dist/tai', t), 'utf8')));
  assert.ok(goi.some((m) => m.includes(tho) && m.includes('new Worker')), 'không file nào gọi ' + tho);
  assert.doesNotMatch(await readFile(join(d, 'dist/tai', tho), 'utf8'), /\bimport\b/);
  const html = await readFile(join(d, 'dist/index.html'), 'utf8');
  // điện thoại tải ảnh robot cỡ nhỏ
  for (const t of ['robot-dau', 'robot-trong']) {
    const [, nho, to] = new RegExp(`srcset="(tai/${t}-640-\\w+\\.webp) 640w, (tai/${t}-\\w+\\.webp) 1000w" sizes="[^"]+"`).exec(html) ?? assert.fail(`thiếu ảnh nhỏ ${t}`);
    const [a, b] = await Promise.all([nho, to].map((f) => readFile(join(d, 'dist', f))));
    assert.equal((await sharp(a).metadata()).width, 640);
    assert.ok(a.length < b.length * .65, `${t}: ${a.length} / ${b.length}`);
  }
  assert.match(html, /@font-face/); assert.match(html, /class="thieu"/); assert.doesNotMatch(html, /undefined/);
}));
test('bản đăng bị chặn khi còn thiếu, và nói rõ thiếu gì', () => trongTam(async (d) => {
  await ghi(d);
  await assert.rejects(dung({ duAn: d, ra: join(d, 'dist'), dang: true }), /lienHe\.email/);
  await assert.rejects(access(join(d, 'dist')));
}));
test('bản đăng đủ thông tin thì có ảnh chia sẻ 1200x630 và không còn chỗ cần bổ sung', () => trongTam(async (d) => {
  await ghi(d, dayDu);
  const { loi } = await dung({ duAn: d, ra: join(d, 'dist'), dang: true });
  assert.deepEqual(loi, []);
  const t = (await readdir(join(d, 'dist/tai'))).find((x) => x.startsWith('chia-se-'));
  const { width, height } = await sharp(await readFile(join(d, 'dist/tai', t))).metadata();
  assert.deepEqual([width, height], [1200, 630]);
  assert.doesNotMatch(await readFile(join(d, 'dist/index.html'), 'utf8'), /class="thieu"/);
}));
test('dựng hỏng thì trang đã dựng lần trước còn nguyên', () => trongTam(async (d) => {
  await ghi(d);
  await dung({ duAn: d, ra: join(d, 'dist') });
  const cu = await readFile(join(d, 'dist/index.html'), 'utf8');
  await ghi(d, (o) => { o.nhom.thanhVien[0].anh = 'khong-co.jpg'; });
  await assert.rejects(dung({ duAn: d, ra: join(d, 'dist') }), /khong-co\.jpg/);
  assert.equal(await readFile(join(d, 'dist/index.html'), 'utf8'), cu);
}));

test('hai lần dựng cùng lúc (đang mở xem thử mà chạy thêm lệnh dựng) không phá nhau', () => trongTam(async (d) => {
  await ghi(d);
  const ra = join(d, 'dist');
  await Promise.all([dung({ duAn: d, ra }), new Promise((r) => setTimeout(r, 60)).then(() => dung({ duAn: d, ra }))]);
  const trang = await readFile(join(ra, 'index.html'), 'utf8');
  for (const [f] of trang.matchAll(/tai\/[\w-]+\.\w+/g)) await access(join(ra, f));
  assert.deepEqual((await readdir(d)).filter((t) => t.startsWith('dist')), ['dist'], 'không để lại thư mục tạm');
}));
