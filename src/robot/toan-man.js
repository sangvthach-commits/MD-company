// Phóng robot ra kín màn hình. <dialog> lo khoá nền và phím Esc, View Transitions lo chuyển cảnh;
// trình duyệt không có View Transitions, hoặc người xem chọn giảm chuyển động, thì đổi cảnh ngay.
export function taoToanMan(khung, { veXong, khiMo, khiDong }) {
  const goc = document.documentElement, hop = document.createElement('dialog');
  const nut = document.createElement('button');
  let cho, canh, dangMo = false;
  hop.className = 'hop xanh';
  hop.setAttribute('aria-label', 'Robot MD BOT V1');
  nut.className = 'dong'; nut.type = 'button';
  nut.setAttribute('aria-label', 'Đóng');
  hop.append(nut);
  khung.closest('section').append(hop);

  function chuyen(viec, huong) {
    const r = (cho?.isConnected ? cho : khung).getBoundingClientRect();
    goc.style.setProperty('--x', `${r.left + r.width / 2}px`);
    goc.style.setProperty('--y', `${r.top + r.height / 2}px`);
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { viec(); veXong(); return; }
    goc.dataset.canh = huong;
    khung.style.viewTransitionName = 'robot';
    const nay = canh = document.startViewTransition(() => { viec(); return veXong(); });
    nay.ready.catch(() => {}); // bị cảnh sau chen ngang thì thôi
    nay.finished.finally(() => {
      if (canh !== nay) return;
      delete goc.dataset.canh;
      khung.style.viewTransitionName = '';
    });
  }
  // Để lại một khung trống đúng cỡ, nhờ vậy trang phía sau không xô lệch.
  function mo() {
    if (dangMo) return;
    dangMo = true;
    chuyen(() => {
      cho = khung.cloneNode();
      cho.removeAttribute('id');
      cho.removeAttribute('style'); // tên chuyển cảnh chỉ thuộc về robot thật
      khung.replaceWith(cho);
      hop.prepend(khung);
      hop.showModal();
      khiMo();
    }, 'mo');
  }
  function traVe() {
    dangMo = false;
    if (!hop.contains(khung)) return;
    cho.replaceWith(khung);
    hop.close();
    khiDong();
  }
  function dong() {
    if (!dangMo) return;
    dangMo = false;
    chuyen(traVe, 'dong');
  }
  nut.onclick = dong;
  hop.oncancel = (e) => { e.preventDefault(); dong(); };
  hop.onclose = () => { if (hop.contains(khung)) { traVe(); veXong(); } }; // trình duyệt tự đóng
  return { mo, dangMo: () => dangMo };
}
