// Ghép nội dung thành trang HTML.
import { createHash } from 'node:crypto';
import { docNgay, thoat as t } from '../cong-cu/noi-dung.mjs';
import { hinhChucNang, hinhRobot } from './net-ve.mjs';

const MENU = [['robot', 'Robot'], ['kho', 'Kho mini'], ['lo-trinh', 'Lộ trình'], ['nhom', 'Nhóm'], ['lien-he', 'Liên hệ']];
// data-ke: khối nội dung mà robot nhỏ phải đi vòng qua. data-qua: chỗ robot nhỏ phải ghé tới.
const QUA = '<i class="qua" data-qua aria-hidden="true"></i>';

// Chạy trước khi vẽ lần đầu để nút bấm có mặt ngay; nếu mã chính không tải được thì trả trang về dạng không cần JavaScript.
const MA_DAU = "document.documentElement.classList.add('co-js');addEventListener('error',e=>{if(e.target.tagName=='SCRIPT')document.documentElement.classList.remove('co-js')},true)";
const DAU_VET = createHash('sha256').update(MA_DAU).digest('base64');

// Robot nhỏ nhìn từ trên xuống, đứng ở điểm dừng đầu tiên của tuyến tài liệu.
const XE = '<svg class="robot-nho" viewBox="-20 -16 40 32" width="40" height="32" aria-hidden="true"><rect x="-18" y="-14" width="36" height="28" rx="5" fill="#fff" stroke="#0047b3" stroke-width="2.5"/><rect x="-11" y="-8.5" width="17" height="17" rx="1.5" fill="#0047b3"/><path d="M11.5-7v14" stroke="#0047b3" stroke-width="3" stroke-linecap="round"/></svg>';

const coAnh = (nho, to) => `srcset="${nho} 640w, ${to} 1000w" sizes="(max-width: 699px) 100vw, 60vw"`;

