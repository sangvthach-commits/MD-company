import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { docNoiDung } from '../cong-cu/noi-dung.mjs';
import { taoTrang } from '../src/trang.mjs';
import { banThieu } from './ban-thieu.mjs';

const goc = docNoiDung(JSON.stringify(banThieu()));
const bam = { chu400: 'c4.woff2', tieuDe: 'td.woff2', tieuDeViet: 'tdv.woff2', robotDau: 'rd.webp', robotTrong: 'rt.webp', robotDauNho: 'rdn.webp', robotTrongNho: 'rtn.webp', bieuTuong: 'b.svg', chiaSe: 'chia-se.jpg' };
const tao = (n = goc, them = {}) => taoTrang(n, { css: 'body{}', js: 'chinh.js', anh: {}, xemThu: false, bam, ...them });
const dem = (s, r) => [...s.matchAll(r)].length;

test('một tiêu đề chính, tiếng Việt, không nhảy cấp tiêu đề', () => {
  const h = tao();
  assert.equal(dem(h, /<h1[ >]/g), 1); assert.match(h, /<html lang="vi"/);
  const cap = [...h.matchAll(/<h(\d)[ >]/g)].map((m) => +m[1]);
  cap.reduce((a, b) => { assert.ok(b <= a + 1, `h${a} rồi h${b}`); return b; });
});
test('mọi chữ trong nội dung đều có trên trang khi chưa chạy JavaScript', () => {
  const h = tao();
  const thay = (s) => assert.ok(h.includes(s), s);
  for (const l of goc.robot.linhKien) { thay(l.ten); thay(l.congDung); }
  for (const v of [...goc.nhom.thanhVien, goc.nhom.huongDan]) thay(v.ten);
  for (const g of goc.loTrinh.muc) { thay(g.ten); thay(g.moTa); }
  for (const g of goc.chucNang.muc) thay(g.ten);
  for (const g of goc.huongPhatTrien.muc) thay(g.ten);
  assert.ok(!h.includes('Mô phỏng trên trình duyệt'), 'đã bỏ dòng ghi chú dưới kho');
});
test('phần robot, chức năng và kho chỉ có tiêu đề, không có câu dẫn', () => {
  const h = tao();
  for (const m of ['robot', 'chucNang', 'kho']) { assert.equal(goc[m].loiDan, undefined); assert.ok(h.includes(`<h2>${goc[m].tieuDe}</h2></div>`), m); }
  for (const c of ['Robot chui vào gầm kệ', 'Đây là mục tiêu của đề tài', 'Hệ thống gửi lệnh', 'Chạm vào một kệ', 'undefined']) assert.ok(!h.includes(c), c);
});
test('kho mini có sẵn nút, dòng trạng thái và khung vẽ, để trang không nhảy khi mã tải xong', () => {
  const kho = tao().split('id="kho-khung"')[1].split('</section>')[0];
  assert.match(kho, /<canvas class="san-kho"/);
  assert.equal(kho.match(/<button[^>]* disabled/g)?.length, 6);
  assert.match(kho, /<p class="tin" role="status"><\/p>/, 'chỗ báo kết quả để trống tới khi người xem bấm');
  assert.equal(kho.match(/<li/g)?.length, 8, 'bảng lệnh có sẵn một dòng cho mỗi robot');
  assert.match(kho, /class="don-cho"/);
  const [dau, san] = kho.split('class="kho-san"');
  assert.match(dau, /<h2>/); assert.doesNotMatch(dau, /<button|<canvas/, 'tắt JavaScript thì cột nút và bản đồ ẩn, tiêu đề vẫn còn');
  assert.ok(san.indexOf('don-cho') < san.indexOf('<canvas'), 'đơn chờ nằm ngay trên bản đồ, để đơn bay xuống đúng cột');
});

