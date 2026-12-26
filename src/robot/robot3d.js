// Phần điều khiển robot 3D: phóng to, kéo, nâng, mở vỏ, chỉ tên linh kiện. Việc vẽ nằm ở ve-robot.js, chỉ vẽ khi có gì đó thay đổi.
import { DIEM } from './bo-phan.js';
import { DAU, doNet, GAN, gioiHan, gocGan, GOC_MO, laBam, mayQuay, GOC_TRUOC, muiTen, tienToi, trungGi, viecKe } from './canh.js';
import { chieu } from './ma-tran.js';
import { taoToanMan } from './toan-man.js';
import { taoTuQuay } from './tu-quay.js';
import { noiTheo } from '../noi-theo.js';

const NHAN = [noiTheo('Nhấn Enter để phóng to toàn màn hình.', 'Press Enter for full screen.'),
  noiTheo('Nhấn Enter để mở hoặc đóng vỏ, phím cách để nâng hoặc hạ thùng hàng. Nhấn Esc để đóng.', 'Press Enter to open or close the shell, Space to lift or lower the box, Esc to close.')]
  .map((viec) => `${noiTheo('Mô hình 3D robot MD BOT V1.', '3D model of the MD BOT V1 robot.')} ${viec} ${noiTheo('Dùng phím mũi tên để xoay.', 'Use the arrow keys to turn it.')}`);

const taoTranh = () => {
  const t = document.createElement('canvas');
  t.tabIndex = 0;
  t.setAttribute('role', 'button');
  t.setAttribute('aria-label', NHAN[0]);
  return t;
};

// Vẽ ở luồng nền. __THO__ là tên file vẽ nền, do bước dựng trang điền vào.
function veNen(tranh, bao) {
  return new Promise((duoc, hong) => {
    const tho = new Worker(new URL(__THO__, import.meta.url));
    const bo = (loi) => { tho.terminate(); hong(loi); };
    tho.onerror = () => bo(new Error('Không chạy được luồng nền'));
    tho.onmessage = ({ data }) => {
      if (data.loi) bo(new Error(data.loi));
      else if (data === 'xong') duoc((canh) => tho.postMessage(canh));
      else bao(data);
    };
    const xa = tranh.transferControlToOffscreen();
    tho.postMessage({ tranh: xa }, [xa]);
  });
}
// Trình duyệt cũ: vẽ ngay ở luồng chính.
async function veTaiCho(tranh, bao) {
  const ve = await (await import('./ve-robot.js')).taoVe(tranh, bao);
  return (canh) => { if (ve(canh) && canh.bao) bao('hien'); };
}

