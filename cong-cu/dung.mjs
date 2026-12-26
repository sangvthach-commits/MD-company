// Dựng trang: noi-dung.json + ảnh + src/ → dist/. Chạy: npm run dung, hoặc npm run dang (bản để đăng).
import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, transform } from 'esbuild';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import { docNoiDung, timChoThieu } from './noi-dung.mjs';
import { xuLyAnh } from './anh.mjs';
import { kiemTraDist } from './kiem-tra.mjs';

export const DU_AN = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(DU_AN, 'src');
const timFont = createRequire(import.meta.url);
// chữ thường và chữ hoa tiếng Việt, đủ dấu, để sửa nội dung không bao giờ thiếu chữ
const CHU_VIET = 'àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ';
// khoảng ký tự mà tệp tiếng Việt của Archivo đảm nhận, chép từ gói font
const CHU_VIET_RIENG = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9';
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');

async function tao(thuMuc, ten, b) {
  const [, goc, duoi] = /^(.*)(\.\w+)$/.exec(ten);
  const f = `${goc}-${createHash('sha256').update(b).digest('hex').slice(0, 8)}${duoi}`;
  await writeFile(join(thuMuc, 'tai', f), b);
  return `tai/${f}`;
}

async function taoFont(thuMuc, dam, kieu, chu) {
  const goc = await readFile(timFont.resolve(`@expo-google-fonts/be-vietnam-pro/${dam}${kieu}/BeVietnamPro_${dam}${kieu}.ttf`));
  return tao(thuMuc, `chu-${dam}.woff2`, await subsetFont(goc, chu, { targetFormat: 'woff2' }));
}

// Chữ tiêu đề: ghim một độ đậm và một bề rộng của font co giãn, chỉ giữ chữ có thật trên trang.
async function taoFontTieuDe(thuMuc, ten, phan, chu) {
  const goc = await readFile(timFont.resolve(`@fontsource-variable/archivo/files/archivo-${phan}-wdth-normal.woff2`));
  return tao(thuMuc, ten, await subsetFont(goc, chu, { targetFormat: 'woff2', variationAxes: { wght: 600, wdth: 116 } }));
}

// Ảnh hiện ra khi gửi link: chỉ có hình vẽ và logo nên không phụ thuộc font của máy dựng.
async function taoAnhChiaSe(thuMuc, hinhRobot) {
  const logo = await sharp(join(SRC, 'hinh/logo.svg'), { density: 144 }).resize({ width: 330 }).png().toBuffer();
  const kieu = '<style>*{fill:#fff;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}.ve-robot{stroke:#0047b3}.ve-ke{stroke:#0a1a33}.to{fill:#0047b3}</style>';
  const ve = hinhRobot('').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="700" height="450" ').replace('>', `>${kieu}`);
  const robot = await sharp(Buffer.from(ve)).png().toBuffer();
  const anh = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#ffffff' } })
    .composite([{ input: logo, left: 70, top: 214 }, { input: robot, left: 460, top: 90 },
      { input: { create: { width: 1200, height: 3, channels: 3, background: '#0a1a33' } }, left: 0, top: 540 }])
    .jpeg({ quality: 86 }).toBuffer();
  return tao(thuMuc, 'chia-se.jpg', anh);
}

const mat = (ten, dam, nguon, them = '') => `@font-face{font-family:${ten};font-weight:${dam};src:${nguon};${them}}`;

// Chép tài liệu và ảnh của trang "Xem thêm". Tên phải khớp từng chữ vì máy chủ thật phân biệt chữ hoa, chữ thường.
async function chepXemThem(duAn, tam, muc) {
  const nguon = join(duAn, 'xem-them'), co = await readdir(nguon).catch(() => []), gon = (s) => s.normalize('NFC').toLowerCase();
  const tep = {}, anh = {};
  for (const [i, v] of muc.entries()) {
    for (const ten of [v.tep, v.anh]) if (ten && !co.includes(ten)) {
      const gan = co.find((x) => gon(x) === gon(ten));
      throw new Error(`Mục xemThem.muc[${i}]: không thấy file "${ten}" trong thư mục xem-them/. ${gan ? `Có phải là "${gan}"? ` : ''}Tên phải giống hệt, kể cả chữ hoa, chữ thường.`);
    }
    if (v.tep) {
      const b = await readFile(join(nguon, v.tep));
      await mkdir(join(tam, 'tep'), { recursive: true });
      await writeFile(join(tam, 'tep', v.tep), b);
      tep[v.tep] = b.length;
    }
    if (v.anh) {
      const a = await xuLyAnh(join(nguon, v.anh), join(tam, 'tai'), { rong: 960, cao: 600, thuMuc: 'xem-them' });
      anh[v.anh] = { ...a, webp: `tai/${a.webp}`, jpg: `tai/${a.jpg}` };
    }
  }
  return { tep, anh };
}

