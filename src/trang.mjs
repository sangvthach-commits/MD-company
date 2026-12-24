// Ghép nội dung thành trang HTML.
import { createHash } from 'node:crypto';
import { thoat as t } from '../cong-cu/noi-dung.mjs';
import { hinhChucNang } from './net-ve.mjs';

const MENU = [['robot', 'Robot'], ['kho', 'Kho mini'], ['lo-trinh', 'Lộ trình'], ['nhom', 'Nhóm'], ['lien-he', 'Liên hệ']];
// data-ke: khối nội dung mà robot nhỏ phải đi vòng qua. data-qua: chỗ robot nhỏ phải ghé tới.
const QUA = '<i class="qua" data-qua aria-hidden="true"></i>';

// Chạy trước khi vẽ lần đầu để nút bấm có mặt ngay; nếu mã chính không tải được thì trả trang về dạng không cần JavaScript.
const MA_DAU = "document.documentElement.classList.add('co-js');addEventListener('error',e=>{if(e.target.tagName=='SCRIPT')document.documentElement.classList.remove('co-js')},true)";
const DAU_VET = createHash('sha256').update(MA_DAU).digest('base64');

const coAnh = (nho, to) => `srcset="${nho} 640w, ${to} 1000w" sizes="(max-width: 699px) 100vw, 60vw"`;

