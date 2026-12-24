// Vẽ kho nhiều robot bằng Canvas 2D và nối với nút bấm, chuột, cảm ứng, bàn phím. Luật vận hành nằm ở mo-phong.js.
import { H, laKe, SAC, taoKho, TRAM, W } from './mo-phong.js';

const MUC = '#0a1a33', XANH = '#0047b3', NET = '#d3dae6', TRANG = '#fff', NHAT = '#dbe6f7';
const CHAY_TRUOC = 45; // giây: để người xem gặp ngay một kho đang làm việc

export function gan(khung) {
  const doc = matchMedia('(max-width: 699px)'), it = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = khung.querySelector('canvas'), c = cv.getContext('2d'), tin = khung.querySelector('.tin');
  const [soChay, soCho, soXong] = khung.querySelectorAll('.so-lieu b'), nutSo = [...khung.querySelectorAll('[data-so]')];
  const nutChay = khung.querySelector('[data-chay]'), nutDuong = khung.querySelector('[data-duong]');
  const k = taoKho({ so: 5 }), t = k.t;
  let S = 0, tro = 9 * W + 11, hienTro = false, chay = !it.matches, duong = true, thay = false, cho = 0, truoc = 0, luc = {};
  for (let i = 0; i < CHAY_TRUOC; i++) k.buoc(1);

  const noi = (s) => { tin.textContent = s; };
  const ghi = (nut, b) => nut.setAttribute('aria-pressed', b);
  // Điện thoại màn hình dọc: đổi hàng với cột cho ô đủ to để chạm.
  const diem = (x, y) => (doc.matches ? [(y + .5) * S, (x + .5) * S] : [(x + .5) * S, (y + .5) * S]);
  const tam = (o) => diem(o % W, (o / W) | 0);
  const vuong = (x, y, r, bo = 0) => c.roundRect(x - r, y - r, 2 * r, 2 * r, bo);
  const chu = (s, o, mau, co) => { c.fillStyle = mau; c.font = `600 ${co}px "Be Vietnam Pro",sans-serif`; c.fillText(s, ...tam(o)); };

  function ve() {
    const net = Math.max(1.2, S * .04), ti = cv.width / ((doc.matches ? H : W) * S);
    c.setTransform(ti, 0, 0, ti, 0, 0); c.setLineDash([]); c.lineJoin = c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = TRANG; c.fillRect(0, 0, W * S, W * S);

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
    chu('Sạc', 0, MUC, co);
    c.beginPath(); for (const s of TRAM) vuong(...tam(s[0] + 1), S * .4, S * .1); c.fillStyle = MUC; c.fill();
    TRAM.forEach((s, i) => chu(i + 1, s[0] + 1, TRANG, co));

    // lộ trình còn lại của từng robot
    if (duong) {
      c.beginPath();
      for (const r of t.robot) if (r.viec !== 'sac') { c.moveTo(...diem(r.x, r.y)); for (const o of [r.ke, ...k.loTrinh(r)]) c.lineTo(...tam(o)); }
      c.strokeStyle = 'rgba(0,71,179,.32)'; c.lineWidth = S * .08; c.stroke();
    }

    for (const r of t.robot) if (!r.tai) robot(r); // robot không chở đi dưới gầm kệ nên vẽ trước kệ
    ke((o) => t.coKe[o], MUC, 'rgba(255,255,255,.55)', net);
    const goi = k.dangGoi();
    if (goi.length) ke((o) => goi.includes(o), XANH, NHAT, net * 1.5);
    c.beginPath(); for (let o = 0; o < W * H; o++) if (t.chan[o]) vuong(...tam(o), S * .34, S * .07);
    c.fillStyle = MUC; c.fill();
    for (const r of t.robot) if (r.tai) {
      const [x, y] = diem(r.x, r.y);
      c.beginPath(); vuong(x, y, S * .4); c.fillStyle = NHAT; c.fill(); c.strokeStyle = XANH; c.lineWidth = net * 1.5; c.stroke();
      robot(r, .62);
    }
    if (hienTro) { const [x, y] = tam(tro); c.beginPath(); vuong(x, y, S / 2 - 1); c.strokeStyle = XANH; c.lineWidth = 3; c.stroke(); }
  }
  // kệ nhìn từ trên xuống: khung vuông và một thanh giữa
  function ke(co, vien, nen, net) {
    c.beginPath();
    for (let o = 0; o < W * H; o++) if (co(o)) vuong(...tam(o), S * .4);
    c.fillStyle = nen; c.fill();
    for (let o = 0; o < W * H; o++) if (co(o)) { const [x, y] = tam(o), r = S * .4; c.moveTo(x - r, y); c.lineTo(x + r, y); }
    c.strokeStyle = vien; c.lineWidth = net; c.stroke();
  }
  function robot(r, ti = 1) {
    c.save(); c.translate(...diem(r.x, r.y)); c.rotate(doc.matches ? Math.PI / 2 - r.goc : r.goc); c.scale(ti, ti);
    c.beginPath(); c.roundRect(-S * .34, -S * .28, S * .68, S * .56, S * .12); c.fillStyle = XANH; c.fill();
    c.beginPath(); c.arc(S * .15, 0, S * .09, 0, 7); c.fillStyle = TRANG; c.fill();
    c.restore();
  }

  const soLieu = () => {
    const lam = t.robot.filter((r) => r.viec !== 'sac');
    soChay.textContent = lam.length; soCho.textContent = lam.filter((r) => r.tai).length; soXong.textContent = t.xong;
    if (t.ket && !luc.ket) noi('Có robot hết đường đi. Hãy bỏ bớt vật cản.');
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
  const datChay = (b) => { chay = b; nutChay.textContent = b ? 'Tạm dừng' : 'Chạy'; tiep(); };
  const capNhat = () => { soLieu(); ve(); };

  const cham = (o) => {
    if (laKe(o)) noi(k.goiKe(o) ? 'Đã gọi kệ này. Robot rảnh kế tiếp sẽ tới lấy.' : t.coKe[o] ? 'Kệ này đã có robot nhận.' : 'Kệ này đang được chở đi.');
    else noi({ dat: 'Đã đặt vật cản. Các robot tính lại đường.', bo: 'Đã bỏ vật cản.', 'tu-choi': 'Không đặt được ở đây. Hãy chọn một ô trống khác.' }[k.datVatCan(o)]);
    capNhat();
  };
  const tenO = (o) => (laKe(o) ? (t.coKe[o] ? 'kệ hàng' : 'chỗ trống của kệ đang được chở') : t.robot.some((r) => r.o === o) ? 'robot' : t.chan[o] ? 'vật cản'
    : SAC.includes(o) ? 'ô sạc' : TRAM.some((s) => s[0] === o) ? 'trạm lấy hàng' : 'lối đi');

  const co = () => {
    const rong = cv.clientWidth, [a, b] = doc.matches ? [H, W] : [W, H], ti = Math.min(2, devicePixelRatio || 1);
    if (!rong) return;
    S = rong / a; cv.width = Math.round(rong * ti); cv.height = Math.round(rong * ti * b / a);
    ve();
  };

  nutSo.forEach((n) => { n.onclick = () => {
    k.datSo(+n.dataset.so); nutSo.forEach((m) => ghi(m, m === n));
    noi(`Kho chạy ${n.dataset.so} robot. Robot thừa làm xong việc rồi về ô sạc.`); capNhat();
  }; });
  nutChay.onclick = () => datChay(!chay);
  nutDuong.onclick = () => { duong = !duong; ghi(nutDuong, duong); ve(); };
  khung.querySelector('[data-lai]').onclick = () => { k.lamLai(); noi('Kho bắt đầu lại: robot rời ô sạc đi nhận việc.'); capNhat(); };
  cv.onclick = (e) => {
    const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) / S | 0, b = (e.clientY - r.top) / S | 0, [x, y] = doc.matches ? [b, a] : [a, b];
    if (x < W && y < H) { hienTro = false; tro = y * W + x; cham(tro); }
  };
  cv.onkeydown = (e) => {
    let d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) {
      if (doc.matches) d = [d[1], d[0]];
      const x = Math.max(0, Math.min(W - 1, tro % W + d[0])), y = Math.max(0, Math.min(H - 1, (tro / W | 0) + d[1]));
      tro = y * W + x; hienTro = true; ve();
      const [cot, hang] = doc.matches ? [y, x] : [x, y];
      noi(`Hàng ${hang + 1}, cột ${cot + 1}: ${tenO(tro)}.`);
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
  document.fonts?.ready.then(ve);
}
