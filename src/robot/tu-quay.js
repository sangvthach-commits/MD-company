// Robot ở trang chủ tự xoay chậm, cả khi mở toàn màn hình. Người xem chạm vào thì dừng ngay, để yên một lúc mới xoay tiếp.
export const TOC = .2; // độ nhanh: .2 là khoảng 31 giây một vòng, số nhỏ hơn thì chậm hơn
export const NGHI = 2500; // để yên bao lâu thì xoay lại, tính bằng phần nghìn giây

// ban(): người xem đang giữ tay hoặc đang mở vỏ. chay(): bắt đầu vẽ lại.
export function taoTuQuay(ban, chay) {
  let san = true, trongTam = false, hen;
  const dang = () => san && trongTam && !ban();
  const goi = () => { if (dang()) chay(); };
  return {
    dang,
    cham() { san = false; clearTimeout(hen); hen = setTimeout(() => { san = true; goi(); }, NGHI); },
    thay(co) { trongTam = co; goi(); },
    buoc: (dt) => (dang() ? TOC * dt : 0),
  };
}