test('có chỗ gắn hai robot 3D và kho mini, robot có ảnh sẵn khi chưa chạy 3D', () => {
  const h = tao();
  for (const i of ['robot-khung', 'robot-trong', 'kho-khung']) assert.match(h, new RegExp(`id="${i}"`));
  assert.match(h, /id="robot-trong" data-san=""/); assert.ok(!h.includes('data-lam'), 'phần bên trong robot không có nút'); assert.match(h, /class="ghi-chu"/);
  assert.match(h, /id="robot-khung"[^>]*><img src="rd\.webp"/); assert.match(h, /id="robot-trong"[^>]*><img src="rt\.webp"/);
});
test('mỗi linh kiện là một nút để chỉ lên robot, đủ tên và công dụng cho nhãn 3D', () => {
  const h = tao();
  for (const l of goc.robot.linhKien) assert.match(h, new RegExp(`<button[^>]*data-ma="${l.ma}" data-chi="${l.ma}"[^>]*><span[^>]*>[^<]+</span><span[^>]*>[^<]+</span></button>`));
});
test('phần vì sao không còn dòng ghi chú về robot nhỏ', () => { assert.equal(goc.matSan, undefined); assert.doesNotMatch(tao(), /mat-san|Robot nhỏ đang chạy|không phải phần mềm của robot thật/); });
test('không tải gì từ nơi khác', () => assert.equal(dem(tao(), /(?:src|href)="(?:https?:)?\/\//g), 0));
test('id không trùng nhau', () => { const id = [...tao().matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(id).size, id.length); });
test('ký tự đặc biệt trong nội dung không phá trang', () => {
  const n = structuredClone(goc); n.nhom.thanhVien[0].ten = '<img src=x onerror=alert(1)> & "A"';
  const h = tao(n); assert.ok(!h.includes('<img src=x')); assert.ok(h.includes('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;A&quot;'));
});
test('xem thử thì hiện nhãn cần bổ sung, bản đăng thì không', () => {
  assert.ok(dem(tao(goc, { xemThu: true }), /class="thieu"/g) >= 4);
  assert.equal(dem(tao(), /class="thieu"/g), 0);
});
test('có ảnh thì dùng ảnh, chưa có thì chỉ hiện tên, không để ô trống', () => {
  const n = structuredClone(goc); n.nhom.thanhVien[0].anh = 'sang.jpg';
  const h = tao(n, { anh: { 'sang.jpg': { webp: 's.webp', jpg: 's.jpg', rong: 640, cao: 800 } } });
  assert.match(h, /srcset="s\.webp"/); assert.match(h, /width="640" height="800"/); assert.match(h, /alt="Đỗ Tiến Sang"/);
  assert.equal(dem(h, /class="chan-dung"/g), 1); assert.equal(dem(tao(), /class="chan-dung"/g), 0);
});
test('ảnh chia sẻ và địa chỉ chỉ có khi đã có tên miền', () => {
  assert.doesNotMatch(tao(), /og:image/);
  const n = structuredClone(goc); n.trang.diaChi = 'https://vi-du.example/web/';
  assert.match(tao(n), /property="og:image" content="https:\/\/vi-du\.example\/web\/chia-se\.jpg"/);
});

test('chỉ mảng nền lớn mang lớp "xanh", vì đường đi đổi sang nét trắng ở những chỗ đó', () => {
  const the = [...tao().matchAll(/<(\w+)[^>]*class="[^"]*\bxanh\b[^"]*"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(the)].sort(), ['footer', 'section']);
});

test('trang biết có JavaScript trước khi vẽ lần đầu, để nút ở màn hình đầu không hiện muộn làm chữ nhảy', () => {
  const dau = tao().split('</head>')[0], ma = dau.match(/<script>([^<]+)<\/script>/)?.[1];
  assert.match(ma ?? '', /classList\.add\('co-js'\)/);
  // chính sách bảo mật chỉ cho chạy đúng đoạn mã này
  assert.ok(dau.includes(`script-src 'self' 'sha256-${createHash('sha256').update(ma).digest('base64')}'`));
});

test('màn hình đầu không có nút, không có dòng ghi chú', () => {
  const dau = tao().match(/<section class="mo-dau[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(dau, /<button|<a /);
  assert.doesNotMatch(readFileSync('src/robot/robot3d.js', 'utf8'), /Bấm (vào robot|chấm)/);
});

test('không còn nút và chế độ "Xem trang như robot thấy"', () => {
  assert.doesNotMatch(tao(), /nut-mat-san|như robot thấy|Trở lại bình thường/);
  for (const f of ['src/duong/duong.js', 'src/kieu.css']) assert.doesNotMatch(readFileSync(f, 'utf8'), /nhin-robot|nut-mat-san|o-kin|ke-hang/, f);
});
