// Tìm đường cho robot nhỏ chạy trên trang: mỗi khối nội dung là một kệ hàng.
// Thuật toán A* trên lưới ô vuông, tính thêm "phí rẽ" để robot đi thẳng khi có thể.

const HUONG = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const PHI_RE = 8;
const phiRe = (a, b) => (a === b ? 0 : (a ^ b) === 2 ? 4 * PHI_RE : PHI_RE); // quay đầu tốn gấp bốn

export function taoLuoi({ rong, cao, o, banKinh, mep = 0, khoi }) {
  const cot = Math.max(1, Math.floor(rong / o)), hang = Math.max(1, Math.floor(cao / o));
  const kin = new Uint8Array(cot * hang);
  // Mỗi khối được nới ra đúng bán kính robot, nên tâm robot chỉ cần tránh ô kín.
  for (const k of khoi) {
    const x1 = Math.max(0, Math.ceil((k.x - banKinh) / o - 0.5)), x2 = Math.min(cot - 1, Math.floor((k.x + k.w + banKinh) / o - 0.5));
    const y1 = Math.max(0, Math.ceil((k.y - banKinh) / o - 0.5)), y2 = Math.min(hang - 1, Math.floor((k.y + k.h + banKinh) / o - 0.5));
    for (let y = y1; y <= y2; y++) if (x2 >= x1) kin.fill(1, y * cot + x1, y * cot + x2 + 1);
  }
  for (let x = 0; x < cot; x++) {
    const tam = (x + 0.5) * o;
    if (tam < mep || tam > rong - mep) for (let y = 0; y < hang; y++) kin[y * cot + x] = 1;
  }
  return { cot, hang, o, kin };
}

function oTrong(l, [px, py]) {
  const cx = Math.min(l.cot - 1, Math.max(0, Math.floor(px / l.o)));
  const cy = Math.min(l.hang - 1, Math.max(0, Math.floor(py / l.o)));
  for (let r = 0; r < Math.max(l.cot, l.hang); r++) {
    let tot = -1, gan = Infinity;
    for (let y = cy - r; y <= cy + r; y++) {
      if (y < 0 || y >= l.hang) continue;
      const buoc = Math.abs(y - cy) === r ? 1 : 2 * r;
      for (let x = cx - r; x <= cx + r; x += buoc) {
        if (x < 0 || x >= l.cot || l.kin[y * l.cot + x]) continue;
        const d = (x - cx) ** 2 + (y - cy) ** 2;
        if (d < gan) { gan = d; tot = y * l.cot + x; }
      }
    }
    if (tot >= 0) return tot;
  }
  return -1;
}

// Một chặng: trả về danh sách ô, và hướng đầu robot khi tới nơi.
function chang(l, dau, dich, huongDau) {
  const { cot, hang, kin } = l, n = cot * hang * 4;
  const phi = new Float32Array(n).fill(Infinity), truoc = new Int32Array(n).fill(-1);
  const dx = dich % cot, dy = (dich / cot) | 0;
  const uoc = (o) => Math.abs((o % cot) - dx) + Math.abs(((o / cot) | 0) - dy);
  const khoa = [], nut = [];
  const them = (k, v) => {
    let i = khoa.length;
    for (; i > 0;) { const c = (i - 1) >> 1; if (khoa[c] <= k) break; khoa[i] = khoa[c]; nut[i] = nut[c]; i = c; }
    khoa[i] = k; nut[i] = v;
  };
  const lay = () => {
    const v = nut[0], k = khoa.pop(), w = nut.pop(), m = khoa.length;
    if (m) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= m) break;
        if (c + 1 < m && khoa[c + 1] < khoa[c]) c++;
        if (khoa[c] >= k) break;
        khoa[i] = khoa[c]; nut[i] = nut[c]; i = c;
      }
      khoa[i] = k; nut[i] = w;
    }
    return v;
  };
  for (let h = 0; h < 4; h++) {
    phi[dau * 4 + h] = huongDau < 0 ? 0 : phiRe(h, huongDau);
    them(phi[dau * 4 + h] + uoc(dau), dau * 4 + h);
  }
  const xong = new Uint8Array(n);
  while (khoa.length) {
    const s = lay();
    if (xong[s]) continue;
    xong[s] = 1;
    const o = s >> 2, h = s & 3, x = o % cot, y = (o / cot) | 0;
    if (o === dich) {
      const ra = [];
      for (let t = s; t >= 0; t = truoc[t]) if (ra.at(-1) !== t >> 2) ra.push(t >> 2);
      return { o: ra.reverse(), huong: h };
    }
    for (let m = 0; m < 4; m++) {
      const nx = x + HUONG[m][0], ny = y + HUONG[m][1];
      if (nx < 0 || ny < 0 || nx >= cot || ny >= hang) continue;
      const no = ny * cot + nx, ns = no * 4 + m;
      if (kin[no] || xong[ns]) continue;
      const p = phi[s] + 1 + phiRe(m, h);
      if (p < phi[ns]) { phi[ns] = p; truoc[ns] = s; them(p + uoc(no), ns); }
    }
  }
  return null;
}

// ba điểm thẳng hàng và đi cùng một chiều; quay đầu thì phải giữ lại điểm giữa
const thang = (a, b, c) => (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0 && ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1]));
function gon(t) {
  const ra = [];
  for (const p of t) {
    const a = ra.at(-1);
    if (a && a[0] === p[0] && a[1] === p[1]) continue;
    if (ra.length > 1 && thang(ra.at(-2), a, p)) ra.pop();
    ra.push([...p]);
  }
  return ra;
}

