// Phần điều khiển robot 3D: kéo, nâng, mở vỏ, chỉ tên linh kiện. Việc vẽ nằm ở ve-robot.js, chỉ vẽ khi có gì đó thay đổi.
import { DIEM } from './bo-phan.js';
import { DAU, laBam, mayQuay, tienToi, viecKe } from './canh.js';
import { chieu } from './ma-tran.js';

const GOI_Y = {
  nang: 'Bấm vào robot để xem bên trong, kéo để xoay',
  mo: 'Bấm chấm tròn để xem tên, bấm robot để đóng vỏ',
  '': 'Bấm vào robot để nâng kệ hàng',
};

const taoTranh = () => {
  const t = document.createElement('canvas');
  t.tabIndex = 0;
  t.setAttribute('role', 'button');
  t.setAttribute('aria-label', 'Mô hình 3D robot MD BOT V1. Nhấn Enter để lần lượt xem bên trong, hạ hàng, nâng hàng. Dùng phím mũi tên để xoay.');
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

export function gan(khung) {
  const vung = khung.closest('section');
  const it = matchMedia('(prefers-reduced-motion: reduce)'), nut = [...vung.querySelectorAll('[data-lam]')];
  let lam = khung.dataset.san;
  const gio = { ...DAU, nang: +(lam === 'nang'), mo: +(lam === 'mo') }, dich0 = { ...gio };
  let tranh = taoTranh(), guiVe, xin = 0, luc = 0, rong = 1, dai = 1, chon = '';

  // hiện mô hình khi đã có cả phần vẽ lẫn kích thước khung
  const hien = () => { if (guiVe && rong > 1) ve(); };
  const bao = (tin) => {
    if (tin === 'hien') vung.classList.add('co-3d');
    else if (tin === 'mat') { cancelAnimationFrame(xin); xin = 0; vung.classList.remove('co-3d'); }
    else hien();
  };

  const ten = khung.querySelector('.the-ten'); // chỉ màn hình đầu có; phần dưới đã có bảng linh kiện
  const diem = Object.keys(DIEM).map((ma) => {
    const n = document.createElement('button'), [t, d] = document.querySelectorAll(`[data-ma="${ma}"] > *`);
    n.className = 'diem'; n.type = 'button';
    n.setAttribute('aria-label', t.textContent); n.setAttribute('aria-pressed', 'false');
    n.onclick = () => chonDiem(chon === ma ? '' : ma);
    return Object.assign(n, { ma, chu: [t.textContent, d.textContent] });
  });
  khung.append(tranh, ...diem);
  vung.classList.toggle('dang-mo', !!gio.mo);
  function chonDiem(ma) {
    chon = ma;
    if (ten) ten.textContent = GOI_Y[lam];
    for (const a of vung.querySelectorAll('[data-chi]')) a.setAttribute('aria-pressed', a.dataset.chi === ma);
    for (const d of diem) {
      d.setAttribute('aria-pressed', d.ma === ma);
      if (ten && d.ma === ma) { const b = document.createElement('strong'); b.textContent = d.chu[0]; ten.replaceChildren(b, ' ' + d.chu[1]); }
    }
  }

  chonDiem('');

  function ve() {
    guiVe({ gio: { ...gio }, rong, dai, bao: !vung.classList.contains('co-3d') });
    khung.dataset.lanVe = +(khung.dataset.lanVe || 0) + 1;
    if (!gio.mo) return;
    const { V } = mayQuay(gio, rong / dai);
    for (const d of diem) {
      const [x, y] = chieu(V, DIEM[d.ma]);
      d.style.transform = `translate(${((x + 1) / 2 * khung.clientWidth).toFixed(1)}px,${((1 - y) / 2 * khung.clientHeight).toFixed(1)}px)`;
    }
  }

  function buoc(t) {
    const dt = luc ? Math.min((t - luc) / 1000, .1) : 1 / 60;
    let con = false;
    luc = t;
    for (const k in gio) {
      gio[k] = it.matches ? dich0[k] : tienToi(gio[k], dich0[k], dt);
      con ||= gio[k] !== dich0[k];
    }
    ve();
    xin = con ? requestAnimationFrame(buoc) : 0;
    if (!con) luc = 0;
  }
  const chay = () => { if (!xin && guiVe) xin = requestAnimationFrame(buoc); };

  function dat(viec) {
    lam = viec;
    dich0.nang = +(lam === 'nang');
    dich0.mo = +(lam === 'mo');
    for (const n of nut) n.setAttribute('aria-pressed', n.dataset.lam === lam);
    vung.classList.toggle('dang-mo', !!dich0.mo);
    chonDiem('');
    chay();
  }
  for (const n of nut) n.onclick = () => dat(lam === n.dataset.lam ? '' : n.dataset.lam);
  // Bấm vào một dòng trong bảng linh kiện: mở vỏ và chỉ đúng chỗ.
  for (const a of vung.querySelectorAll('[data-chi]')) a.addEventListener('click', () => { if (vung.classList.contains('co-3d')) { dat('mo'); chonDiem(a.dataset.chi); } });

  const nghieng = (them) => { dich0.cao = Math.min(.7, Math.max(.08, dich0.cao + them)); };
  let keo, an;
  const ganTay = () => {
    tranh.onpointerdown = (e) => { if (e.button) return; keo = an = [e.clientX, e.clientY]; tranh.setPointerCapture(e.pointerId); };
    tranh.onpointermove = (e) => {
      if (!keo || (an && laBam(an, [e.clientX, e.clientY]))) return;
      an = null;
      dich0.xoay -= (e.clientX - keo[0]) * .009;
      if (e.pointerType === 'mouse') nghieng((e.clientY - keo[1]) * .005);
      keo = [e.clientX, e.clientY];
      chay();
    };
    tranh.onpointerup = () => { if (an) dat(viecKe(lam)); keo = an = null; };
    tranh.onpointercancel = () => { keo = an = null; };
    tranh.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) dat(viecKe(lam)); return; }
      const d = { ArrowLeft: [.25, 0], ArrowRight: [-.25, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
      if (!d) return;
      e.preventDefault();
      dich0.xoay += d[0]; nghieng(d[1]);
      chay();
    };
  };
  ganTay();
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2), r = Math.round(khung.clientWidth * d), c = Math.round(khung.clientHeight * d);
    if (!r || !c) return;
    rong = r; dai = c;
    hien();
  }).observe(khung);

  const nen = typeof __THO__ === 'string' && window.Worker && tranh.transferControlToOffscreen;
  const batDau = nen ? veNen(tranh, bao).catch(() => {
    // vùng vẽ đã giao cho luồng nền thì không lấy lại được, phải thay cái mới
    const moi = taoTranh();
    tranh.replaceWith(moi); tranh = moi; ganTay();
    return veTaiCho(tranh, bao);
  }) : veTaiCho(tranh, bao);
  return batDau.then((f) => { guiVe = f; hien(); });
}
