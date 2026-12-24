// Hình robot nét vẽ, tọa độ lấy theo bản vẽ mặt trước của nhóm. Đáy khung (y = 716) là mặt sàn.
const khe = (x) => [544, 556, 568, 580, 592, 604].map((y) => `M${x + 10} ${y}h58`).join('');
const banh = (x) => `<g class="banh"><circle cx="${x}" cy="689" r="26"/><circle cx="${x}" cy="689" r="10"/><path d="M${x} 663v16M${x} 699v16"/></g>`;

const robot = `<g class="ve-robot">
<g class="ve-keo"><path d="M485 470 637 389 651 389 499 470zM637 470 485 389 499 389 651 470z"/></g>
<g class="ve-ban"><path d="M468 375h200v8H468z"/><rect x="418" y="351" width="300" height="24" rx="5"/></g>
<path d="M468 470h200v22H468zM255 482h16v12h-16zM865 482h16v12h-16z"/>
${banh(306)}${banh(830)}
<path d="M272 640h592l-18 28H290z"/>
<rect x="244" y="492" width="649" height="151" rx="24"/><path d="M246 514h645"/>
<rect x="262" y="527" width="78" height="92" rx="8"/><rect x="797" y="527" width="78" height="92" rx="8"/><path d="${khe(262)}${khe(797)}"/>
<rect x="505" y="527" width="126" height="70" rx="18"/><rect class="to" x="518" y="538" width="100" height="48" rx="11"/>
<rect x="483" y="606" width="170" height="25" rx="12.5"/><circle cx="625" cy="618.5" r="5.5"/>
</g>`;
const ke = `<g class="ve-ke">
<path d="M143 350h50v284h-50zM943 350h50v284h-50zM136 634h64v12h-64zM936 634h64v12h-64zM193 395l45-45M943 395l-45-45"/>
<rect x="130" y="310" width="876" height="40" rx="3"/><path d="M130 330h876"/>
<rect x="343" y="170" width="450" height="140" rx="6"/><path d="M360 172v138M380 172v138M756 172v138M776 172v138M343 293h450"/>
<circle cx="370" cy="225" r="6"/><circle cx="766" cy="225" r="6"/>
<rect x="333" y="150" width="470" height="22" rx="6"/><rect x="505" y="194" width="126" height="48" rx="20"/><rect x="516" y="202" width="104" height="32" rx="14"/>
</g>`;

export const hinhRobot = (lop, moTa = '') =>
  `<svg class="${lop}" viewBox="120 140 896 576" ${moTa ? `role="img" aria-label="${moTa}"` : 'aria-hidden="true"'}>${robot}${ke}</svg>`;

const HINH = {
  'dinh-vi': '<path d="M8 72 40 24h80l32 48zM29 40h102M20 54h120M66 24 56 72M94 24l10 48"/><path class="nhan" d="M80 56C66 40 62 33 62 26a18 18 0 0 1 36 0c0 7-4 14-18 30z"/><circle class="nhan" cx="80" cy="26" r="6"/>',
  quet: '<path d="M10 74V10h52v18h36V10h52v64"/><circle class="nhan" cx="80" cy="62" r="9"/><path class="nhan" d="M80 53V28M73 56 16 16M87 56l57-40M71 60 10 48M89 60l61-12"/>',
  duong: '<path d="M66 26h28v30H66z"/><circle class="nhan" cx="16" cy="42" r="8"/><path class="nhan" d="M24 42h14l28 28h28l28-28h10"/><circle class="nhan" cx="142" cy="42" r="10"/><circle class="nhan" cx="142" cy="42" r="3"/>',
  cho: '<path d="M24 32h112v8H24zM32 40v26M128 40v26M54 10h52v22H54z"/><path class="nhan" d="M50 54h60a6 6 0 0 1 6 6v10H44V60a6 6 0 0 1 6-6zM62 54l36-14M98 54 62 40"/><circle class="nhan" cx="58" cy="74" r="5"/><circle class="nhan" cx="102" cy="74" r="5"/>',
};
export const hinhChucNang = (ma) => `<svg class="hinh" viewBox="0 0 160 82" aria-hidden="true">${HINH[ma]}</svg>`;
