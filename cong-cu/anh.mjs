// Thu nhỏ, xoay đúng chiều và nén ảnh thành viên. Ảnh ra không còn thông tin nơi chụp.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const TOI_DA = 60 * 1024;

export async function xuLyAnh(duongDan, thuMucRa, { rong: RONG = 640, cao: CAO = 800, thuMuc = 'anh' } = {}) {
  const ten = basename(duongDan);
  let tep;
  // đọc hẳn vào bộ nhớ để Windows không khóa file ảnh của người dùng
  try { tep = await readFile(duongDan); } catch { throw new Error(`Không tìm thấy ảnh "${ten}". Hãy kiểm tra tên file trong thư mục ${thuMuc}/.`); }
  let goc;
  try {
    // rotate() không tham số: xoay theo thông tin máy ảnh ghi lại
    goc = await sharp(tep).rotate().resize(RONG, CAO, { fit: 'cover', position: 'attention', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }).png().toBuffer({ resolveWithObject: true });
  } catch {
    throw new Error(`Không đọc được ảnh "${ten}". Nếu là ảnh iPhone (HEIC), hãy đổi sang JPG rồi thử lại.`);
  }
  const nen = async (kieu) => {
    let ra, rong = goc.info.width;
    for (let q = 78; ; q -= 12) {
      if (q < 30) { q = 60; rong = Math.round(rong * 0.75); }
      ra = await sharp(goc.data).resize({ width: rong })[kieu]({ quality: q }).toBuffer({ resolveWithObject: true });
      if (ra.data.length <= TOI_DA) return ra;
    }
  };
  const [w, j] = [await nen('webp'), await nen('jpeg')];
  const goi = basename(ten, extname(ten)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const ma = createHash('sha256').update(w.data).digest('hex').slice(0, 8);
  const webp = `${goi}-${ma}.webp`, jpg = `${goi}-${ma}.jpg`;
  await writeFile(join(thuMucRa, webp), w.data);
  await writeFile(join(thuMucRa, jpg), j.data);
  return { webp, jpg, rong: w.info.width, cao: w.info.height };
}
