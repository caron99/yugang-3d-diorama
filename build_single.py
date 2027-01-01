# -*- coding: utf-8 -*-
"""把 src/parts/*.js 串接後用 esbuild 打包，內嵌進 template.html 產出單檔 index.html。

- 可編輯原始碼：src/parts/00_header.js ... 80_main.js（依檔名排序串接）
- 範本：template.html（UI 與樣式）
- 產出：index.html（Three.js 全部內嵌，離線可開、無 CDN 依賴）
執行：python build_single.py
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

WORK = Path(__file__).resolve().parent
TEMP_BUILD = Path(r"C:\Users\caron\AppData\Local\Temp\opencode\threebuild")
PARTS = WORK / "src" / "parts"
TEMPLATE = WORK / "template.html"
ESBUILD = TEMP_BUILD / "node_modules" / ".bin" / "esbuild.cmd"


def main():
    if not TEMPLATE.exists():
        sys.exit("找不到 template.html")
    if not ESBUILD.exists():
        sys.exit("找不到 esbuild，請先在 TEMP_BUILD 安裝 three 與 esbuild")
    files = sorted(PARTS.glob("*.js"))
    if not files:
        sys.exit("src/parts 沒有任何 .js")
    src = "\n".join(f"/* ===== {p.name} ===== */\n" + p.read_text(encoding="utf-8") for p in files)
    staged = TEMP_BUILD / "scene.js"
    staged.write_text(src, encoding="utf-8")
    out_js = TEMP_BUILD / "bundle.js"
    cmd = [str(ESBUILD), str(staged), "--bundle", "--format=iife",
           "--target=es2020", "--minify", f"--outfile={out_js}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode != 0:
        print(r.stderr)
        sys.exit("esbuild 打包失敗")

    bundle = out_js.read_text(encoding="utf-8")
    if "</script" in bundle.lower():
        sys.exit("bundle 含有 </script 字串，需先處理才能內嵌")

    html = TEMPLATE.read_text(encoding="utf-8")
    html = html.replace(
        "頁面程式未能啟動，請重新整理；若持續失敗請回報瀏覽器主控台錯誤。",
        "頁面程式未能啟動，請重新整理；若持續失敗請回報瀏覽器主控台錯誤。")
    # 先讓「載入中」畫面完成第一次繪製，再執行 3D 場景建置；建置完成後淡出載入畫面
    wrapped = (
        "<script>\n"
        "// 先顯示載入中畫面並讓瀏覽器完成第一次繪製，再執行 3D 場景建置（避免開啟時一片空白）\n"
        "window.__boot = function(){\n"
        "  try {\n"
        + bundle + "\n"
        "  } catch(err){\n"
        "    window.__appError = String(err && err.stack || err);\n"
        "    var sub = document.querySelector('#loading .ldSub');\n"
        "    if(sub) sub.textContent = '載入失敗：' + (err && err.message ? err.message : err);\n"
        "    var f = document.getElementById('loadfail');\n"
        "    if(f){ f.style.display = 'block'; f.textContent = '載入失敗：' + (err && err.message ? err.message : err); }\n"
        "    try { console.error(err); } catch(e){}\n"
        "  }\n"
        "  var ld = document.getElementById('loading');\n"
        "  if(ld && !window.__appError){\n"
        "    setTimeout(function(){ ld.classList.add('hide'); }, 120);\n"
        "    setTimeout(function(){ if(ld.parentNode) ld.parentNode.removeChild(ld); }, 900);\n"
        "  }\n"
        "};\n"
        "if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(window.__boot, 80); });\n"
        "else setTimeout(window.__boot, 80);\n"
        "</script>"
    )
    new_html, n = re.subn(r'<script type="module">.*?</script>',
                          lambda _: wrapped,
                          html, count=1, flags=re.S)
    if n != 1:
        sys.exit("找不到 module script 可置換")
    target = WORK / "index.html"
    target.write_text(new_html, encoding="utf-8")
    print(f"完成：{target}（{target.stat().st_size/1024:.0f} KB，bundle {len(bundle)/1024:.0f} KB）")


if __name__ == "__main__":
    main()
