// Luật của kho nhiều robot, không dính gì tới màn hình nên thử được bằng máy.
// Mỗi nhịp mọi robot cùng chọn ô kế tiếp theo cách PIBT: robot đợi lâu nhất chọn trước, robot chắn đường phải tránh ra.
import { noiTheo } from '../noi-theo.js';
export const W = 22, H = 10, TOI_DA = 8;
const NHIP = .42, NHAN = 4, CACH = 2, DON = 4, /* số nhịp nhận lệnh, số nhịp giữa hai lần giao, số đơn luôn nằm chờ */ HUONG = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // giây cho một ô; phải, xuống, trái, lên
export const laKe = (o) => { const x = o % W, y = (o / W) | 0; return y % 3 > 0 && x > 1 && x < 16 && x % 5 !== 1; };
// Mã chỗ để kệ: chín khu từ A đến I, mỗi khu tám chỗ đánh số từ trái sang phải, hàng trên trước.
export const tenKe = (o) => { const x = o % W - 2, y = (o / W) | 0; return 'ABCDEFGHI'[((y / 3) | 0) * 3 + ((x / 5) | 0)] + (x % 5 + (y % 3 - 1) * 4 + 1); };
export const TRAM = [1, 4, 7].map((y) => [20, 19, 18].map((x) => y * W + x)); // ô đứng lấy hàng, rồi hai ô xếp hàng
export const SAC = [1, 2, 3, 4, 5, 6, 7, 8].map((y) => y * W);
const laTuong = (o) => o % W === W - 1 || o === 0 || o === (H - 1) * W;
const KE = Array.from({ length: W * H }, (_, o) => o).filter(laKe);

const canh = (o, h) => {
  const x = o % W + HUONG[h][0], y = ((o / W) | 0) + HUONG[h][1];
  return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
};
// Chiều nên đi của từng lối, để hai dòng robot ít gặp nhau. -1 là đi chiều nào cũng được.
const CHIEU = Array.from({ length: W * H }, (_, o) => {
  const x = o % W, y = (o / W) | 0, doc = { 1: 3, 6: 1, 11: 3, 16: 1, 17: 3 }[x];
  if (x > 17) return [-1, 0, 2][y % 3];
  if (y % 3 === 0) return doc === undefined ? (y % 6 ? 2 : 0) : -1;
  return doc ?? -1;
});

