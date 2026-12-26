// Nút mở menu trên điện thoại và nút chọn ngôn ngữ, dùng chung cho mọi trang.
import { noiTheo } from './noi-theo.js';

const dau = document.querySelector('.dau'), nut = document.querySelector('.mo-menu'), ngu = document.querySelector('.ngon-ngu');
const mo = (b) => { dau.classList.toggle('mo', b); nut.setAttribute('aria-expanded', b); nut.textContent = b ? noiTheo('Đóng', 'Close') : 'Menu'; };
nut.hidden = false;
nut.onclick = () => mo(!dau.classList.contains('mo'));
dau.querySelector('nav').onclick = (e) => { if (e.target.closest('a')) mo(false); };
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (dau.classList.contains('mo')) { mo(false); nut.focus(); }
  if (ngu?.open) { ngu.open = false; ngu.querySelector('summary').focus(); }
});

if (ngu) {
  ngu.ontoggle = () => { if (ngu.open) mo(false); };
  addEventListener('pointerdown', (e) => { if (!ngu.contains(e.target)) ngu.open = false; });
  // đổi ngôn ngữ thì vẫn ở lại phần đang xem
  ngu.onclick = (e) => { const a = e.target.closest('a'); if (a) a.hash = location.hash; };
}