export function taoTrang(n, { css, js, anh, xemThu, bam }) {
  const thieu = xemThu ? '<mark class="thieu">cần bổ sung</mark>' : '';
  const nguoi = (v) => {
    const a = v.anh && anh[v.anh];
    const hinh = a
      ? `<div class="chan-dung"><picture><source type="image/webp" srcset="${t(a.webp)}"><img src="${t(a.jpg)}" width="${a.rong}" height="${a.cao}" alt="${t(v.ten)}" loading="lazy" decoding="async"></picture></div>`
      : '';
    const vai = v.vaiTro ? t(v.vaiTro) : v.vaiTro === '' ? thieu : '';
    return `<li data-ke>${hinh}<h3>${t(v.ten)}</h3>${vai && `<p>${vai}</p>`}</li>`;
  };
  const goc = n.trang.diaChi.replace(/\/*$/, '/');
  const chiaSe = n.trang.diaChi
    ? `<link rel="canonical" href="${t(goc)}"><meta property="og:url" content="${t(goc)}"><meta property="og:image" content="${t(goc + bam.chiaSe)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : '';

  return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${DAU_VET}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${t(n.trang.tieuDe)}</title><meta name="description" content="${t(n.trang.moTa)}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:title" content="${t(n.trang.tieuDe)}"><meta property="og:description" content="${t(n.trang.moTa)}">${chiaSe}
<meta name="theme-color" content="#0047b3"><link rel="icon" type="image/svg+xml" href="${bam.bieuTuong}">
${[bam.tieuDe, bam.tieuDeViet, bam.chu400].map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('')}
<style>${css}</style><script>${MA_DAU}</script><script type="module" src="${js}"></script></head>
<body>
<a class="bo-qua" href="#noi-dung">Tới nội dung chính</a>
<header class="dau"><div class="khuon">
<a class="hieu" href="#dau-trang"><img src="${bam.bieuTuong}" width="46" height="20" alt="">MD AUTOBOT</a>
<button class="mo-menu" type="button" aria-expanded="false" aria-controls="menu" hidden>Menu</button>
<nav id="menu" aria-label="Các phần của trang">${MENU.map(([i, c]) => `<a href="#${i}">${c}</a>`).join('')}</nav>
</div></header>
<main id="noi-dung" tabindex="-1">
<section class="mo-dau xanh" id="dau-trang"><div class="khuon">
<div class="loi"><h1 data-ke>${t(n.moDau.tieuDe)}</h1><p class="dan" data-ke>${t(n.moDau.loiDan)}</p>
<p class="lam" data-ke><button class="nut" type="button" data-lam="nang" aria-pressed="true">Nâng hàng</button><a href="#robot">Xem bên trong robot</a></p></div>
<div class="robot3d" id="robot-khung"><img src="${bam.robotDau}" ${coAnh(bam.robotDauNho, bam.robotDau)} width="1000" height="800" alt="Robot MD BOT V1 nhìn chếch từ phía trước, đang nâng một thùng hàng" fetchpriority="high"></div>
<p class="trang-thai" data-ke>${t(n.moDau.trangThai)}</p>${QUA}
</div></section>

<section class="vi-sao"><div class="khuon"><h2 data-ke>${t(n.viSao.tieuDe)}</h2>
<div class="lon" data-ke>${n.viSao.doan.map((d) => `<p>${t(d)}</p>`).join('')}</div>
<div class="mat-san" data-ke><p>${t(n.matSan.cau)}</p>
<button class="nut" type="button" id="nut-mat-san" aria-pressed="false" data-tat="${t(n.matSan.nutTat)}" hidden>${t(n.matSan.nut)}</button></div></div></section>

<section class="phan-robot" id="robot"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.robot.tieuDe)}</h2><p>${t(n.robot.loiDan)}</p></div>
<div class="robot3d" id="robot-trong" data-ke="hop"><img src="${bam.robotTrong}" ${coAnh(bam.robotTrongNho, bam.robotTrong)} width="1000" height="800" alt="Robot MD BOT V1 khi mở vỏ, thấy bánh xe, mạch và cảm biến bên trong" loading="lazy"></div>${QUA}
<div class="bang" data-ke="hop"><ul>${n.robot.linhKien.map((l) => `<li><button type="button" data-ma="${t(l.ma)}" data-chi="${t(l.ma)}"><span class="ten">${t(l.ten)}</span><span>${t(l.congDung)}</span></button></li>`).join('')}</ul>
<p class="lam"><button class="nut" type="button" data-lam="mo" aria-pressed="true">Mở vỏ</button><span class="ghi-chu">${t(n.robot.ghiChu)}</span></p></div></div></section>

<section class="phan-viec"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.chucNang.tieuDe)}</h2><p>${t(n.chucNang.loiDan)}</p></div>
${QUA}<ul class="viec">${n.chucNang.muc.map((m) => `<li data-ke="hop">${hinhChucNang(m.ma)}<h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></li>`).join('')}</ul></div></section>

<section class="phan-kho" id="kho"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.kho.tieuDe)}</h2><p>${t(n.kho.loiDan)}</p></div>
<div id="kho-khung" data-ke="hop"><div class="dieu-khien"><span id="so-robot">Số robot</span><div class="nhom-nut" role="group" aria-labelledby="so-robot">${[2, 5, 8].map((n) => `<button class="nut" data-so="${n}" aria-pressed="${n === 5}" disabled>${n}</button>`).join('')}</div>
<button class="nut" data-chay disabled>Tạm dừng</button><button class="nut" data-duong aria-pressed="true" disabled>Đường đi</button><button class="nut" data-lai disabled>Làm lại</button></div>
<p class="so-lieu"><span><b>0</b> robot đang chạy</span><span><b>0</b> đang chở kệ</span><span><b>0</b> kệ đã giao</span></p>
<canvas class="san-kho" tabindex="0" role="application" aria-label="Sơ đồ kho nhiều robot. Dùng phím mũi tên để chọn ô, Enter để gọi kệ hoặc đặt, bỏ vật cản."></canvas>
<p class="tin" role="status">Chạm vào một kệ để gọi robot tới lấy, hoặc chạm vào lối đi để đặt vật cản.</p>
<noscript><p>Hãy bật JavaScript trong trình duyệt để chơi thử phần này.</p></noscript></div>
<p class="ghi-chu" data-ke>${t(n.kho.ghiChu)}</p>${QUA}</div></section>

<section class="phan-lo-trinh" id="lo-trinh"><div class="khuon"><h2 data-ke>${t(n.loTrinh.tieuDe)}</h2>
<ol class="tram">${n.loTrinh.muc.map((m) => `<li>${QUA}<div data-ke><h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></div></li>`).join('')}</ol>
<div class="ve-sau" data-ke="hop">${QUA}<h2>${t(n.huongPhatTrien.tieuDe)}</h2><ul>${n.huongPhatTrien.muc.map((m) => `<li><h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></li>`).join('')}</ul></div></div></section>

<section class="phan-nhom" id="nhom"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.nhom.tieuDe)}</h2><p>${t(n.nhom.loiDan)}</p></div>
<ul class="nguoi">${n.nhom.thanhVien.map(nguoi).join('')}${nguoi(n.nhom.huongDan)}</ul></div></section>

<section class="lien-he xanh" id="lien-he"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.lienHe.tieuDe)}</h2><p>${t(n.lienHe.loiDan)}</p>
${n.lienHe.email ? `<p><a class="thu" href="mailto:${t(n.lienHe.email)}">${t(n.lienHe.email)}</a></p>` : n.lienHe.email === '' && thieu ? `<p>Email của nhóm: ${thieu}</p>` : ''}</div>
<div class="ben">${QUA}</div></div></section>
</main>
<footer class="xanh"><div class="khuon"><img src="${bam.bieuTuong}" width="69" height="30" alt="MD AUTOBOT" loading="lazy"><p>${n.lienHe.donVi.map(t).join('<br>')}</p></div></footer>
</body></html>`;
}
