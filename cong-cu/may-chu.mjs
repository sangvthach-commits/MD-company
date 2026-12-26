// Xem thử trên máy: npm run xem. Sửa noi-dung.json, ảnh hay src/ thì trang tự dựng lại, chỉ cần bấm F5.
import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync } from 'node:zlib';
import { DU_AN, dung, inBang } from './dung.mjs';
import { thoat } from './noi-dung.mjs';

const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4',
  '.pdf': 'application/pdf', '.zip': 'application/zip', '.doc': 'application/msword', '.ppt': 'application/vnd.ms-powerpoint', '.xls': 'application/vnd.ms-excel',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };

export async function chay({ duAn = DU_AN, cong = 4173, im = false } = {}) {
  const ra = join(duAn, 'dist');
  let loi = null, dangDung = null, conDoi = false;
  const noi = (...a) => { if (!im) console.log(...a); };
  const dungLai = () => {
    if (dangDung) { conDoi = true; return dangDung; }
    dangDung = (async () => {
      do {
        conDoi = false;
        try { const kq = await dung({ duAn, ra }); loi = null; noi(`\n${new Date().toLocaleTimeString('vi')}  Đã dựng xong`); if (!im) inBang(kq); }
        catch (e) { loi = e.message; noi(`\n${loi}`); }
      } while (conDoi);
      dangDung = null;
    })();
    return dangDung;
  };
  await dungLai();

  const mayChu = createServer(async (hoi, dap) => {
    if (dangDung) await dangDung;
    const gui = (ma, kieu, b) => {
      const nen = /text|svg/.test(kieu) && /\bbr\b/.test(hoi.headers['accept-encoding'] ?? '');
      dap.writeHead(ma, { 'content-type': kieu, 'cache-control': 'no-store', ...(nen && { 'content-encoding': 'br' }) });
      dap.end(nen ? brotliCompressSync(b) : b);
    };
    let duong;
    try { duong = decodeURIComponent(hoi.url.split('?')[0]); } catch { return gui(404, KIEU['.html'], 'Không có trang này'); }
    if (duong === '/') duong = '/index.html';
    if (loi && ['/index.html', '/xem-them.html'].includes(duong)) return gui(500, KIEU['.html'], `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Cần sửa nội dung</title><body style="font:18px/1.6 system-ui;max-width:42em;margin:4em auto;padding:0 1em"><h1>Trang chưa dựng được</h1><pre style="white-space:pre-wrap;font:inherit">${thoat(loi)}</pre><p>Sửa xong, lưu file rồi bấm F5.</p>`);
    const f = resolve(ra, `.${duong}`);
    if (!f.startsWith(ra + sep)) return gui(404, KIEU['.html'], 'Không có trang này');
    try { gui(200, KIEU[extname(f).toLowerCase()] ?? 'application/octet-stream', await readFile(f)); } catch { gui(404, KIEU['.html'], 'Không có trang này'); }
  });
  const mo = (c) => new Promise((ok, hong) => { mayChu.once('error', hong); mayChu.listen(c, '127.0.0.1', () => { mayChu.off('error', hong); ok(); }); });
  for (let c = cong; ; c++) {
    try { await mo(c); break; } catch (e) { if (e.code !== 'EADDRINUSE' || c > cong + 20) throw e; }
  }

  let hen;
  const canh = [[duAn, (t) => t === 'noi-dung.json' || t === 'noi-dung.en.json'], [join(duAn, 'anh'), () => true], [join(duAn, 'xem-them'), () => true], [join(duAn, 'src'), () => true]].flatMap(([d, loc]) => {
    try { return [watch(d, { recursive: d !== duAn }, (_, t) => { if (t && loc(t)) { clearTimeout(hen); hen = setTimeout(dungLai, 150); } })]; } catch { return []; }
  });
  return {
    cong: mayChu.address().port,
    async dong() { clearTimeout(hen); for (const c of canh) c.close(); if (dangDung) await dangDung; mayChu.closeAllConnections(); await new Promise((r) => mayChu.close(r)); },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { cong } = await chay({ cong: +process.env.PORT || 4173 });
  console.log(`\nMở trang tại  http://localhost:${cong}\nSửa xong thì lưu file rồi bấm F5. Dừng: bấm Ctrl + C.`);
}
