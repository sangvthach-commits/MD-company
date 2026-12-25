// Đọc noi-dung.json, báo lỗi bằng tiếng Việt và tìm những chỗ còn thiếu.
export class LoiNoiDung extends Error {}

export const thoat = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- Đọc JSON, chỉ đúng dòng sai ---------- */
function doc(s) {
  let i = 0;
  const dong = (vt = i) => s.slice(0, vt).split('\n').length;
  const hong = (loi, vt = i) => { throw new LoiNoiDung(`Dòng ${dong(vt)} của noi-dung.json: ${loi}`); };
  const cach = () => { while (/[ \t\r\n]/.test(s[i] ?? '')) i++; };
  const cuoiTruoc = () => { let k = i; while (k > 0 && /\s/.test(s[k - 1])) k--; return k; };
  const chuoi = () => {
    const dau = i++;
    while (s[i] !== '"') {
      if (i >= s.length || s[i] === '\n') hong('chữ chưa được đóng bằng dấu nháy "', dau);
      if (s[i] === '\\') {
        if (!/^\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.test(s.slice(i, i + 6))) hong('dấu \\ dùng sai chỗ, hãy xóa nó hoặc viết thành \\\\');
        i++;
      } else if (s.charCodeAt(i) < 32) hong('trong chữ có phím Tab hoặc ký tự ẩn, hãy thay bằng dấu cách');
      i++;
    }
    return JSON.parse(s.slice(dau, ++i));
  };
  const phay = (dong2) => {
    cach();
    if (s[i] === ',') { i++; cach(); if (s[i] === dong2) hong(`thừa dấu phẩy ngay trước dấu ${dong2}`); return true; }
    if (s[i] === dong2) { i++; return false; }
    if (i >= s.length) hong(`thiếu dấu ngoặc đóng ${dong2} ở cuối file`);
    const truoc = cuoiTruoc();
    hong(`thiếu dấu phẩy. Hãy thêm dấu , vào cuối dòng ${dong(truoc)}, hoặc kiểm tra dấu nháy "`);
  };
  const giaTri = () => {
    cach();
    const c = s[i];
    if (c === undefined) hong('file bị cụt, thiếu nội dung hoặc thiếu dấu ngoặc đóng');
    if (c === '"') return chuoi();
    if (/[“”‘’']/.test(c)) hong('đang dùng dấu nháy cong hoặc nháy đơn, hãy đổi thành dấu nháy thẳng "');
    if (c === '{') {
      const o = {}; i++; cach();
      if (s[i] === '}') { i++; return o; }
      do {
        cach();
        if (i >= s.length) hong('thiếu dấu ngoặc đóng } ở cuối file');
        if (/[“”‘’']/.test(s[i])) hong('đang dùng dấu nháy cong hoặc nháy đơn, hãy đổi thành dấu nháy thẳng "');
        if (s[i] !== '"') hong('tên mục phải nằm trong dấu nháy "');
        const vt = i, k = chuoi(); cach();
        if (Object.hasOwn(o, k)) hong(`mục "${k}" bị viết hai lần`, vt);
        if (s[i] !== ':') hong(`thiếu dấu hai chấm : sau "${k}"`);
        i++;
        Object.defineProperty(o, k, { value: giaTri(), enumerable: true, writable: true, configurable: true });
      } while (phay('}'));
      return o;
    }
    if (c === '[') {
      const a = []; i++; cach();
      if (s[i] === ']') { i++; return a; }
      do a.push(giaTri()); while (phay(']'));
      return a;
    }
    const m = /^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)(?![\w.])/.exec(s.slice(i, i + 40));
    if (!m) hong('không hiểu giá trị này. Chữ phải nằm trong dấu nháy "');
    i += m[0].length;
    return JSON.parse(m[0]);
  };
  const v = giaTri();
  cach();
  if (i < s.length) hong('thừa nội dung sau dấu ngoặc cuối cùng');
  return v;
}

/* ---------- Khuôn mẫu: 'chu' bắt buộc, 'trong' được để trống, '?' được bỏ hẳn ---------- */
const NGUOI = { ten: 'chu', vaiTro: 'trong?', anh: 'trong?' };
const MUC = { ten: 'chu', moTa: 'chu' };
// các mã mà trang biết vẽ hình (net-ve.mjs) hoặc đặt điểm bấm (canh.js)
const MA = { robot: ['pi', 'stm', 'lidar', 'camera', 'driver', 'motor'], chucNang: ['dinh-vi', 'quet', 'duong', 'cho'] };
const KHUON = {
  trang: { tieuDe: 'chu', moTa: 'chu', diaChi: 'trong' },
  moDau: { tieuDe: 'chu', loiDan: 'chu', trangThai: 'chu' },
  viSao: { tieuDe: 'chu', doan: ['chu'] },
  matSan: { cau: 'chu' },
  robot: { tieuDe: 'chu', loiDan: 'chu', ghiChu: 'chu', linhKien: [{ ma: 'chu', ten: 'chu', congDung: 'chu' }] },
  chucNang: { tieuDe: 'chu', loiDan: 'chu', muc: [{ ma: 'chu', ...MUC }] },
  kho: { tieuDe: 'chu', loiDan: 'chu' },
  huongPhatTrien: { tieuDe: 'chu', muc: [MUC] },
  loTrinh: { tieuDe: 'chu', muc: [MUC] },
  nhom: { tieuDe: 'chu', loiDan: 'chu', thanhVien: [NGUOI], huongDan: NGUOI },
  lienHe: { tieuDe: 'chu', loiDan: 'chu', email: 'trong?', donVi: ['chu'] },
  xemThem: { tieuDe: 'chu', loiDan: 'chu', muc: [{ ten: 'chu', moTa: 'trong?', ngay: 'trong?', tep: 'trong?', link: 'trong?', anh: 'trong?', loai: 'trong?' }] },
  xacNhanTruocKhiDang: { banVeRobotLaCuaNhom: 'coKhong', moiNguoiDongYDuaTenVaAnh: 'coKhong' },
};

// Ngày viết được ba kiểu: 24/12/2026, 12/2026 hoặc 2026. Sai kiểu hoặc không có thật thì trả về null.
export function docNgay(v) {
  const m = /^(?:(?:(\d{1,2})\/)?(\d{1,2})\/)?(\d{4})$/.exec(v.trim());
  if (!m) return null;
  const [ngay, thang, nam] = [+(m[1] ?? 0), +(m[2] ?? 0), +m[3]];
  if (m[2] && (thang < 1 || thang > 12)) return null;
  if (m[1] && (ngay < 1 || ngay > new Date(Date.UTC(nam, thang, 0)).getUTCDate())) return null;
  return { ngay, thang, nam };
}

const TEP = /^[^\\/:*?"<>|.][^\\/:*?"<>|]*\.(pdf|docx?|pptx?|xlsx?|zip|jpe?g|png|mp4)$/i;
const ANH = /^[^\\/:*?"<>|.][^\\/:*?"<>|]*\.(jpe?g|png|webp)$/i;
const LOAI = ['tài liệu', 'bài báo'];
// Những ô của trang "Xem thêm" có luật riêng: trả về câu báo lỗi, hoặc '' nếu đúng. Ô không có ở đây theo luật chung.
const LUAT_XEM_THEM = {
  link: (v) => (/^https:\/\/[^\s"<>]+$/.test(v) ? '' : 'phải bắt đầu bằng https:// và không có dấu cách'),
  tep: (v) => (TEP.test(v) ? '' : 'phải là tên một file nằm trong thư mục xem-them/, ví dụ "bao-cao.pdf". Nhận các đuôi pdf, doc, docx, ppt, pptx, xls, xlsx, zip, jpg, png, mp4'),
  anh: (v) => (ANH.test(v) ? '' : 'phải là tên một ảnh jpg, png hoặc webp nằm trong thư mục xem-them/'),
  ngay: (v) => (docNgay(v) ? '' : 'phải viết như 24/12/2026, 12/2026 hoặc 2026, và là ngày có thật'),
  loai: (v) => (LOAI.includes(v) ? '' : 'phải là "tài liệu" hoặc "bài báo"'),
};

function doiChieu(v, k, noi) {
  const hong = (loi) => { throw new LoiNoiDung(`Mục ${noi || 'gốc'} trong noi-dung.json ${loi}`); };
  if (typeof k === 'string') {
    if (v === undefined) { if (k.endsWith('?')) return; hong('bị thiếu'); }
    if (k === 'coKhong') { if (typeof v !== 'boolean') hong('phải là true hoặc false, không có dấu nháy'); return; }
    if (typeof v !== 'string') hong('phải là chữ nằm trong dấu nháy "');
    if (k === 'chu' && !v.trim()) hong('đang để trống');
    if (noi === 'lienHe.email') { if (v && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(v)) hong('chưa đúng dạng email'); return; }
    if (noi === 'trang.diaChi') { if (v && !/^https:\/\/[^\s"<>]+$/.test(v)) hong('phải bắt đầu bằng https://'); return; }
    const luat = noi.startsWith('xemThem.muc[') && LUAT_XEM_THEM[noi.split('.').at(-1)];
    if (luat) { const loi = v && luat(v); if (loi) hong(loi); return; }
    if (noi.endsWith('.anh')) return;
    const ma = noi.endsWith('.ma') && MA[noi.split('.')[0]];
    if (ma && !ma.includes(v)) hong(`phải là một trong các mã: ${ma.join(', ')}`);
    if (/[^\s@]+@[^\s@]+\.\w+/.test(v)) hong('có chứa email. Email chỉ được đặt ở lienHe.email');
    const so = v.match(/\+?\d(?:[\s.\-()]*\d){8,}/);
    if (so) hong(`có dãy số "${so[0]}" giống số điện thoại hoặc mã số cá nhân, không nên đưa lên trang`);
    return;
  }
  if (Array.isArray(k)) {
    if (v === undefined) hong('bị thiếu');
    if (!Array.isArray(v)) hong('phải là một danh sách nằm trong dấu [ ]');
    if (!v.length && noi !== 'xemThem.muc') hong('đang là danh sách trống');
    v.forEach((x, n) => doiChieu(x, k[0], `${noi}[${n}]`));
    return;
  }
  if (v === undefined) hong('bị thiếu');
  if (v === null || typeof v !== 'object' || Array.isArray(v)) hong('phải là một nhóm nằm trong dấu { }');
  for (const ten of Object.keys(v)) if (!Object.hasOwn(k, ten)) hong(`có mục lạ "${ten}", có thể bị gõ sai tên`);
  for (const ten of Object.keys(k)) doiChieu(v[ten], k[ten], noi ? `${noi}.${ten}` : ten);
  if (noi.startsWith('xemThem.muc[') && !v.tep === !v.link) hong('phải có đúng một trong hai: "tep" (tên file) hoặc "link" (địa chỉ web)');
}

export function docNoiDung(vanBan) {
  const o = doc(vanBan.replace(/^\uFEFF/, ''));
  doiChieu(o, KHUON, '');
  return o;
}

// Ảnh không bắt buộc: thiếu ảnh thì trang chỉ hiện tên. Địa chỉ web cũng vậy: đăng lần đầu xong mới có.
export function timChoThieu(o) {
  const thieu = [];
  const di = (v, noi) => {
    if (noi.startsWith('xemThem.muc')) return;
    if (v === false || (v === '' && !noi.endsWith('.anh') && noi !== 'trang.diaChi')) thieu.push(noi);
    else if (Array.isArray(v)) v.forEach((x, n) => di(x, `${noi}[${n}]`));
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) di(v[k], noi ? `${noi}.${k}` : k);
  };
  di(o, '');
  return thieu;
}
