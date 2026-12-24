// Luồng nền của robot 3D: mở vùng vẽ và vẽ ở đây, để trang luôn rảnh tay cho cuộn và bấm.
import { taoVe } from './ve-robot.js';

let ve;
onmessage = async ({ data }) => {
  if (!data.tranh) {
    // báo lại sau khi hình đã thật sự lên màn hình
    if (ve?.(data) && data.bao) requestAnimationFrame(() => requestAnimationFrame(() => postMessage('hien')));
    return;
  }
  try { ve = await taoVe(data.tranh, (tin) => postMessage(tin)); postMessage('xong'); }
  catch (loi) { postMessage({ loi: loi.message }); }
};
