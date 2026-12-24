import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docNoiDung, timChoThieu, thoat, LoiNoiDung } from '../cong-cu/noi-dung.mjs';
import { banThieu, that } from './ban-thieu.mjs';

const goc = JSON.stringify(banThieu(), null, 2);
const sua = (f) => { const o = JSON.parse(goc); f(o); return JSON.stringify(o, null, 2); };
const loi = (vanBan) => { try { docNoiDung(vanBan); } catch (e) { assert.ok(e instanceof LoiNoiDung, String(e)); return e.message; } assert.fail('không báo lỗi'); };

test('file nội dung thật đọc được', () => assert.equal(docNoiDung(that).nhom.thanhVien.length, 4));
test('file có dấu BOM của Notepad vẫn đọc được', () => assert.ok(docNoiDung('\uFEFF' + goc)));

test('thiếu dấu phẩy: chỉ đúng dòng và cách sửa', () => {
  const m = loi('{"a":1\n"b":2}');
  assert.match(m, /dòng 2/i); assert.match(m, /thiếu dấu phẩy/); assert.match(m, /cuối dòng 1/);
});
test('các lỗi gõ khác đều chỉ ra dòng', () => {
  assert.match(loi('{\n"a": 1,\n}'), /dòng 3.*thừa dấu phẩy/i);
  assert.match(loi('{\n"a": "chưa đóng\n}'), /dòng 2.*dấu nháy/i);
  assert.match(loi('{\n"a": “b”}'), /dòng 2.*nháy cong/i);
  assert.match(loi('{\n"a": 1'), /dòng 2.*ngoặc/i);
  assert.match(loi('{\n"a" 1}'), /dòng 2.*hai chấm/i);
});
test('không lộ lỗi tiếng Anh', () => {
  for (const s of ['', '{', '[1,', '{"a":tru}', '{"a":1}}', '{"a":"\\x"}', '{"a":01}']) assert.doesNotMatch(loi(s), /Unexpected|JSON\.parse|token/);
});
test('thiếu mục thì báo tên mục', () => {
  assert.match(loi(sua((o) => delete o.nhom.thanhVien)), /nhom\.thanhVien/);
  assert.match(loi(sua((o) => { o.loTrinh.muc[1] = {}; })), /loTrinh\.muc\[1\]\.ten/);
  assert.match(loi(sua((o) => { o.lienHe.donVi = 'chữ'; })), /lienHe\.donVi/);
});
test('chặn số điện thoại, mã số dài và email riêng', () => {
  assert.match(loi(sua((o) => { o.lienHe.loiDan = 'Gọi 0905 123 456'; })), /lienHe\.loiDan.*điện thoại/);
  assert.match(loi(sua((o) => { o.nhom.loiDan = '+84 905.123.456'; })), /nhom\.loiDan/);
  assert.match(loi(sua((o) => { o.nhom.thanhVien[0].vaiTro = '231140012345'; })), /thanhVien\[0\]/);
  assert.match(loi(sua((o) => { o.nhom.loiDan = 'viết cho a@example.com'; })), /email/);
  assert.match(loi(sua((o) => { o.lienHe.email = 'khong phai email'; })), /lienHe\.email/);
});
test('không chặn nhầm năm và mã linh kiện', () => assert.ok(docNoiDung(sua((o) => { o.moDau.trangThai = '2026–2027, RW57STH56-3004A'; }))));

test('tìm ra chỗ thiếu, ảnh thì không bắt buộc', () => {
  const t = timChoThieu(docNoiDung(goc));
  assert.ok(t.includes('lienHe.email')); assert.ok(t.includes('nhom.thanhVien[1].vaiTro'));
  assert.ok(t.includes('xacNhanTruocKhiDang.banVeRobotLaCuaNhom'));
  assert.ok(!t.some((x) => x.endsWith('.anh')));
});
test('bỏ hẳn vai trò thì không tính là thiếu', () => {
  const n = docNoiDung(sua((o) => { for (const v of o.nhom.thanhVien) delete v.vaiTro; }));
  assert.ok(!timChoThieu(n).some((x) => x.includes('vaiTro')));
});
test('thoát ký tự HTML', () => assert.equal(thoat('<b>&"\''), '&lt;b&gt;&amp;&quot;&#39;'));
test('mã linh kiện và mã chức năng phải là mã trang biết vẽ', () => {
  assert.match(loi(sua((o) => { o.robot.linhKien[1].ma = 'stm32'; })), /linhKien\[1\]\.ma.*pi, stm, lidar/);
  assert.match(loi(sua((o) => { o.chucNang.muc[0].ma = 'pi'; })), /chucNang\.muc\[0\]\.ma.*dinh-vi/);
});
test('chưa có địa chỉ web vẫn đăng được, vì đăng xong mới có địa chỉ', () => {
  assert.ok(!timChoThieu(docNoiDung(goc)).includes('trang.diaChi'));
});
test('bỏ hẳn email thì không tính là thiếu', () => {
  const n = docNoiDung(sua((o) => { delete o.lienHe.email; }));
  assert.ok(!timChoThieu(n).includes('lienHe.email'));
});
test('hai câu xác nhận thì không bỏ được', () => {
  for (const k of ['banVeRobotLaCuaNhom', 'moiNguoiDongYDuaTenVaAnh']) assert.throws(() => docNoiDung(sua((o) => { delete o.xacNhanTruocKhiDang[k]; })), LoiNoiDung);
});