export async function dung({ duAn = DU_AN, ra = join(duAn, 'dist'), dang = false } = {}) {
  const vanBan = await readFile(join(duAn, 'noi-dung.json'), 'utf8');
  const n = docNoiDung(vanBan);
  const thieu = timChoThieu(n);
  // Bản tiếng Anh: có noi-dung.en.json thì làm thêm hai trang và nút chọn ngôn ngữ, không có thì trang chỉ có tiếng Việt.
  const vanBanAnh = await readFile(join(duAn, 'noi-dung.en.json'), 'utf8').catch((loi) => { if (loi.code === 'ENOENT') return ''; throw loi; });
  let e;
  if (vanBanAnh) {
    try { e = docNoiDung(vanBanAnh); } catch (loi) { loi.message = loi.message.replaceAll('noi-dung.json', 'noi-dung.en.json'); throw loi; }
    thieu.push(...timChoThieu(e).map((x) => `${x} (bản tiếng Anh, noi-dung.en.json)`));
    e.xemThem.muc = n.xemThem.muc; // bài báo, tài liệu chỉ cần khai một lần ở noi-dung.json
  }
  if (dang && thieu.length) throw new Error(`Chưa đăng được vì noi-dung.json còn ${thieu.length} chỗ cần bổ sung:\n${thieu.map((x) => `  • ${x}`).join('\n')}`);

  // mỗi lần dựng một thư mục tạm riêng, để hai lần dựng cùng lúc không xóa file của nhau
  const tam = await mkdtemp(`${ra}-tam-`);
  await mkdir(join(tam, 'tai'), { recursive: true });
  try {
    // nạp lại bản mới nhất khi đang xem thử mà src/ vừa đổi
    const moi = `?${Date.now()}`;
    const { hinhRobot } = await import(pathToFileURL(join(SRC, 'net-ve.mjs')) + moi);
    const { taoTrang, taoXemThem } = await import(pathToFileURL(join(SRC, 'trang.mjs')) + moi);

    const anh = {};
    for (const v of [...n.nhom.thanhVien, n.nhom.huongDan]) if (v.anh) {
      const a = await xuLyAnh(join(duAn, 'anh', v.anh), join(tam, 'tai'));
      anh[v.anh] = { ...a, webp: `tai/${a.webp}`, jpg: `tai/${a.jpg}` };
    }
    const xemThem = await chepXemThem(duAn, tam, n.xemThem.muc);
    const chu = [...new Set(ASCII + CHU_VIET + CHU_VIET.toUpperCase() + '–—“”‘’…×°→' + vanBan + vanBanAnh)].join('');
    const [chu400, tieuDe, tieuDeViet, robotDau, robotTrong, robotDauNho, robotTrongNho, bieuTuong, chiaSe] = await Promise.all([
      taoFont(tam, 400, 'Regular', chu),
      taoFontTieuDe(tam, 'tieu-de.woff2', 'latin', chu), taoFontTieuDe(tam, 'tieu-de-viet.woff2', 'vietnamese', chu),
      ...['robot-dau.webp', 'robot-trong.webp'].map((t) => readFile(join(SRC, 'hinh', t)).then((b) => tao(tam, t, b))),
      ...['robot-dau', 'robot-trong'].map((t) => sharp(join(SRC, 'hinh', `${t}.webp`)).resize(640).webp({ quality: 80, effort: 6 }).toBuffer().then((b) => tao(tam, `${t}-640.webp`, b))),
      readFile(join(SRC, 'hinh/logo-bieu-tuong.svg')).then((b) => tao(tam, 'bieu-tuong.svg', b)),
      n.trang.diaChi ? taoAnhChiaSe(tam, hinhRobot) : '',
    ]);

    // phần vẽ nền của robot 3D là một file riêng, dựng trước để biết tên
    const chung = { outdir: join(tam, 'tai'), bundle: true, minify: true, target: 'es2022', metafile: true, entryNames: '[name]-[hash]', logLevel: 'silent' };
    const nen = await build({ ...chung, entryPoints: [join(SRC, 'robot/robot3d-tho.js')], format: 'iife' });
    const tho = Object.keys(nen.metafile.outputs)[0].split('/').at(-1);
    const js = await build({
      ...chung, define: { __THO__: JSON.stringify(tho) },
      entryPoints: { chinh: join(SRC, 'chinh.js') }, format: 'esm', splitting: true, chunkNames: '[name]-[hash]',
    });
    const chinh = Object.keys(js.metafile.outputs).find((f) => /\/chinh-\w+\.js$/.test(f)).split('/').at(-1);

    const jsPhu = await build({ ...chung, entryPoints: { phu: join(SRC, 'phu.js') }, format: 'esm' });
    const phu = Object.keys(jsPhu.metafile.outputs)[0].split('/').at(-1);

    // BVPThay: phông có sẵn trên máy, chỉnh bề rộng cho khớp để chữ không nhảy khi font thật tải xong
    const css = mat('"Be Vietnam Pro"', 400, `url(${chu400}) format("woff2")`, 'font-display:swap')
    + mat('Archivo', 600, `url(${tieuDe}) format("woff2")`, 'font-display:swap;unicode-range:U+0-FF,U+2000-206F')
    + mat('Archivo', 600, `url(${tieuDeViet}) format("woff2")`, `font-display:swap;unicode-range:${CHU_VIET_RIENG}`)
    + mat('BVPThay', 400, 'local("Arial"),local("Roboto"),local("Liberation Sans")', 'size-adjust:107.1%;ascent-override:93.4%;descent-override:24.7%;line-gap-override:0%')
    + mat('ArchivoThay', 600, 'local("Arial Bold"),local("Roboto Medium"),local("Liberation Sans Bold")', 'size-adjust:110.9%;ascent-override:79.2%;descent-override:18.9%;line-gap-override:0%')
    + await readFile(join(SRC, 'kieu.css'), 'utf8');
    const { code } = await transform(css, { loader: 'css', minify: true, target: 'es2022' });

    const trang = { css: code.trim(), xemThu: !dang, bam: { chu400, tieuDe, tieuDeViet, robotDau, robotTrong, robotDauNho, robotTrongNho, bieuTuong, chiaSe } };
    await writeFile(join(tam, 'index.html'), taoTrang(n, { ...trang, js: `tai/${chinh}`, anh, haiThu: !!e }));
    await writeFile(join(tam, 'xem-them.html'), taoXemThem(n, { ...trang, js: `tai/${phu}`, ...xemThem, haiThu: !!e }));
    if (e) {
      await writeFile(join(tam, 'en.html'), taoTrang(e, { ...trang, js: `tai/${chinh}`, anh, ngu: 'en', haiThu: true }));
      await writeFile(join(tam, 'more.html'), taoXemThem(e, { ...trang, js: `tai/${phu}`, ...xemThem, ngu: 'en', haiThu: true }));
    }
    const kq = await kiemTraDist(tam, { dang });
    if (dang && kq.loi.length) throw new Error(`Chưa đăng được:\n${kq.loi.map((x) => `  • ${x}`).join('\n')}`);
    await rm(ra, { recursive: true, force: true, maxRetries: 5 });
    // Windows đôi khi còn giữ thư mục vừa ghi: không đổi tên được thì chép
    await rename(tam, ra).catch(() => cp(tam, ra, { recursive: true }));
    return { ...kq, thieu };
  } finally {
    await rm(tam, { recursive: true, force: true, maxRetries: 5 });
  }
}

export const inBang = ({ bang, loi, thieu }) => {
  for (const b of bang) console.log(`  ${b.ten.padEnd(15)}${String(b.kb).padStart(6)} KB   (mức cho phép ${b.toiDa} KB)`);
  if (thieu.length) console.log(`\nCòn ${thieu.length} chỗ cần bổ sung trước khi đăng:\n${thieu.map((x) => `  • ${x}`).join('\n')}`);
  if (loi.length) console.log(`\nCần sửa:\n${loi.map((x) => `  • ${x}`).join('\n')}`);
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dang = process.argv.includes('--dang');
  try {
    const kq = await dung({ dang });
    console.log(dang ? '\nXong. Bản để đăng nằm trong thư mục dist/\n' : '\nXong. Trang nằm trong thư mục dist/\n');
    inBang(kq);
    if (kq.loi.length) process.exitCode = 1;
  } catch (e) { console.error(`\n${e.message}\n`); process.exitCode = 1; }
}
