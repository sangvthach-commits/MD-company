// Lời báo trong lúc trang chạy: chọn câu theo ngôn ngữ của trang đang mở. Chạy thử bằng Node thì luôn là tiếng Việt.
const en = globalThis.document?.documentElement.lang === 'en';
export const noiTheo = (viet, anh) => (en ? anh : viet);
