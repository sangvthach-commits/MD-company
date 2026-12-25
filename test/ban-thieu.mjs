import { readFileSync } from 'node:fs';

export const that = readFileSync(new URL('../noi-dung.json', import.meta.url), 'utf8');
// Bản nội dung cố ý còn thiếu. Nhờ vậy nhóm điền hay sửa noi-dung.json không làm hỏng kiểm thử.
export function banThieu() {
  const o = JSON.parse(that);
  o.nhom.thanhVien.forEach((v, n) => { v.vaiTro = n ? '' : 'Chủ nhiệm đề tài'; });
  o.xemThem.muc = [];
  o.lienHe.email = ''; o.trang.diaChi = '';
  for (const k of Object.keys(o.xacNhanTruocKhiDang)) o.xacNhanTruocKhiDang[k] = false;
  return o;
}
