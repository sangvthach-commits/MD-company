// Nút mở menu trên điện thoại, dùng chung cho mọi trang.
const dau = document.querySelector('.dau'), nut = document.querySelector('.mo-menu');
const mo = (b) => { dau.classList.toggle('mo', b); nut.setAttribute('aria-expanded', b); nut.textContent = b ? 'Đóng' : 'Menu'; };
nut.hidden = false;
nut.onclick = () => mo(!dau.classList.contains('mo'));
dau.querySelector('nav').onclick = (e) => { if (e.target.closest('a')) mo(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && dau.classList.contains('mo')) { mo(false); nut.focus(); } });
