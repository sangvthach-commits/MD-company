import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { docNoiDung, timChoThieu } from '../cong-cu/noi-dung.mjs';
import { dung } from '../cong-cu/dung.mjs';
import { kiemTraDist } from '../cong-cu/kiem-tra.mjs';
import { taoTrang, taoXemThem } from '../src/trang.mjs';
import { banThieu } from './ban-thieu.mjs';

const voi = (...muc) => { const o = banThieu(); o.xemThem.muc = muc; return JSON.stringify(o); };
const doc = (...muc) => docNoiDung(voi(...muc));
const bam = { chu400: 'c.woff2', tieuDe: 'd.woff2', tieuDeViet: 'v.woff2', robotDau: 'rd.webp', robotTrong: 'rt.webp', robotDauNho: 'rdn.webp', robotTrongNho: 'rtn.webp', bieuTuong: 'b.svg', chiaSe: 'cs.jpg' };
const tao = (n, tep = {}) => taoXemThem(n, { css: 'body{}', js: 'phu.js', tep, xemThu: false, bam });
const trongTam = async (viec) => {
  const d = await mkdtemp(join(tmpdir(), 'mdxt-'));
  try { await viec(d); } finally { await rm(d, { recursive: true, force: true }); }
};

test('danh sách được để trống, các ô phụ để trống không bị coi là thiếu', () => {
  assert.ok(doc());
  const n = doc({ ten: 'Bài báo', moTa: '', ngay: '', tep: '', link: 'https://vi-du.example/bai-1234567890.html' });
  assert.ok(!timChoThieu(n).some((x) => x.startsWith('xemThem')));
});
test('mỗi mục phải có đúng một thứ để mở: file hoặc link', () => {
  assert.throws(() => doc({ ten: 'A' }), /xemThem\.muc\[0\].*tep.*link/);
  assert.throws(() => doc({ ten: 'A', tep: 'a.pdf', link: 'https://a.vn' }), /xemThem\.muc\[0\].*tep.*link/);
});
test('chặn link lạ và tên file không dùng được', () => {
  assert.throws(() => doc({ ten: 'A', link: 'javascript:alert(1)' }), /https:\/\//);
  assert.throws(() => doc({ ten: 'A', tep: '../bi-mat.pdf' }), /xemThem\.muc\[0\]\.tep/);
  assert.throws(() => doc({ ten: 'A', tep: 'chay.exe' }), /pdf/);
  assert.ok(doc({ ten: 'A', tep: 'Báo cáo 0912345678 (bản 2).PDF' }));
});

test('menu trang chính mở sang trang riêng, danh sách không nằm trong trang chính', () => {
  const h = taoTrang(doc({ ten: 'Bài báo thử', link: 'https://vi-du.example/a' }), { css: '', js: 'chinh.js', anh: {}, xemThu: false, bam });
  assert.match(h, /<nav[^>]*>.*<a href="xem-them\.html">Xem thêm<\/a>.*<\/nav>/);
  assert.ok(!h.includes('Bài báo thử'));
});
test('trang riêng: một tiêu đề chính, menu dẫn ngược về đúng phần của trang chính', () => {
  const h = tao(doc());
  assert.equal([...h.matchAll(/<h1[ >]/g)].length, 1); assert.match(h, /<h1>Xem thêm về dự án<\/h1>/);
  assert.match(h, /<title>Xem thêm về dự án/);
  assert.match(h, /href="\.\/#robot"/); assert.match(h, /class="hieu" href="\.\/"/);
  assert.match(h, /<a href="xem-them\.html" aria-current="page">/);
  assert.match(h, /<script type="module" src="phu\.js">/);
});
test('bấm logo ở trang chính về #trang-chu', () => {
  const h = taoTrang(doc(), { css: '', js: 'chinh.js', anh: {}, xemThu: false, bam });
  assert.match(h, /class="hieu" href="#trang-chu"/); assert.match(h, /id="trang-chu"/); assert.ok(!h.includes('dau-trang'));
});
test('chưa có tài liệu thì nói rõ, không để trang trống', () => {
  assert.match(tao(doc()), /Nhóm sẽ đăng/);
  assert.doesNotMatch(tao(doc({ ten: 'A', link: 'https://a.vn' })), /Nhóm sẽ đăng/);
});
test('mỗi tài liệu là một đường dẫn mở ở thẻ mới, ghi rõ loại file, độ nặng hoặc tên trang báo', () => {
  const h = tao(doc({ ten: 'Báo <1>', moTa: 'Tóm tắt', ngay: '12/2026', tep: 'Báo cáo.pdf' }, { ten: 'Tin', link: 'https://www.vi-du.example/a?b=1&c=2' }), { 'Báo cáo.pdf': 2.4 * 1024 * 1024 });
  assert.match(h, /<a href="tep\/B%C3%A1o%20c%C3%A1o\.pdf" target="_blank" rel="noopener">/);
  assert.match(h, /Báo &lt;1&gt;/); assert.match(h, /Tóm tắt/); assert.match(h, /12\/2026/); assert.match(h, /PDF, 2,4 MB/);
  assert.match(h, /href="https:\/\/www\.vi-du\.example\/a\?b=1&amp;c=2"/); assert.match(h, />vi-du\.example</);
});

test('dựng trang: chép đúng file có trong danh sách, không nặng thêm lần tải đầu', () => trongTam(async (d) => {
  const ghi = async (...muc) => { const o = JSON.parse(voi(...muc)); for (const v of [...o.nhom.thanhVien, o.nhom.huongDan]) v.anh = ''; await writeFile(join(d, 'noi-dung.json'), JSON.stringify(o)); };
  const ra = join(d, 'dist');
  await mkdir(join(d, 'xem-them'));
  await writeFile(join(d, 'xem-them', 'Báo cáo 1.pdf'), Buffer.alloc(400 * 1024, 7)); await writeFile(join(d, 'xem-them', 'nhap.pdf'), 'nháp');
  await ghi({ ten: 'Báo cáo', tep: 'Báo cáo 1.pdf' });
  const { loi, bang } = await dung({ duAn: d, ra });
  assert.deepEqual(loi, []); assert.ok(bang[0].kb < 150);
  assert.equal((await readFile(join(ra, 'tep', 'Báo cáo 1.pdf'))).length, 400 * 1024);
  await assert.rejects(access(join(ra, 'tep', 'nhap.pdf')), 'file chưa ghi vào danh sách thì không đưa lên mạng');
  assert.match(await readFile(join(ra, 'xem-them.html'), 'utf8'), /PDF, 400 KB/);
  // máy dựng trên mạng phân biệt chữ hoa, chữ thường
  await ghi({ ten: 'Báo cáo', tep: 'báo cáo 1.PDF' });
  await assert.rejects(dung({ duAn: d, ra }), /báo cáo 1\.PDF.*Báo cáo 1\.pdf/s);
}));
test('kiểm tra cả trang phụ: file thiếu và link về phần không có đều bị bắt', () => trongTam(async (d) => {
  await writeFile(join(d, 'index.html'), '<h2 id="nhom">N</h2><a href="phu.html">x</a>');
  await writeFile(join(d, 'phu.html'), '<a href="./">v</a><a href="./#nhom">n</a>');
  assert.deepEqual((await kiemTraDist(d, { dang: true })).loi, []);
  await writeFile(join(d, 'phu.html'), '<a href="./#mat">m</a><a href="tep/a.pdf">p</a>');
  const { loi } = await kiemTraDist(d, { dang: true });
  assert.ok(loi.some((l) => l.includes('#mat'))); assert.ok(loi.some((l) => l.includes('tep/a.pdf')));
}));

/* ---------- Bố cục: tin mới nhất nổi bật, tài liệu theo tuyến ngày, cột bài báo ---------- */
const phan = (h, ma) => h.split(`id="${ma}"`)[1].split('</section>')[0];
const coTen = (h, ma) => [...phan(h, ma).matchAll(/target="_blank" rel="noopener">([^<]+)<\/a>/g)].map((m) => m[1]);
const lk = (ten, ngay, them) => ({ ten, ngay, link: 'https://vi-du.example/a', ...them });

test('ngày chỉ nhận ngày/tháng/năm, tháng/năm hoặc năm, và phải có thật', () => {
  for (const ngay of ['24/12/2026', '1/2/2026', '12/2026', '2026', '']) assert.ok(doc(lk('A', ngay)), ngay);
  for (const ngay of ['2026-12-24', '31/02/2026', '13/2026', 'hôm qua']) assert.throws(() => doc(lk('A', ngay)), /xemThem\.muc\[0\]\.ngay.*24\/12\/2026/, ngay);
});
test('mục mới nhất lên ô nổi bật, còn lại tự xếp từ mới tới cũ, mục không ghi ngày xuống cuối', () => {
  const h = tao(doc(lk('Không ngày'), lk('Cũ', '2025'), lk('Mới nhất đây', '24/12/2026'), lk('Giữa', '11/2026'), lk('Đầu tháng', '02/12/2026')));
  assert.deepEqual(coTen(h, 'moi-nhat'), ['Mới nhất đây']);
  assert.deepEqual(coTen(h, 'bai-bao'), ['Đầu tháng', 'Giữa', 'Cũ', 'Không ngày']);
});
test('file vào cột tài liệu, link vào cột bài báo, ghi "loai" thì theo "loai"', () => {
  const h = tao(doc(lk('Đầu', '2026'), { ten: 'File', tep: 'a.pdf' }, lk('Link'), lk('Tài liệu trên mạng', '', { loai: 'tài liệu' }), { ten: 'Bài báo pdf', tep: 'b.pdf', loai: 'bài báo' }), { 'a.pdf': 1024, 'b.pdf': 1024 });
  assert.deepEqual(coTen(h, 'tai-lieu'), ['File', 'Tài liệu trên mạng']);
  assert.deepEqual(coTen(h, 'bai-bao'), ['Link', 'Bài báo pdf']);
  assert.throws(() => doc(lk('A', '', { loai: 'tin' })), /xemThem\.muc\[0\]\.loai.*tài liệu.*bài báo/);
});
test('ngày hiện to phần ngày, nhỏ phần năm, máy đọc được', () => {
  const h = tao(doc(lk('Đầu', '2027'), lk('A', '4/12/2026'), lk('B', '11/2026'), lk('C', '2025')));
  assert.match(h, /<time datetime="2026-12-04"><b>04\/12<\/b> 2026<\/time>/);
  assert.match(h, /<time datetime="2026-11"><b>11<\/b> 2026<\/time>/);
  assert.match(h, /<time datetime="2025"><b>2025<\/b><\/time>/);
});
test('cột chưa có gì vẫn hiện và nói rõ', () => {
  const h = tao(doc(lk('Một bài', '2026')));
  assert.match(phan(h, 'tai-lieu'), /Chưa có tài liệu nào/); assert.match(phan(h, 'bai-bao'), /Chưa có bài báo nào khác/);
});
test('ảnh của mục: cắt ngang, nén nhẹ, thiếu ảnh thì chỉ đúng thư mục', () => trongTam(async (d) => {
  const { default: sharp } = await import('sharp');
  const ghi = async (...muc) => { const o = JSON.parse(voi(...muc)); for (const v of [...o.nhom.thanhVien, o.nhom.huongDan]) v.anh = ''; await writeFile(join(d, 'noi-dung.json'), JSON.stringify(o)); };
  await ghi(lk('A', '', { anh: 'bia.png' }));
  await assert.rejects(dung({ duAn: d, ra: join(d, 'dist') }), /bia\.png.*xem-them/s);
  await mkdir(join(d, 'xem-them'));
  await sharp({ create: { width: 2000, height: 1500, channels: 3, background: '#0047b3' } }).png().toFile(join(d, 'xem-them', 'bia.png'));
  assert.deepEqual((await dung({ duAn: d, ra: join(d, 'dist') })).loi, []);
  const h = await readFile(join(d, 'dist', 'xem-them.html'), 'utf8');
  const f = /<img[^>]* src="(tai\/[^"]+\.jpg)"[^>]*width="960" height="600"/.exec(h);
  assert.ok(f, 'ảnh phải ghi sẵn bề rộng, bề cao để trang không nhảy');
  const m = await sharp(join(d, 'dist', f[1])).metadata(); assert.deepEqual([m.width, m.height], [960, 600]);
}));
