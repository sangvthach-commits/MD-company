# Chụp sẵn hai ảnh robot từ chính mô hình 3D, dùng khi 3D chưa tải xong hoặc máy không chạy được 3D.
# Chỉ cần chạy lại khi đổi hình robot: python cong-cu/chup-robot.py  (cần Python + Playwright + Pillow)
import io
import subprocess
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

DU_AN = Path(__file__).resolve().parent.parent
ma = subprocess.run('npx esbuild src/robot/robot3d.js --bundle --minify --format=iife --global-name=R',
                    shell=True, check=True, capture_output=True, cwd=DU_AN).stdout.decode()
linh_kien = ''.join(f'<i data-ma="{m}"><b></b><b></b></i>' for m in ['pi', 'stm', 'lidar', 'camera', 'driver', 'motor'])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for ten, lam in [('robot-dau', 'nang'), ('robot-trong', 'mo')]:
        g = b.new_page(viewport={'width': 1000, 'height': 800}, device_scale_factor=2)
        g.set_content(f'<body style="margin:0"><section><div id="k" style="position:relative;width:1000px;height:800px"></div>'
                      f'<button data-lam="{lam}" aria-pressed="true"></button></section>{linh_kien}'
                      '<style>canvas{position:absolute;inset:0;width:100%;height:100%}button,i,.the-ten{display:none!important}</style>')
        g.add_script_tag(content=ma)
        g.evaluate('R.gan(document.getElementById("k"))')
        g.wait_for_timeout(800)
        anh = Image.open(io.BytesIO(g.screenshot(omit_background=True))).resize((1000, 800), Image.LANCZOS)
        ra = DU_AN / 'src/hinh' / f'{ten}.webp'
        anh.save(ra, quality=82, alpha_quality=85, method=6)
        print(ra.name, ra.stat().st_size, 'B')
    b.close()
