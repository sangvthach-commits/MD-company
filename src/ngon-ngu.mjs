// Chữ cố định của trang (nút bấm, tên mục, lời báo) theo từng ngôn ngữ, và nút chọn ngôn ngữ.
// Chữ giới thiệu nhóm, robot, lộ trình nằm ở noi-dung.json và noi-dung.en.json.
export const CHU = {
  vi: {
    ma: 'vi', vung: 'vi_VN', ten: 'Tiếng Việt', trang: 'index.html', xemThem: 'xem-them.html',
    menu: { robot: 'Robot', kho: 'Kho mini', 'lo-trinh': 'Lộ trình', nhom: 'Nhóm', 'lien-he': 'Liên hệ' },
    toiNoiDung: 'Tới nội dung chính', moMenu: 'Menu', dongMenu: 'Đóng', cacPhan: 'Các phần của trang', muc: 'Xem thêm', ngonNgu: 'Ngôn ngữ',
    anhDau: 'Robot MD BOT V1 nhìn chếch từ phía trước, đang nâng một thùng hàng',
    anhTrong: 'Robot MD BOT V1 đứng dưới gầm một chiếc kệ có thùng hàng',
    soLieu: ['robot đang chạy', 'đang chở kệ', 'kệ đã giao'],
    soRobot: 'Số robot', tamDung: 'Tạm dừng', duongDi: 'Đường đi', lamLai: 'Làm lại', heThong: 'Hệ thống', donCho: 'Đơn chờ giao',
    sanKho: 'Sơ đồ kho nhiều robot. Dùng phím mũi tên để chọn ô, Enter để gọi kệ hoặc đặt, bỏ vật cản.',
    lenhTungRobot: 'Lệnh của từng robot', chuaCoLenh: 'Chưa có lệnh', oSac: 'Đang ở ô sạc',
    batJs: 'Hãy bật JavaScript trong trình duyệt để chơi thử phần này.', email: 'Email của nhóm:',
    moiNhat: 'Mới nhất', taiLieu: 'Tài liệu', baiBao: 'Bài báo', sapCo: 'Nhóm sẽ đăng bài báo và tài liệu đầu tiên ở đây.',
    chuaCo: { 'tài liệu': 'Chưa có tài liệu nào', 'bài báo': 'Chưa có bài báo nào' },
    chuaCoKhac: { 'tài liệu': 'Chưa có tài liệu nào khác', 'bài báo': 'Chưa có bài báo nào khác' },
    thapPhan: ',',
  },
  en: {
    ma: 'en', vung: 'en_US', ten: 'English', trang: 'en.html', xemThem: 'more.html',
    menu: { robot: 'Robot', kho: 'Mini warehouse', 'lo-trinh': 'Timeline', nhom: 'Team', 'lien-he': 'Contact' },
    toiNoiDung: 'Skip to main content', moMenu: 'Menu', dongMenu: 'Close', cacPhan: 'Sections of this page', muc: 'More', ngonNgu: 'Language',
    anhDau: 'The MD BOT V1 robot seen from the front at an angle, lifting a box',
    anhTrong: 'The MD BOT V1 robot standing under a shelf that holds boxes',
    soLieu: ['robots running', 'carrying shelves', 'shelves delivered'],
    soRobot: 'Robots', tamDung: 'Pause', duongDi: 'Paths', lamLai: 'Restart', heThong: 'System', donCho: 'Orders waiting',
    sanKho: 'Map of a warehouse with several robots. Use the arrow keys to choose a cell, Enter to call a shelf or to add or remove an obstacle.',
    lenhTungRobot: 'Task of each robot', chuaCoLenh: 'No task yet', oSac: 'At its charging dock',
    batJs: 'Turn on JavaScript in your browser to try this part.', email: 'Team email:',
    moiNhat: 'Latest', taiLieu: 'Documents', baiBao: 'Articles', sapCo: 'The team will post its first articles and documents here.',
    chuaCo: { 'tài liệu': 'No documents yet', 'bài báo': 'No articles yet' },
    chuaCoKhac: { 'tài liệu': 'No other documents yet', 'bài báo': 'No other articles yet' },
    thapPhan: '.',
  },
};

const DIA_CAU = '<svg class="dia-cau" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4.1" ry="9.2"/><path d="M2.8 12h18.4M4.4 7h15.2M4.4 17h15.2"/></svg>';
const MUI_TEN = '<svg class="mui-ten" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5"/></svg>';

// phu: đang ở trang "Xem thêm", thì đổi ngôn ngữ vẫn ở lại trang đó.
export const nutNgonNgu = (c, phu) => `<details class="ngon-ngu"><summary>${DIA_CAU}<span>${c.ngonNgu}</span>${MUI_TEN}</summary>
<ul>${Object.values(CHU).map((x) => `<li><a href="${phu ? x.xemThem : x.ma === 'vi' ? './' : x.trang}" lang="${x.ma}" hreflang="${x.ma}"${x === c ? ' aria-current="true"' : ''}>${x.ten}</a></li>`).join('')}</ul></details>`;
