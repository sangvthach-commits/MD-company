// Vẽ kho nhiều robot bằng Canvas 2D và nối với nút bấm, chuột, cảm ứng, bàn phím. Luật vận hành nằm ở mo-phong.js.
import { H, laKe, SAC, taoKho, tenKe, TRAM, W } from './mo-phong.js';
import { noiTheo } from '../noi-theo.js';

const MUC = '#0a1a33', XANH = '#0047b3', NET = '#d3dae6', TRANG = '#fff', NHAT = '#dbe6f7', MO = '#6b7a94';

export function gan(khung) {
  const doc = matchMedia('(max-width: 699px)'), it = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = khung.querySelector('canvas'), c = cv.getContext('2d'), tin = khung.querySelector('.tin');
  const [soChay, soCho, soXong] = khung.querySelectorAll('.so-lieu b'), nutSo = [...khung.querySelectorAll('[data-so]')];
  const nutChay = khung.querySelector('[data-chay]'), nutDuong = khung.querySelector('[data-duong]');
  const don = khung.querySelector('.don-cho'), bang = [...khung.querySelectorAll('.bang-lenh li')];
  const k = taoKho({ so: 5 }), t = k.t;
  let S = 0, tro = 9 * W + 11, hienTro = false, chay = !it.matches, duong = true, thay = false, cho = 0, truoc = 0, luc = {}, nguon = 0;

  const noi = (s) => { tin.textContent = s; };
  const ghi = (nut, b) => nut.setAttribute('aria-pressed', b);
  // Điện thoại màn hình dọc: đổi hàng với cột cho ô đủ to để chạm.
  const LE = 2; // màn hình dọc: chừa hai ô phía trên để nhìn thấy lệnh bay từ hệ thống xuống robot
  const diem = (x, y) => (doc.matches ? [(y + .5) * S, (x + .5 + LE) * S] : [(x + .5) * S, (y + .5) * S]);
  const tam = (o) => diem(o % W, (o / W) | 0);
  const vuong = (x, y, r, bo = 0) => c.roundRect(x - r, y - r, 2 * r, 2 * r, bo);
  const viet = (s, x, y, mau, co) => { c.fillStyle = mau; c.font = `600 ${co}px "Be Vietnam Pro",sans-serif`; c.fillText(s, x, y + co * .06); };
  const chu = (s, o, mau, co) => viet(s, ...tam(o), mau, co);
  // số của robot nằm ở góc kệ mà nó được giao
  const so = (r, x, y) => {
    const b = Math.max(7.5, S * .2); x += S * .36; y -= S * .36;
    c.beginPath(); c.arc(x, y, b, 0, 7); c.fillStyle = XANH; c.fill(); c.strokeStyle = TRANG; c.lineWidth = 1.5; c.stroke();
    viet(r.i + 1, x, y, TRANG, b * 1.45);
  };

  function ve() {
    const net = Math.max(1.2, S * .04), ti = cv.width / ((doc.matches ? H : W) * S);
    c.setTransform(ti, 0, 0, ti, 0, 0); c.setLineDash([]); c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = TRANG; c.fillRect(0, 0, W * S, (W + LE) * S);

    // mặt sàn: chấm dẫn đường, chỗ để kệ, ô sạc, trạm
    c.beginPath();
    for (let o = 0; o < W * H; o++) if (!laKe(o) && o % W && o % W < W - 1) { const [x, y] = tam(o); vuong(x, y, S * .035); }
    c.fillStyle = NET; c.fill();
    c.beginPath();
    for (let o = 0; o < W * H; o++) if (laKe(o) && !t.coKe[o]) vuong(...tam(o), S * .4);
    c.strokeStyle = NET; c.lineWidth = net; c.stroke();
    c.beginPath(); for (const o of SAC) vuong(...tam(o), S * .4, S * .1); c.stroke();
    c.beginPath(); for (const s of TRAM) vuong(...tam(s[0]), S * .46, S * .1); c.fillStyle = NHAT; c.fill();
    const co = Math.max(11, S * .32);
    for (let o = 0; o < W * H; o++) if (laKe(o) && !t.coKe[o]) chu(tenKe(o), o, MO, co);
    chu(noiTheo('Sạc', 'Dock'), 0, MUC, co);
    c.beginPath(); for (const s of TRAM) vuong(...tam(s[0] + 1), S * .4, S * .1); c.fillStyle = MUC; c.fill();
    TRAM.forEach((s, i) => chu(i + 1, s[0] + 1, TRANG, co));

    // lộ trình còn lại của từng robot
    if (duong) {
      c.beginPath();
      for (const r of t.robot) if (r.viec !== 'sac') { c.moveTo(...diem(r.x, r.y)); for (const o of [r.ke, ...k.loTrinh(r)]) c.lineTo(...tam(o)); }
      c.strokeStyle = 'rgba(0,71,179,.32)'; c.lineWidth = S * .08; c.stroke();
    }

    for (const r of t.robot) if (!r.tai) robot(r); // robot không chở đi dưới gầm kệ nên vẽ trước kệ
    const goi = k.dangGoi(), giao = t.robot.filter((r) => r.ma >= 0);
    ke((o) => t.coKe[o], NET, 'rgba(255,255,255,.72)', net, MUC);
    ke((o) => t.coKe[o] && (goi.includes(o) || giao.some((r) => r.ma === o)), XANH, NHAT, net * 1.6, XANH);
    c.setLineDash([S * .12, S * .1]); ke((o) => !t.coKe[o] && giao.some((r) => r.ma === o), XANH, TRANG, net, XANH); c.setLineDash([]);
    for (const r of giao) so(r, ...tam(r.ma));
    c.beginPath(); for (let o = 0; o < W * H; o++) if (t.chan[o]) vuong(...tam(o), S * .34, S * .07);
    c.fillStyle = MUC; c.fill();
    for (const r of t.robot) if (r.tai) {
      const [x, y] = diem(r.x, r.y);
      c.beginPath(); vuong(x, y, S * .4); c.fillStyle = XANH; c.fill();
      viet(tenKe(r.ma), x, y, TRANG, co); so(r, x, y);
    }
    for (const r of t.robot) if (r.viec === 'nhan') lenh(r, co);
    if (hienTro) { const [x, y] = tam(tro); c.beginPath(); vuong(x, y, S / 2 - 1); c.strokeStyle = XANH; c.lineWidth = 3; c.stroke(); }
  }
  // kệ nhìn từ trên xuống: khung vuông mang mã của chỗ đó
  function ke(co, vien, nen, net, mau) {
    c.beginPath();
    for (let o = 0; o < W * H; o++) if (co(o)) vuong(...tam(o), S * .4);
    c.fillStyle = nen; c.fill();
    c.strokeStyle = vien; c.lineWidth = net; c.stroke();
    for (let o = 0; o < W * H; o++) if (co(o)) chu(tenKe(o), o, mau, Math.max(11, S * .32));
  }
  // Lệnh đi từ hàng đơn của hệ thống (mép trên) tới robot; tới nơi thì robot sáng viền: đã nhận.
  function lenh(r, co) {
    const [x, y] = diem(r.x, r.y), p = Math.min(1, k.daGui(r) / .75), a = nguon + (x - nguon) * p, b = y * p;
    c.beginPath(); c.moveTo(nguon, 0); c.lineTo(x, y); c.setLineDash([S * .1, S * .14]); c.strokeStyle = XANH; c.lineWidth = S * .05; c.stroke(); c.setLineDash([]);
    if (p < 1) { c.beginPath(); c.roundRect(a - co * 1.1, b - co * .8, co * 2.2, co * 1.6, co * .5); c.fillStyle = XANH; c.fill(); viet(tenKe(r.ma), a, b, TRANG, co); }
    else { c.beginPath(); vuong(x, y, S * .5, S * .2); c.strokeStyle = XANH; c.lineWidth = S * .07; c.stroke(); robot(r); }
  }
  function robot(r) {
    c.save(); c.translate(...diem(r.x, r.y)); c.rotate(doc.matches ? Math.PI / 2 - r.goc : r.goc);
    c.beginPath(); c.roundRect(-S * .34, -S * .28, S * .68, S * .56, S * .12); c.fillStyle = XANH; c.fill();
    c.beginPath(); c.arc(S * .27, 0, S * .04, 0, 7); c.fillStyle = TRANG; c.fill();
    c.restore(); viet(r.i + 1, ...diem(r.x, r.y), TRANG, Math.max(11, S * .32));
  }

  const soLieu = () => {
    const lam = t.robot.filter((r) => r.viec !== 'sac');
    soChay.textContent = lam.length; soCho.textContent = lam.filter((r) => r.tai).length; soXong.textContent = t.xong;
    if (t.ket && !luc.ket) noi(noiTheo('Có robot hết đường đi. Hãy bỏ bớt vật cản.', 'A robot has no way through. Remove an obstacle.'));
    don.replaceChildren(...t.don.map((o) => Object.assign(document.createElement('span'), { textContent: tenKe(o) })));
    bang.forEach((d, i) => { const [a, b] = k.lenh(t.robot[i]); d.children[1].textContent = a; d.children[2].textContent = b; d.classList.toggle('nghi', t.robot[i].viec === 'sac'); });
    luc = { gio: performance.now(), ket: t.ket };
  };
  const nhip = (gio) => {
    cho = 0;
    if (truoc) k.buoc(Math.min(.1, (gio - truoc) / 1000));
    truoc = gio; ve();
    if (gio - luc.gio > 400) soLieu();
    tiep();
  };
  const tiep = () => { if (chay && thay) cho ||= requestAnimationFrame(nhip); else { cancelAnimationFrame(cho); cho = truoc = 0; } };
  const datChay = (b) => { chay = b; nutChay.textContent = b ? noiTheo('Tạm dừng', 'Pause') : noiTheo('Chạy', 'Run'); tiep(); };
  const capNhat = () => { soLieu(); ve(); };

  const ai = (o) => t.robot.find((r) => r.o === o), noiLenh = (r) => `Robot ${r.i + 1}. ${k.lenh(r).join('. ')}.`;
  const cham = (o) => {
    if (laKe(o)) noi(k.goiKe(o) ? noiTheo(`Đã gọi kệ ${tenKe(o)}. Hệ thống sẽ giao cho robot rảnh kế tiếp.`, `Shelf ${tenKe(o)} called. The system will give it to the next free robot.`) : noiTheo(`Kệ ${tenKe(o)} đã có trong lệnh rồi.`, `Shelf ${tenKe(o)} is already in a task.`));
    else if (ai(o)) noi(noiLenh(ai(o)));
    else noi({ dat: noiTheo('Đã đặt vật cản. Các robot tính lại đường.', 'Obstacle added. The robots are finding new paths.'), bo: noiTheo('Đã bỏ vật cản.', 'Obstacle removed.'), 'tu-choi': noiTheo('Không đặt được ở đây. Hãy chọn một ô trống khác.', 'Nothing can go here. Choose another empty cell.') }[k.datVatCan(o)]);
    capNhat();
  };
  const tenO = (o) => (laKe(o) ? (t.coKe[o] ? noiTheo(`kệ ${tenKe(o)}`, `shelf ${tenKe(o)}`) : noiTheo(`chỗ trống của kệ ${tenKe(o)}`, `empty place of shelf ${tenKe(o)}`)) : ai(o) ? noiLenh(ai(o)).slice(0, -1) : t.chan[o] ? noiTheo('vật cản', 'obstacle')
    : SAC.includes(o) ? noiTheo('ô sạc', 'charging dock') : TRAM.some((s) => s[0] === o) ? noiTheo('trạm lấy hàng', 'picking station') : noiTheo('lối đi', 'aisle'));

  const co = () => {
    const rong = cv.clientWidth, [a, b] = doc.matches ? [H, W + LE] : [W, H], ti = Math.min(2, devicePixelRatio || 1);
    if (!rong) return;
    S = rong / a; cv.width = Math.round(rong * ti); cv.height = Math.round(rong * ti * b / a);
    nguon = Math.max(S / 2, Math.min(rong - S / 2, don.getBoundingClientRect().left + 20 - cv.getBoundingClientRect().left));
    ve();
  };

  nutSo.forEach((n) => { n.onclick = () => {
    k.datSo(+n.dataset.so); nutSo.forEach((m) => ghi(m, m === n));
    noi(noiTheo(`Kho chạy ${n.dataset.so} robot. Robot thừa làm xong việc rồi về ô sạc.`, `Running ${n.dataset.so} robots. Extra robots finish their task, then go back to charge.`)); capNhat();
  }; });
  nutChay.onclick = () => datChay(!chay);
  nutDuong.onclick = () => { duong = !duong; ghi(nutDuong, duong); ve(); };
  khung.querySelector('[data-lai]').onclick = () => {
    k.lamLai(); noi(it.matches ? noiTheo('Kho đã về lúc đầu. Bấm Chạy để robot nhận lệnh.', 'The warehouse is back at the start. Press Run to give the robots their tasks.') : noiTheo('Kho bắt đầu lại: hệ thống giao lệnh cho từng robot.', 'Starting again: the system is giving each robot a task.'));
    capNhat(); if (!it.matches) datChay(true);
  };
  cv.onclick = (e) => {
    const r = cv.getBoundingClientRect(), a = Math.floor((e.clientX - r.left) / S), b = Math.floor((e.clientY - r.top) / S), [x, y] = doc.matches ? [b - LE, a] : [a, b];
    if (x >= 0 && x < W && y >= 0 && y < H) { hienTro = false; tro = y * W + x; cham(tro); }
  };
  cv.onkeydown = (e) => {
    let d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) {
      if (doc.matches) d = [d[1], d[0]];
      const x = Math.max(0, Math.min(W - 1, tro % W + d[0])), y = Math.max(0, Math.min(H - 1, (tro / W | 0) + d[1]));
      tro = y * W + x; hienTro = true; ve();
      const [cot, hang] = doc.matches ? [y, x] : [x, y];
      noi(`${noiTheo('Hàng', 'Row')} ${hang + 1}, ${noiTheo('cột', 'column')} ${cot + 1}: ${tenO(tro)}.`);
    } else if (e.key === 'Enter' || e.key === ' ') cham(tro);
    else return;
    e.preventDefault();
  };
  cv.onfocus = () => { if (cv.matches(':focus-visible')) { hienTro = true; ve(); } };
  cv.onblur = () => { hienTro = false; ve(); };

  khung.querySelectorAll('button').forEach((b) => { b.disabled = false; });
  doc.addEventListener('change', co);
  new ResizeObserver(co).observe(cv);
  co(); soLieu(); datChay(chay);
  new IntersectionObserver(([e]) => { thay = e.isIntersecting; tiep(); }).observe(cv);
  document.fonts?.ready.then(co);
}