// Phần đầu và phần cuối dùng chung cho mọi trang. duong: tên file của trang phụ, để trống là trang chính.
function dauTrang(n, { css, js, bam, tieuDe = n.trang.tieuDe, moTa = n.trang.moTa, duong = '' }) {
  const phu = !!duong;
  const goc = n.trang.diaChi.replace(/\/*$/, '/');
  const chiaSe = n.trang.diaChi
    ? `<link rel="canonical" href="${t(goc + duong)}"><meta property="og:url" content="${t(goc + duong)}"><meta property="og:image" content="${t(goc + bam.chiaSe)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : '';

  return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${DAU_VET}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${t(tieuDe)}</title><meta name="description" content="${t(moTa)}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:title" content="${t(tieuDe)}"><meta property="og:description" content="${t(moTa)}">${chiaSe}
<meta name="theme-color" content="#0047b3"><link rel="icon" type="image/svg+xml" href="${bam.bieuTuong}">
${[bam.tieuDe, bam.tieuDeViet, bam.chu400].map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('')}
<style>${css}</style><script>${MA_DAU}</script><script type="module" src="${js}"></script></head>
<body${phu ? ' class="trang-phu"' : ''}>
<a class="bo-qua" href="#noi-dung">Tới nội dung chính</a>
<header class="dau"><div class="khuon">
<a class="hieu" href="${phu ? './' : '#trang-chu'}"><img src="${bam.bieuTuong}" width="46" height="20" alt="">MD AUTOBOT</a>
<button class="mo-menu" type="button" aria-expanded="false" aria-controls="menu" hidden>Menu</button>
<nav id="menu" aria-label="Các phần của trang">${MENU.map(([i, c]) => `<a href="${phu ? './' : ''}#${i}">${c}</a>`).join('')}<a href="xem-them.html"${phu ? ' aria-current="page"' : ''}>Xem thêm</a></nav>
</div></header>
<main id="noi-dung" tabindex="-1">`;
}

const cuoiTrang = (n, bam) => `<footer class="xanh"><div class="khuon"><img src="${bam.bieuTuong}" width="69" height="30" alt="MD AUTOBOT" loading="lazy"><p>${n.lienHe.donVi.map(t).join('<br>')}</p></div></footer>
</body></html>`;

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

  return `${dauTrang(n, { css, js, bam })}
<section class="mo-dau xanh" id="trang-chu"><div class="khuon">
<div class="robot3d" id="robot-khung" data-san="nang"><img src="${bam.robotDau}" ${coAnh(bam.robotDauNho, bam.robotDau)} width="1000" height="800" alt="Robot MD BOT V1 nhìn chếch từ phía trước, đang nâng một thùng hàng" fetchpriority="high"></div>
<div class="loi">${QUA}<h1 data-ke>${t(n.moDau.tieuDe)}</h1><div class="phu"><p class="dan" data-ke>${t(n.moDau.loiDan)}</p><p class="trang-thai" data-ke>${t(n.moDau.trangThai)}</p></div></div>
</div></section>

<section class="vi-sao"><div class="khuon"><h2 data-ke>${t(n.viSao.tieuDe)}</h2>
<div class="lon" data-ke>${n.viSao.doan.map((d) => `<p>${t(d)}</p>`).join('')}</div>
<div class="mat-san" data-ke><p>${t(n.matSan.cau)}</p></div></div></section>

<section class="phan-robot" id="robot"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.robot.tieuDe)}</h2><p>${t(n.robot.loiDan)}</p></div>
<div class="robot3d" id="robot-trong" data-san="" data-ke="hop"><img src="${bam.robotTrong}" ${coAnh(bam.robotTrongNho, bam.robotTrong)} width="1000" height="800" alt="Robot MD BOT V1 đứng dưới gầm một chiếc kệ có thùng hàng" loading="lazy"></div>${QUA}
<div class="bang" data-ke="hop"><ul>${n.robot.linhKien.map((l) => `<li><button type="button" data-ma="${t(l.ma)}" data-chi="${t(l.ma)}"><span class="ten">${t(l.ten)}</span><span>${t(l.congDung)}</span></button></li>`).join('')}</ul>
<p class="ghi-chu">${t(n.robot.ghiChu)}</p></div></div></section>

<section class="phan-viec"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.chucNang.tieuDe)}</h2><p>${t(n.chucNang.loiDan)}</p></div>
${QUA}<ul class="viec">${n.chucNang.muc.map((m) => `<li data-ke="hop">${hinhChucNang(m.ma)}<h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></li>`).join('')}</ul></div></section>

<section class="phan-kho" id="kho"><div class="khuon">
<div id="kho-khung" data-ke="hop"><div class="kho-dau"><div class="dau-muc" data-ke><h2>${t(n.kho.tieuDe)}</h2><p>${t(n.kho.loiDan)}</p></div>
<p class="so-lieu"><span><b>0</b> robot đang chạy</span><span><b>0</b> đang chở kệ</span><span><b>0</b> kệ đã giao</span></p></div>
<div class="kho-san"><div class="dieu-khien"><span id="so-robot">Số robot</span><div class="nhom-nut" role="group" aria-labelledby="so-robot">${[2, 5, 8].map((n) => `<button class="nut" data-so="${n}" aria-pressed="${n === 5}" disabled>${n}</button>`).join('')}</div>
<button class="nut" data-chay disabled>Tạm dừng</button><button class="nut" data-duong aria-pressed="true" disabled>Đường đi</button><button class="nut" data-lai disabled>Làm lại</button></div>
<p class="he-thong"><b>Hệ thống</b> <span>Đơn chờ giao</span> <span class="don-cho"></span></p>
<canvas class="san-kho" tabindex="0" role="application" aria-label="Sơ đồ kho nhiều robot. Dùng phím mũi tên để chọn ô, Enter để gọi kệ hoặc đặt, bỏ vật cản."></canvas>
<p class="tin" role="status">Chạm vào một kệ để gọi robot tới lấy, hoặc chạm vào lối đi để đặt vật cản.</p></div>
<ol class="bang-lenh" aria-label="Lệnh của từng robot">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li><b>${i}</b><span>Chưa có lệnh</span><span>Đang ở ô sạc</span></li>`).join('')}</ol>
<noscript><p>Hãy bật JavaScript trong trình duyệt để chơi thử phần này.</p></noscript></div>
${QUA}</div></section>

<section class="phan-lo-trinh" id="lo-trinh"><div class="khuon"><h2 data-ke>${t(n.loTrinh.tieuDe)}</h2>
<ol class="tram">${n.loTrinh.muc.map((m) => `<li>${QUA}<div data-ke><h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></div></li>`).join('')}</ol>
<div class="ve-sau" data-ke="hop">${QUA}<h2>${t(n.huongPhatTrien.tieuDe)}</h2><ul>${n.huongPhatTrien.muc.map((m) => `<li><h3>${t(m.ten)}</h3><p>${t(m.moTa)}</p></li>`).join('')}</ul></div></div></section>

<section class="phan-nhom" id="nhom"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.nhom.tieuDe)}</h2><p>${t(n.nhom.loiDan)}</p></div>
<ul class="nguoi">${n.nhom.thanhVien.map(nguoi).join('')}${nguoi(n.nhom.huongDan)}</ul></div></section>

<section class="lien-he xanh" id="lien-he"><div class="khuon"><div class="dau-muc" data-ke><h2>${t(n.lienHe.tieuDe)}</h2><p>${t(n.lienHe.loiDan)}</p>
${n.lienHe.email ? `<p><a class="thu" href="mailto:${t(n.lienHe.email)}">${t(n.lienHe.email)}</a></p>` : n.lienHe.email === '' && thieu ? `<p>Email của nhóm: ${thieu}</p>` : ''}</div>
<div class="ben">${QUA}</div></div></section>
</main>
${cuoiTrang(n, bam)}`;
}

const dungLuong = (b) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const hai = (x) => String(x).padStart(2, '0');

// Trang riêng "Xem thêm về dự án": một mục mới nhất, một tuyến tài liệu, một danh sách bài báo.
export function taoXemThem(n, { css, js, bam, tep, anh = {} }) {
  const x = n.xemThem;
  const muc = x.muc.map((v) => {
    const d = v.ngay ? docNgay(v.ngay) : null;
    return { ...v, d, loai: v.loai || (v.tep ? 'tài liệu' : 'bài báo'), thu: d ? d.nam * 10000 + d.thang * 100 + d.ngay : 0 };
  }).sort((a, b) => b.thu - a.thu);
  const [dau, ...sau] = muc;

  const noi = (v) => `<a href="${t(v.tep ? `tep/${encodeURIComponent(v.tep)}` : v.link)}" target="_blank" rel="noopener">${t(v.ten)}</a>`;
  const nguon = (v) => `<p class="nguon">${v.tep ? `${v.tep.split('.').at(-1).toUpperCase()}, ${dungLuong(tep[v.tep])}` : `<span>${t(new URL(v.link).hostname.replace(/^www\./, ''))}</span>`}</p>`;
  const moTa = (v) => (v.moTa ? `<p>${t(v.moTa)}</p>` : '');
  const ngay = ({ d }, day) => {
    if (!d) return '';
    const truoc = [d.ngay && hai(d.ngay), d.thang && hai(d.thang)].filter(Boolean).join('/');
    const may = [d.nam, d.thang && hai(d.thang), d.ngay && hai(d.ngay)].filter(Boolean).join('-');
    return `<time datetime="${may}">${day ? [truoc, d.nam].filter(Boolean).join('/') : truoc ? `<b>${truoc}</b> ${d.nam}` : `<b>${d.nam}</b>`}</time>`;
  };
  const hinh = (v, ngayLapTuc) => {
    const a = v.anh && anh[v.anh];
    return a ? `<picture><source type="image/webp" srcset="${t(a.webp)}"><img src="${t(a.jpg)}" width="960" height="600" alt=""${ngayLapTuc ? '' : ' loading="lazy"'} decoding="async"></picture>` : '';
  };
  const trong = (loai) => `<p class="trong">Chưa có ${loai} nào${dau?.loai === loai ? ' khác' : ''}</p>`;
  const taiLieu = sau.filter((v) => v.loai === 'tài liệu'), baiBao = sau.filter((v) => v.loai === 'bài báo');

  return `${dauTrang(n, { css, js, bam, tieuDe: `${x.tieuDe} | MD AUTOBOT`, moTa: x.loiDan, duong: 'xem-them.html' })}
<div class="dai xanh"><div class="khuon"><h1>${t(x.tieuDe)}</h1><p>${t(x.loiDan)}</p></div></div>
<div class="khuon ba-cot">
<section id="moi-nhat"><h2>Mới nhất</h2>
<div class="tin-dau hang"><div class="khung-hinh">${(dau && hinh(dau, true)) || hinhRobot('ve-tin')}</div>
${dau ? `<h3>${noi(dau)}</h3>${moTa(dau)}<div class="dong-nguon">${ngay(dau, true)}${nguon(dau)}</div>` : '<p class="trong">Nhóm sẽ đăng bài báo và tài liệu đầu tiên ở đây.</p>'}</div></section>
<section id="tai-lieu"><h2>Tài liệu</h2>
${taiLieu.length ? `<ol class="tuyen">${taiLieu.map((v, i) => `<li class="hang">${i ? '' : XE}${ngay(v)}<h3>${noi(v)}</h3>${moTa(v)}${nguon(v)}</li>`).join('')}</ol>` : `<div class="tuyen">${XE}${trong('tài liệu')}</div>`}</section>
<section id="bai-bao"><h2>Bài báo</h2>
${baiBao.length ? `<ul class="bao">${baiBao.map((v) => `<li class="hang${v.anh ? ' co-anh' : ''}">${hinh(v)}<div>${ngay(v)}<h3>${noi(v)}</h3>${nguon(v)}</div></li>`).join('')}</ul>` : trong('bài báo')}</section>
</div>
</main>
${cuoiTrang(n, bam)}`;
}
