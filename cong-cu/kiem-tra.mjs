// Kiểm tra trang đã dựng: dung lượng, link hỏng, mã lấy từ nơi khác, chỗ cần bổ sung.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';

const CHU = /\.(html|js|css|svg)$/;
const nang = (ten, b) => (CHU.test(ten) ? brotliCompressSync(b).length : b.length);

export async function kiemTraDist(thuMuc, { dang }) {
  const loi = [];
  const ten = (await readdir(thuMuc, { recursive: true, withFileTypes: true })).filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(thuMuc.length + 1).replaceAll('\\', '/'));
  const html = await readFile(join(thuMuc, 'index.html'), 'utf8');
  const cac = new Map();
  for (const t of ten) cac.set(t, nang(t, await readFile(join(thuMuc, t))));

  const id = new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]));
  const taiNgay = new Set(['index.html']);
  const thuoc = [...html.matchAll(/<(\w+)([^>]*)>/g)].flatMap(([, the, tt]) =>
    [...tt.matchAll(/\s(href|src|srcset|content)="([^"]*)"/g)].map((m) => ({ the, tt, ten: m[1], gt: m[2] })));
  for (const { the, tt, ten: k, gt } of thuoc) {
    if (k === 'content' && !/^https?:/.test(gt)) continue;
    for (const url of k === 'srcset' ? gt.split(',').map((x) => x.trim().split(/\s+/)[0]) : [gt]) {
      if (!url || /^(mailto:|data:)/.test(url)) continue;
      if (/^(https?:)?\/\//.test(url)) {
        const canonical = the === 'link' && /rel="canonical"/.test(tt);
        if (the !== 'a' && the !== 'meta' && !canonical) loi.push(`Trang đang tải thứ từ nơi khác: ${url}`);
        continue;
      }
      if (url.startsWith('#')) { if (url !== '#' && !id.has(url.slice(1))) loi.push(`Link ${url} không dẫn tới phần nào trên trang`); continue; }
      const f = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.?\//, '');
      if (!cac.has(f)) loi.push(`Trang cần file "${f}" nhưng không có`);
      else if (!/loading="lazy"|rel="(icon|modulepreload-lazy)"/.test(tt) && the !== 'source' && k !== 'srcset') taiNgay.add(f);
    }
  }
  for (const m of html.matchAll(/url\(["']?([^"')]+)/g)) if (!m[1].startsWith('data:') && !m[1].startsWith('#')) { if (cac.has(m[1])) taiNgay.add(m[1]); else loi.push(`Trang cần file "${m[1]}" nhưng không có`); }
  if (dang && /class="thieu"/.test(html)) loi.push('Trang vẫn còn chỗ ghi "cần bổ sung"');

  const cong = (loc) => ten.filter(loc).reduce((s, t) => s + cac.get(t), 0);
  const bang = [
    { ten: 'Tải lần đầu', b: [...taiNgay].reduce((s, t) => s + cac.get(t), 0), toiDa: 150 },
    { ten: 'Robot 3D', b: cong((t) => /robot3d-/.test(t)), toiDa: 10 },
    { ten: 'Kho hàng mini', b: cong((t) => /(^|\/)kho-/.test(t)), toiDa: 10 },
  ].map(({ ten: t, b, toiDa }) => ({ ten: t, kb: +(b / 1024).toFixed(1), toiDa }));
  for (const d of bang) if (d.kb > d.toiDa) loi.push(`${d.ten} nặng ${d.kb} KB, vượt mức ${d.toiDa} KB`);
  return { loi: [...new Set(loi)], bang };
}