// Kéo đoạn đầu cho thẳng hàng với điểm xuất phát thật (ô lưới chỉ là gần đúng).
function khop(t, p) {
  if (t.length < 3) return [p, ...t.slice(1)];
  const truc = t[0][0] === t[1][0] ? 0 : 1;
  t[1][truc] = p[truc];
  return [p, ...t.slice(1)];
}

const chayHet = (viec) => { let b; do b = viec.next(); while (!b.done); return b.value; };
export const timTuyen = (luoi, diem) => chayHet(tuyenDan(luoi, diem));

// Nghỉ sau mỗi chặng (yield) để nơi gọi có thể nhường chỗ cho trang.
function* tuyenDan(luoi, diem) {
  const o = diem.map((p) => oTrong(luoi, p));
  if (o.includes(-1)) return null;
  const tam = (i) => [((i % luoi.cot) + 0.5) * luoi.o, (((i / luoi.cot) | 0) + 0.5) * luoi.o];
  const ca = [];
  let huong = -1;
  for (let i = 1; i < o.length; i++) {
    const c = chang(luoi, o[i - 1], o[i], huong);
    if (!c) return null;
    huong = c.huong;
    for (const x of c.o) ca.push(tam(x));
    yield;
  }
  let t = gon(ca);
  t = khop(t, [...diem[0]]);
  t = khop(t.reverse(), [...diem.at(-1)]).reverse();
  if (t.length === 2 && t[0][0] !== t[1][0] && t[0][1] !== t[1][1]) {
    const y = (t[0][1] + t[1][1]) / 2;
    t.splice(1, 0, [t[0][0], y], [t[1][0], y]);
  }
  return gon(t);
}

// Chỗ quá hẹp thì giảm dần khoảng chừa quanh robot, để trang nào cũng có đường nếu còn khe.
export const timTuyenChac = (cau, qua) => chayHet(timTuyenDan(cau, qua));
export function* timTuyenDan({ banKinh, ...cau }, qua) {
  let luoi, t = null;
  for (const phan of [1, .75, .5, .3]) {
    luoi = taoLuoi({ ...cau, banKinh: banKinh * phan });
    yield;
    if ((t = yield* tuyenDan(luoi, qua))) break;
  }
  return { luoi, t };
}

export function doDai(diem) {
  const dai = [0];
  for (let i = 1; i < diem.length; i++) dai.push(dai[i - 1] + Math.hypot(diem[i][0] - diem[i - 1][0], diem[i][1] - diem[i - 1][1]));
  return { diem, dai, tong: dai.at(-1) };
}

export function viTri({ diem, dai, tong }, s) {
  s = Math.min(tong, Math.max(0, s));
  let i = 1;
  while (i < dai.length - 1 && dai[i] < s) i++;
  const a = diem[i - 1], b = diem[i], t = (s - dai[i - 1]) / (dai[i] - dai[i - 1] || 1);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, goc: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

// Quãng đường tới lần đầu robot xuống tới độ cao y trên trang.
export function theoY({ diem, dai, tong }, y) {
  if (y <= diem[0][1]) return 0;
  for (let i = 1; i < diem.length; i++) {
    const a = diem[i - 1][1], b = diem[i][1];
    if (b >= y && b > a) return dai[i - 1] + ((y - a) / (b - a)) * (dai[i] - dai[i - 1]);
  }
  return tong;
}

export function quetTia({ x, y }, khoi, soTia, tam) {
  const ra = [];
  for (let i = 0; i < soTia; i++) {
    const g = (i / soTia) * Math.PI * 2, dx = Math.cos(g), dy = Math.sin(g);
    let gan = tam;
    for (const k of khoi) {
      const tx1 = (k.x - x) / dx, tx2 = (k.x + k.w - x) / dx, ty1 = (k.y - y) / dy, ty2 = (k.y + k.h - y) / dy;
      const vao = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2)), het = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2));
      if (vao >= 0 && vao <= het && vao < gan) gan = vao;
    }
    if (gan < tam) ra.push([x + dx * gan, y + dy * gan]);
  }
  return ra;
}

const so = (v) => Math.round(v * 10) / 10;
export function duongSvg(t, bo) {
  let s = `M${so(t[0][0])} ${so(t[0][1])}`;
  for (let i = 1; i < t.length - 1; i++) {
    const [a, b, c] = [t[i - 1], t[i], t[i + 1]];
    const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r1 = Math.min(bo, i === 1 ? d1 : d1 / 2) / d1, r2 = Math.min(bo, i === t.length - 2 ? d2 : d2 / 2) / d2;
    s += `L${so(b[0] - (b[0] - a[0]) * r1)} ${so(b[1] - (b[1] - a[1]) * r1)}`;
    s += `Q${so(b[0])} ${so(b[1])} ${so(b[0] + (c[0] - b[0]) * r2)} ${so(b[1] + (c[1] - b[1]) * r2)}`;
  }
  const c = t.at(-1);
  return `${s}L${so(c[0])} ${so(c[1])}`;
}

// Mỗi chấm là một đoạn dài gần bằng không, đầu nét vuông nên hiện thành ô nhỏ.
export const chamSvg = (diem) => diem.map(([x, y]) => `M${+x.toFixed(1)} ${+y.toFixed(1)}h.01`).join('');
