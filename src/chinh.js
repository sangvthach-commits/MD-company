// Phần chạy ngay khi mở trang. Robot 3D, kho mini và robot nhỏ dẫn đường được tải sau.
const goc = document.documentElement;
const dau = document.querySelector('.dau'), nut = document.querySelector('.mo-menu');
const mo = (b) => { dau.classList.toggle('mo', b); nut.setAttribute('aria-expanded', b); nut.textContent = b ? 'Đóng' : 'Menu'; };
nut.hidden = false;
nut.onclick = () => mo(!dau.classList.contains('mo'));
dau.querySelector('nav').onclick = (e) => { if (e.target.closest('a')) mo(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && dau.classList.contains('mo')) { mo(false); nut.focus(); } });
// Đầu trang trong suốt khi còn nằm trên nền xanh, chuyển trắng khi đã cuộn qua.
new IntersectionObserver(([v]) => goc.classList.toggle('da-cuon', !v.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe(document.querySelector('.mo-dau'));

const khiGan = (id, tai) => {
  const khung = document.getElementById(id), vung = khung.closest('section');
  const xem = new IntersectionObserver((v) => {
    if (!v.some((x) => x.isIntersecting)) return;
    xem.disconnect();
    tai().then((m) => m.gan(khung)).catch((loi) => {
      vung.classList.remove('co-3d'); vung.classList.add('khong-3d');
      console.warn('Không mở được phần tương tác:', loi);
    });
  }, { rootMargin: '500px' });
  xem.observe(khung);
};
// Chờ chữ hiện xong rồi mới tải phần nặng, để màn hình đầu lên nhanh.
const ranh = window.requestIdleCallback || ((f) => setTimeout(f, 200));
const batDau = () => ranh(() => {
  khiGan('robot-khung', () => import('./robot/robot3d.js'));
  khiGan('robot-trong', () => import('./robot/robot3d.js'));
  khiGan('kho-khung', () => import('./kho/kho.js'));
  import('./duong/duong.js').then((m) => m.gan()).catch((loi) => console.warn('Không vẽ được đường đi:', loi));
});
if (document.readyState === 'complete') batDau(); else addEventListener('load', batDau, { once: true });