// Máy tắt hiệu ứng vẫn thấy robot chuyển động (ý của nhóm).
export function gan(khung) {
  const vung = khung.closest('section');
  let lam = khung.dataset.san;
  const gio = { ...DAU, nang: +(lam === 'nang'), mo: +(lam === 'mo'), gan: 0, x: 0, y: 0, z: 0, a: 1, b: 1, c: 1, tam: 1 }, dich0 = { ...gio };
  let tranh = taoTranh(), guiVe, xin = 0, luc = 0, rong = 1, dai = 1, chon = '', goc, gocDong, daVe, keo, an, trung; // goc: góc nhìn trước khi phóng to linh kiện, gocDong: trước khi mở vỏ

  // hiện mô hình khi đã có cả phần vẽ lẫn kích thước khung
  const hien = () => { if (guiVe && rong > 1) { ve(); if (quay?.dang()) chay(); } };
  const bao = (tin) => {
    if (tin === 'hien') { vung.classList.add('co-3d'); daVe?.(); daVe = null; }
    else if (tin === 'mat') { cancelAnimationFrame(xin); xin = 0; vung.classList.remove('co-3d'); }
    else hien();
  };

  const doiCanh = (viec) => {
    quay?.cham();
    dat(viec);
    Object.assign(dich0, toan.dangMo() ? GOC_TRUOC : DAU);
    dich0.xoay = gocGan(gio.xoay, dich0.xoay);
    tranh.setAttribute('aria-label', NHAN[+toan.dangMo()]);
    tranh.focus({ preventScroll: true });
  };
  const toan = taoToanMan(khung, {
    // đo lại khung, vẽ, rồi báo khi hình mới đã lên; quá lâu thì cứ đi tiếp
    veXong: () => new Promise((duoc) => { daVe = duoc; setTimeout(duoc, 300); doKhung(); }),
    khiMo: () => doiCanh(''),
    khiDong: () => doiCanh(khung.dataset.san),
  });
  const quay = 'quay' in khung.dataset ? taoTuQuay(() => !!keo || lam === 'mo', () => chay()) : null;
  const diem = Object.keys(DIEM).map((ma) => {
    const n = document.createElement('button'), [t, d] = document.querySelectorAll(`[data-ma="${ma}"] > *`);
    n.className = 'diem'; n.type = 'button';
    n.setAttribute('aria-label', t.textContent); n.setAttribute('aria-pressed', 'false');
    n.onclick = () => (chon === ma ? thoi() : chonDiem(ma));
    return Object.assign(n, { ma, chu: [t.textContent, d.textContent] });
  });
  // Ô chú thích và mũi tên nối tới linh kiện đang phóng to.
  const chu = document.createElement('p'), net = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chu.className = 'chu-thich'; chu.setAttribute('aria-live', 'polite');
  net.setAttribute('class', 'mui-ten'); net.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 2; i++) net.append(document.createElementNS(net.namespaceURI, 'path'));
  let noi, o; // linh kiện đang được chú thích, và chỗ đặt ô
  const doO = () => { o = { x: chu.offsetLeft, y: chu.offsetTop, w: chu.offsetWidth, h: chu.offsetHeight }; };
  khung.append(tranh, ...diem, net, chu);
  vung.classList.toggle('dang-mo', !!gio.mo);
  // Chọn linh kiện thì máy quay tiến lại gần nó; bỏ chọn thì lùi về góc cũ.
  function chonDiem(ma) {
    const { xoay, cao } = dich0;
    if (ma) {
      if (!chon) goc = { xoay, cao };
      if (!gio.gan) { const { x, y, z, a, b, c, tam } = GAN[ma]; Object.assign(gio, { x, y, z, a, b, c, tam }); }
      Object.assign(dich0, GAN[ma], { gan: 1, xoay: gocGan(xoay, GAN[ma].xoay) });
    } else if (chon) Object.assign(dich0, goc, { gan: 0, xoay: gocGan(xoay, goc.xoay) });
    chon = ma;
    vung.classList.toggle('dang-gan', !!ma);
    chay();
    for (const a of vung.querySelectorAll('[data-chi]')) a.setAttribute('aria-pressed', a.dataset.chi === ma);
    for (const d of diem) {
      d.setAttribute('aria-pressed', d.ma === ma);
      if (d.ma === ma) { const b = document.createElement('strong'); b.textContent = d.chu[0]; chu.replaceChildren(b, ' ' + d.chu[1]); noi = ma; doO(); }
    }
  }

  function ve() {
    guiVe({ gio: { ...gio }, rong, dai, bao: !!daVe || !vung.classList.contains('co-3d') });
    khung.dataset.lanVe = +(khung.dataset.lanVe || 0) + 1;
    const { V } = mayQuay(gio, rong / dai);
    const { clientWidth: r, clientHeight: c } = khung;
    chu.style.opacity = net.style.opacity = Math.max(0, gio.gan * 2 - 1);
    chu.style.visibility = gio.gan ? 'visible' : 'hidden';
    if (!gio.mo) return;
    for (const d of diem) {
      const [u, v] = chieu(V, DIEM[d.ma]), x = (u + 1) / 2 * r, y = (1 - v) / 2 * c;
      d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      if (d.ma === noi) for (const p of net.children) p.setAttribute('d', muiTen(o, [x, y]));
    }
  }

  function buoc(t) {
    const dt = luc ? Math.min((t - luc) / 1000, .1) : 1 / 60;
    let con = !!quay?.dang();
    luc = t;
    if (con) dich0.xoay += quay.buoc(dt);
    for (const k in gio) {
      gio[k] = tienToi(gio[k], dich0[k], dt);
      con ||= gio[k] !== dich0[k];
    }
    ve();
    xin = con ? requestAnimationFrame(buoc) : 0;
    if (!con) luc = 0;
  }
  const chay = () => { if (!xin && guiVe) xin = requestAnimationFrame(buoc); };

  function dat(viec, ma = '') {
    lam = viec;
    dich0.nang = +(lam === 'nang');
    dich0.mo = +(lam === 'mo');
    vung.classList.toggle('dang-mo', !!dich0.mo);
    chonDiem(ma);
  }
  // Thôi xem linh kiện: ở trong trang thì đóng vỏ, về lại hình ban đầu; toàn màn hình thì vẫn mở vỏ để chọn cái khác.
  const thoi = () => (toan.dangMo() ? chonDiem('') : dat(khung.dataset.san));
  // Bấm vào một dòng trong bảng linh kiện: mở vỏ, phóng to đúng linh kiện đó. Bấm lại thì thôi.
  for (const a of vung.querySelectorAll('[data-chi]')) a.addEventListener('click', () => { if (!vung.classList.contains('co-3d')) return; if (chon === a.dataset.chi) thoi(); else dat('mo', a.dataset.chi); });

  const xoayThem = (x, y) => { Object.assign(dich0, gioiHan(GAN[chon], { xoay: dich0.xoay + x, cao: dich0.cao + y })); chay(); };
  // Ở trong trang: bấm là phóng to toàn màn hình.
  // Kín màn hình: bấm thùng hàng thì nâng hạ, bấm thân robot thì mở hoặc đóng vỏ, ra ngoài mô hình thì không có gì xảy ra.
  // Đang phóng to linh kiện: bấm vào mô hình là lùi ra.
  function bam(trung) {
    if (!toan.dangMo()) { if (chon) thoi(); else if (vung.classList.contains('co-3d')) toan.mo(); return; }
    if (!trung || trung === 'ban') return;
    if (chon) return thoi();
    const viec = viecKe(lam, trung);
    if (viec === lam) return;
    if (viec === 'mo') { gocDong = { xoay: dich0.xoay, cao: dich0.cao }; Object.assign(dich0, GOC_MO); }
    else if (lam === 'mo') Object.assign(dich0, gocDong);
    dich0.xoay = gocGan(gio.xoay, dich0.xoay);
    dat(viec);
  }
  // Con trỏ đang ở phần nào của mô hình.
  const cham = (e) => {
    const { left, top, width, height } = tranh.getBoundingClientRect();
    return trungGi(gio, rong / dai, [2 * (e.clientX - left) / width - 1, 1 - 2 * (e.clientY - top) / height]);
  };
  const ganTay = () => {
    tranh.onpointerdown = (e) => {
      if (e.button) return;
      trung = toan.dangMo() ? cham(e) : '';
      if (toan.dangMo() && !trung) return; // ấn ra ngoài mô hình thì không bấm, không xoay
      quay?.cham();
      keo = an = [e.clientX, e.clientY]; tranh.setPointerCapture(e.pointerId);
    };
    tranh.onpointermove = (e) => {
      if (!keo && toan.dangMo()) tranh.dataset.tro = cham(e); // để đổi hình con trỏ
      if (!keo || (an && laBam(an, [e.clientX, e.clientY]))) return;
      an = null;
      xoayThem((keo[0] - e.clientX) * .009, e.pointerType === 'mouse' || toan.dangMo() ? (e.clientY - keo[1]) * .005 : 0);
      keo = [e.clientX, e.clientY];
    };
    tranh.onpointerup = () => { if (an) bam(trung); keo = an = null; quay?.cham(); };
    tranh.onpointercancel = () => { keo = an = null; quay?.cham(); };
    tranh.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); quay?.cham(); if (!e.repeat) bam(e.key === ' ' ? 'thung' : 'than'); return; }
      const d = { ArrowLeft: [.25, 0], ArrowRight: [-.25, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
      if (!d) return;
      e.preventDefault();
      quay?.cham();
      xoayThem(...d);
    };
  };
  ganTay();
  function doKhung() {
    const { clientWidth: r, clientHeight: c } = khung;
    if (!r || !c) return;
    const d = doNet(r, c, devicePixelRatio || 1);
    doO();
    rong = Math.round(r * d); dai = Math.round(c * d);
    hien();
  }
  new ResizeObserver(doKhung).observe(khung);
  if (quay) new IntersectionObserver((ds) => quay.thay(ds.at(-1).isIntersecting)).observe(khung);

  const nen = typeof __THO__ === 'string' && window.Worker && tranh.transferControlToOffscreen;
  const batDau = nen ? veNen(tranh, bao).catch(() => {
    // vùng vẽ đã giao cho luồng nền thì không lấy lại được, phải thay cái mới
    const moi = taoTranh();
    tranh.replaceWith(moi); tranh = moi; ganTay();
    return veTaiCho(tranh, bao);
  }) : veTaiCho(tranh, bao);
  return batDau.then((f) => { guiVe = f; hien(); });
}
