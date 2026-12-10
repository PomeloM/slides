import glob
import os
import re
import shutil

os.makedirs("backup", exist_ok=True)

# 預設簡報放在根目錄；若放在子資料夾（如 cpp/），請改成 "../assets"
ASSETS_PATH = "assets"

for filepath in glob.glob("*.html"):
    # 跳過母版或首頁
    if filepath in ("index.html", "teaching-template.html", "admin-template.html"):
        continue

    shutil.copy2(filepath, os.path.join("backup", filepath))

    with open(filepath, "r", encoding="utf-8") as f:
        html = f.read()

    # 1. 將 <style>...</style> 替換為外部 CSS
    html = re.sub(
        r"<style>[\s\S]*?</style>",
        f'<link rel="stylesheet" href="{ASSETS_PATH}/slide-theme.css">',
        html,
        count=1,
    )

    # 2. 將最後一段共用 <script>...</script> 替換為外部 JS
    html = re.sub(
        r"<script>\s*const slides = document\.querySelectorAll[\s\S]*?</script>",
        f'<script src="{ASSETS_PATH}/slide-engine.js"></script>',
        html,
        count=1,
    )

    with open(filepath, "w", encoding="utf-8") as f:
        f.write(html)

    print(f"已轉換：{filepath}")