export function taoKho({ so = 5, hat = Date.now() } = {}) {
  const t = { so };
  let nho, goi, dat, chu, giu, dang; // goi: bao nhiêu đơn đầu hàng là do người xem gọi
  const ngau = (n) => (hat = (hat * 48271 % 2147483647) || 1) % n;

  // Quãng đường từ mọi ô tới đích. Robot chở kệ chỉ đi được trong lối, robot không chở thì chui được dưới gầm kệ.
  function quang(dich, tai) {
    const khoa = dich * 2 + tai;
    if (nho.has(khoa)) return nho.get(khoa);
    const d = new Float64Array(W * H).fill(Infinity), hang = [dich];
    d[dich] = 0;
    for (let i = 0; i < hang.length; i++) for (let h = 0; h < 4; h++) {
      const o = hang[i], m = canh(o, h);
      if (m < 0 || laTuong(m) || t.chan[m] || (tai && laKe(m))) continue;
      const g = d[o] + 1 + (CHIEU[m] === h ? 2 : 0) + (o % W ? 0 : 6); // đi từ m sang o là ngược hướng h
      if (g < d[m]) { d[m] = g; hang.push(m); }
    }
    nho.set(khoa, d);
    return d;
  }
  const xa = (r) => quang(r.dich, r.tai);

  const themDon = () => { while (t.don.length < DON) { const c = KE[ngau(KE.length)]; if (!dat[c]) { dat[c] = 1; t.don.push(c); } } };
  // Hệ thống giao đơn đầu hàng cho robot đang rảnh, kèm trạm đang ít việc nhất. Mỗi lúc chỉ giao cho một robot.
  const nhanViec = (r) => {
    if (t.phat) return;
    t.phat = CACH;
    const dong = TRAM.map((_, i) => t.robot.filter((q) => q.tram === i).length);
    r.ma = r.dich = t.don.shift(); r.tram = r.giao = dong.indexOf(Math.min(...dong)); r.viec = 'nhan'; r.nghi = NHAN;
    if (goi) goi--;
    themDon();
  };
  const xongViec = (r) => {
    r.ma = -1;
    if (r.i < t.so && r.pin > .3) { r.viec = 'cho'; r.dich = r.o; return nhanViec(r); }
    r.can = r.pin > .3 ? .3 : .9; r.viec = 'veSac'; r.dich = SAC[r.i];
  };

  // Robot vừa tới một ô: đã tới đích hoặc làm xong động tác thì sang việc kế.
  function xet(r) {
    if (r.nghi && --r.nghi) return;
    if (r.viec === 'sac') { r.pin = Math.min(1, r.pin + .02); if (r.i < t.so && r.pin >= r.can) nhanViec(r); return; }
    if (r.viec === 'cho') return xongViec(r);
    if (r.viec === 'nhan') r.viec = 'toiKe';
    if (r.o !== r.dich) return;
    r.doi = 0;
    if (r.viec === 'toiKe') { r.viec = 'nang'; r.nghi = 2; }
    else if (r.viec === 'nang') { t.coKe[r.o] = 0; r.tai = 1; r.viec = 'toiTram'; }
    else if (r.viec === 'toiTram' && r.o === TRAM[r.tram][0]) { r.viec = 'lay'; r.nghi = 6; }
    else if (r.viec === 'lay') { t.xong++; r.tram = -1; r.viec = 'tra'; r.dich = r.ma; }
    else if (r.viec === 'tra') { r.viec = 'ha'; r.nghi = 2; }
    else if (r.viec === 'ha') { t.coKe[r.o] = 1; dat[r.o] = r.tai = 0; xongViec(r); }
    else if (r.viec === 'veSac') r.viec = 'sac';
  }

  // Chọn ô kế tiếp cho r. bi: ô của robot đang đẩy r đi, -1 là tự đi. Trả về true nếu r rời ô.
  function chon(r, bi) {
    const d = xa(r), o = r.o;
    dang[r.i] = 1;
    const ds = [0, 1, 2, 3].map((h) => [canh(o, h), h])
      .filter(([u]) => u >= 0 && !laTuong(u) && !t.chan[u] && !(r.tai && laKe(u) && u !== r.ma) && (bi >= 0 || d[u] < d[o]))
      .sort((a, b) => (d[a[0]] === d[b[0]] ? (b[1] === r.huong) - (a[1] === r.huong) : d[a[0]] - d[b[0]]));
    for (const [u, h] of ds) {
      const q = chu[u];
      if (giu[u] >= 0 || u === bi || (q >= 0 && dang[q] === 1)) continue;
      // phải quay tại chỗ trước khi đi hướng khác; bị đẩy thì được lùi thẳng
      if (h !== r.huong && !(bi >= 0 && (h ^ 2) === r.huong)) { if (q >= 0 && dang[q] === 2 && !t.robot[q].di) continue; r.huongMoi = h; break; }
      giu[u] = r.i;
      if (q >= 0 && !dang[q]) chon(t.robot[q], o);
      // chỉ bám đuôi robot đi cùng chiều; robot kia rẽ ngang thì góc kệ sẽ quệt nhau nên phải đợi
      if (q < 0 || t.robot[q].ke === canh(u, h)) { r.ke = u; r.di = true; dang[r.i] = 2; return true; }
      if (giu[u] === r.i) giu[u] = -1;
    }
    giu[o] = r.i; dang[r.i] = 2;
    return false;
  }

  function nhip() {
    if (t.phat) t.phat--;
    for (const r of t.robot) {
      // đứng mãi một chỗ dù được chọn trước: có thể đang chặn lối ra duy nhất của robot kia, nên nhường lượt
      if (r.di || r.nghi || r.viec === 'sac') r.yen = 0; else if (++r.yen > 5 + ngau(8)) r.yen = r.doi = 0;
      r.tron = r.di; r.di = false; r.huong = r.huongMoi;
      if (r.o !== r.ke) { r.o = r.ke; r.pin -= .0022; }
      xet(r);
    }
    // ai gần trạm hơn thì đứng trước trong hàng chờ
    TRAM.forEach((s, i) => t.robot.filter((r) => r.tram === i && r.viec === 'toiTram')
      .sort((a, b) => quang(s[0], 1)[a.o] - quang(s[0], 1)[b.o] || a.i - b.i)
      .forEach((r, k) => { r.dich = s[Math.min(2, k + t.robot.some((q) => q.tram === i && q.viec === 'lay'))]; }));
    chu.fill(-1); giu.fill(-1); dang.fill(0); t.ket = 0;
    for (const r of t.robot) {
      chu[r.o] = r.i; r.doi++;
      if (r.nghi || r.viec === 'sac') { giu[r.o] = r.i; dang[r.i] = 2; }
      else if (r.o !== r.dich && xa(r)[r.o] === Infinity && [0, 1, 2, 3].every((h) => !(xa(r)[canh(r.o, h)] < Infinity))) t.ket++;
    }
    for (const r of [...t.robot].sort((a, b) => b.doi - a.doi || a.i - b.i)) if (!dang[r.i]) chon(r, -1);
  }

  const datCho = () => {
    for (const r of t.robot) {
      const s = r.tron ? t.p : t.p * t.p * (2 - t.p), a = r.o % W, b = (r.o / W) | 0; // đang đứng thì tăng tốc dần
      r.x = a + (r.ke % W - a) * s; r.y = b + (((r.ke / W) | 0) - b) * s;
      r.goc = (r.huong + ((r.huongMoi - r.huong + 5) % 4 - 1) * t.p) * Math.PI / 2;
    }
  };
  const lamLai = () => {
    nho = new Map(); goi = 0; dat = new Uint8Array(W * H); chu = new Int8Array(W * H); giu = new Int8Array(W * H); dang = new Uint8Array(TOI_DA);
    Object.assign(t, {
      chan: new Uint8Array(W * H), coKe: Uint8Array.from({ length: W * H }, (_, o) => +laKe(o)), xong: 0, ket: 0, p: 0, phat: 0, don: [],
      robot: SAC.map((o, i) => ({ i, o, ke: o, dich: o, ma: -1, tram: -1, giao: -1, tai: 0, viec: 'sac', nghi: 0, doi: 0, yen: 0, huong: 0, huongMoi: 0, pin: .95 - .07 * i, can: 0 })),
    });
    themDon(); datCho();
  };
  lamLai();

  return {
    t, lamLai,
    datSo(n) { t.so = n; },
    // Kệ người xem gọi được chen lên đầu hàng đơn, sau những kệ đã gọi trước đó.
    goiKe(o) {
      const i = t.don.indexOf(o);
      if (!t.coKe[o] || (dat[o] && i < goi)) return false;
      dat[o] = 1; if (i >= 0) t.don.splice(i, 1);
      t.don.splice(goi++, 0, o);
      return true;
    },
    dangGoi: () => t.don.slice(0, goi),
    daGui: (r) => (r.viec === 'nhan' ? (NHAN - r.nghi + t.p) / NHAN : 1), // lệnh đã bay được mấy phần đường
    lenh(r) {
      const ke = r.ma >= 0 && tenKe(r.ma), tram = `${noiTheo('trạm', 'station')} ${r.tram + 1}`, chua = noiTheo('Chưa có lệnh', 'No task yet');
      if (r.viec === 'cho' || (r.viec === 'sac' && r.i < t.so && r.pin >= r.can)) return [chua, noiTheo('Đang chờ hệ thống giao lệnh', 'Waiting for a task')];
      if (r.viec === 'sac' || r.viec === 'veSac') return [chua, r.viec === 'sac' ? noiTheo('Đang ở ô sạc', 'At its charging dock') : noiTheo('Đang về ô sạc', 'Going back to charge')];
      return [noiTheo(`Lấy kệ ${ke}, giao trạm ${r.giao + 1}`, `Shelf ${ke} to station ${r.giao + 1}`), {
        nhan: noiTheo('Đang nhận lệnh từ hệ thống', 'Receiving its task'), toiKe: noiTheo(`Đang tới kệ ${ke}`, `Going to shelf ${ke}`),
        nang: noiTheo(`Đã tới ${ke}, đang nâng kệ`, `At ${ke}, lifting the shelf`), toiTram: noiTheo(`Đang chở ${ke} tới ${tram}`, `Taking ${ke} to ${tram}`),
        lay: noiTheo(`Đang lấy hàng ở ${tram}`, `Goods being picked at ${tram}`), tra: noiTheo(`Đang trả kệ về ${ke}`, `Returning the shelf to ${ke}`),
        ha: noiTheo(`Hạ kệ xuống ${ke}, báo đã xong`, `Shelf down at ${ke}, task done`),
      }[r.viec]];
    },
    datVatCan(o) {
      if (!(o >= 0 && o < W * H) || laKe(o) || laTuong(o) || SAC.includes(o) || TRAM.flat().includes(o) || t.robot.some((r) => r.o === o || r.ke === o)) return 'tu-choi';
      t.chan[o] ^= 1; nho.clear();
      return t.chan[o] ? 'dat' : 'bo';
    },
    loTrinh(r) {
      const d = xa(r), ds = [];
      for (let o = r.ke; o !== r.dich && ds.length < 80;) {
        const m = [0, 1, 2, 3].map((h) => canh(o, h)).filter((c) => d[c] < d[o]).sort((a, b) => d[a] - d[b])[0];
        if (m === undefined) break;
        ds.push(o = m);
      }
      return ds;
    },
    buoc(dt) {
      t.p += Math.min(dt, 1) / NHIP;
      while (t.p >= 1) { t.p--; nhip(); }
      datCho();
    },
  };
}
