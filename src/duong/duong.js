// Robot nhỏ chạy theo trang. Mỗi khối nội dung là một kệ hàng; đường đi được tính thật bằng A* mỗi khi bố cục đổi.
import { chamSvg, doDai, duongSvg, quetTia, theoY, timTuyenDan, viTri } from './tuyen.js';

const NS = 'http://www.w3.org/2000/svg';
const the = (ten, thuocTinh, cha) => {
  const e = document.createElementNS(NS, ten);
  for (const k in thuocTinh) e.setAttribute(k, thuocTinh[k]);
  cha?.append(e);
  return e;
};

// Nhường chỗ cho trang giữa các chặng tính, để cuộn và bấm không bị khựng.
const nghi = () => globalThis.scheduler?.yield?.() ?? new Promise((xong) => setTimeout(xong));

// Khung bao vừa sát phần nhìn thấy: đo từng dòng chữ, ảnh và nút, không lấy cả bề ngang của đoạn văn.
function khungBao(e, dx, dy) {
  let ds = [e.getBoundingClientRect()];
  if (e.dataset.ke !== 'hop') {
    // offsetParent rỗng là nút đang nổi cố định trên màn hình, không nằm trên mặt sàn
    ds = [...e.querySelectorAll('img,button')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
    const di = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange();
    while (di.nextNode()) { if (!di.currentNode.parentElement.offsetParent) continue; r.selectNodeContents(di.currentNode); ds.push(...r.getClientRects()); }
  }
  ds = ds.filter((r) => r.width && r.height);
  if (!ds.length) return null;
  const x = Math.min(...ds.map((r) => r.left)), y = Math.min(...ds.map((r) => r.top));
  return { x: x + dx, y: y + dy, w: Math.max(...ds.map((r) => r.right)) - x, h: Math.max(...ds.map((r) => r.bottom)) - y };
}

export function gan() {
  const goc = document.documentElement, it = matchMedia('(prefers-reduced-motion: reduce)');
  const nut = document.getElementById('nut-mat-san'), chuNut = nut.textContent;
  const lop = document.createElement('div');
  lop.className = 'lop-duong'; lop.setAttribute('aria-hidden', 'true');
  const svg = the('svg', {}, lop), mau = the('linearGradient', { id: 'mau-duong', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0 }, the('defs', {}, svg));
  const son = 'url(#mau-duong)';
  const oKin = the('path', { class: 'o-kin', fill: son }, svg), keHang = the('path', { class: 'ke-hang', fill: son }, svg);
  const mo = the('path', { class: 'du-kien', stroke: son }, svg), dam = the('path', { class: 'da-di', stroke: son }, svg);
  // tia quét cũng là SVG: khung canvas làm trang đứng chờ phần đồ họa khởi động (đo được tới 119 ms)
  const tia = the('svg', { class: 'tia' }, lop), cham = the('path', { stroke: son }, tia);
  const xe = document.createElement('div');
  xe.className = 'xe';
  xe.innerHTML = '<svg viewBox="-20 -16 40 32"><rect x="-18" y="-14" width="36" height="28" rx="5" fill="#fff" stroke="#0047b3" stroke-width="2.5"/><rect x="-11" y="-8.5" width="17" height="17" rx="1.5" fill="#0047b3"/><path d="M11.5-7v14" stroke="#0047b3" stroke-width="3" stroke-linecap="round"/></svg>';
  lop.append(xe);
  document.body.append(lop);

  let d = null, luoi = null, lan = 0, khoi = [], tram = [], s = 0, dich = 0, xin = 0, luc = 0, cao = 1, tam = 150;

  async function tinh() {
    const lanNay = ++lan, hep = innerWidth < 700, dx = scrollX, dy = scrollY, r = hep ? 15 : 22;
    lop.style.height = 0;
    const rong = goc.clientWidth, caoMoi = document.body.scrollHeight;
    lop.style.height = `${caoMoi}px`;
    const khoiMoi = [...document.querySelectorAll('[data-ke]')].map((e) => khungBao(e, dx, dy)).filter(Boolean);
    const xanhMoi = [...document.querySelectorAll('.xanh')].map((e) => { const b = e.getBoundingClientRect(); return [b.top + dy, b.bottom + dy]; });
    const qua = [...document.querySelectorAll('[data-qua]')].filter((e) => e.getClientRects().length).map((e) => { const b = e.getBoundingClientRect(); return [b.left + dx + b.width / 2, b.top + dy + b.height / 2]; });
    const tramMoi = [...document.querySelectorAll('.tram .qua')].map((e) => [e, e.getBoundingClientRect().top + dy]);
    const viec = timTuyenDan({ rong, cao: caoMoi, o: hep ? 8 : 14, banKinh: r, mep: xe.offsetWidth / 2, khoi: khoiMoi }, qua);
    let b;
    do {
      await nghi();
      if (lanNay !== lan) return; // bố cục vừa đổi, lần tính mới sẽ lo
    } while (!(b = viec.next()).done);
    await nghi();
    if (lanNay !== lan) return;
    const { t } = b.value;
    luoi = b.value.luoi; cao = caoMoi; khoi = khoiMoi; tram = tramMoi;
    lop.classList.toggle('khong-duong', !t);
    if (!t) { d = null; cancelAnimationFrame(xin); xin = luc = 0; return; }
    const tiLe = d ? s / d.tong : 0;
    d = doDai(t);
    s = tiLe * d.tong;
    svg.setAttribute('viewBox', `0 0 ${rong} ${cao}`);
    svg.setAttribute('width', rong); svg.setAttribute('height', cao);
    mau.setAttribute('y2', cao);
    mau.replaceChildren();
    const moc = (y, m) => the('stop', { offset: y / cao, 'stop-color': m }, mau);
    moc(0, '#0047b3');
    for (const [a, b] of xanhMoi) { moc(a, '#0047b3'); moc(a, '#fff'); moc(b, '#fff'); moc(b, '#0047b3'); }
    const p = duongSvg(t, hep ? 14 : 26);
    mo.setAttribute('d', p); dam.setAttribute('d', p);
    dam.setAttribute('pathLength', 1); dam.setAttribute('stroke-dasharray', '1 1');
    keHang.setAttribute('d', khoi.map((k) => `M${k.x | 0} ${k.y | 0}h${k.w | 0}v${k.h | 0}h-${k.w | 0}z`).join(''));
    veO();
    tam = hep ? 90 : 150;
    tia.setAttribute('width', tam * 2); tia.setAttribute('height', tam * 2);
    nham();
    ve();
  }

  // Lưới ô chỉ hiện khi bật "Xem trang như robot thấy", nên tới lúc đó mới vẽ.
  function veO() {
    if (!luoi || !goc.classList.contains('nhin-robot')) return;
    // gộp các ô kín liền nhau trên một hàng thành một vệt để hình vẽ nhẹ
    let v = '';
    for (let h = 0; h < luoi.hang; h++) for (let c = 0; c < luoi.cot; c++) {
      if (!luoi.kin[h * luoi.cot + c]) continue;
      const tu = c;
      while (c < luoi.cot && luoi.kin[h * luoi.cot + c]) c++;
      v += `M${tu * luoi.o} ${h * luoi.o}h${(c - tu) * luoi.o - 1}v${luoi.o - 1}h-${(c - tu) * luoi.o - 1}z`;
    }
    oKin.setAttribute('d', v);
  }

  function nham() {
    if (!d) return;
    const h = goc.clientHeight, het = Math.max(1, cao - h), f = scrollY / het;
    dich = f > .995 ? d.tong : theoY(d, scrollY + h * (.55 + .35 * Math.max(0, (f - .9) / .1)));
    if (!xin && dich !== s) xin = requestAnimationFrame(buoc);
  }

  function ve() {
    const { x, y, goc: a } = viTri(d, s);
    xe.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(3)}rad)`;
    // chỉ sáng trạm robot đang đứng; sáng hết các trạm đã qua dễ bị hiểu là giai đoạn đã làm xong
    for (const [e, yTram] of tram) e.classList.toggle('dang-dung', Math.abs(y - yTram) < 48);
    dam.setAttribute('stroke-dashoffset', (1 - s / d.tong).toFixed(5));
    tia.style.transform = `translate(${(x - tam).toFixed(1)}px,${(y - tam).toFixed(1)}px)`;
    tia.setAttribute('viewBox', `${x - tam} ${y - tam} ${tam * 2} ${tam * 2}`);
    cham.setAttribute('d', chamSvg(quetTia({ x, y }, khoi.filter((k) => k.y < y + tam && k.y + k.h > y - tam), 72, tam)));
    lop.soLanVe = (lop.soLanVe || 0) + 1;
  }

  function buoc(t) {
    const dt = luc ? Math.min((t - luc) / 1000, .05) : 1 / 60, xa = dich - s;
    luc = t;
    // chạy êm khi gần, tăng tốc khi người xem cuộn nhanh
    if (it.matches || Math.abs(xa) < .5) s = dich;
    else s += xa * (1 - Math.exp(-dt * 5));
    ve();
    xin = s === dich ? 0 : requestAnimationFrame(buoc);
    if (!xin) luc = 0;
  }

  const khungNut = nut.closest('.mat-san');
  // nút rời chỗ để nổi trên màn hình, nên giữ nguyên chiều cao cũ cho trang khỏi nhảy
  const datMatSan = (bat) => { if (bat) khungNut.style.setProperty('--cao', `${khungNut.offsetHeight}px`); goc.classList.toggle('nhin-robot', bat); veO(); nut.setAttribute('aria-pressed', bat); nut.textContent = bat ? nut.dataset.tat : chuNut; };
  nut.hidden = false;
  nut.onclick = () => datMatSan(!goc.classList.contains('nhin-robot'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && goc.classList.contains('nhin-robot')) datMatSan(false); });
  addEventListener('scroll', nham, { passive: true });
  let hen;
  new ResizeObserver(() => { clearTimeout(hen); hen = setTimeout(tinh, 120); }).observe(document.querySelector('main'));
  document.fonts.ready.then(tinh);
}
