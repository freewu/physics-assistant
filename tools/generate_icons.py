#!/usr/bin/env python3
"""由 logo.jpg 生成各平台应用图标。

用法：python tools/generate_icons.py [源图片，默认 logo.jpg]
依赖：Pillow（pip install pillow）
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "logo.jpg"


def load_source() -> Image.Image:
    im = Image.open(SRC).convert("RGB")
    # 裁成正方形（居中），避免非正方形源图被拉伸。
    side = min(im.size)
    left = (im.width - side) // 2
    top = (im.height - side) // 2
    return im.crop((left, top, left + side, top + side))


def save_png(base: Image.Image, size: int, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    base.resize((size, size), Image.LANCZOS).save(dest, format="PNG", optimize=True)


def main() -> None:
    base = load_source()

    # Windows .ico（多尺寸）
    ico_sizes = [16, 24, 32, 48, 64, 128, 256]
    frames = [base.resize((s, s), Image.LANCZOS) for s in ico_sizes]
    ico_path = ROOT / "windows/runner/resources/app_icon.ico"
    ico_path.parent.mkdir(parents=True, exist_ok=True)
    frames[-1].save(
        ico_path,
        format="ICO",
        sizes=[(s, s) for s in ico_sizes],
        append_images=frames[:-1],
    )

    # Android mipmaps
    android_sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    res = ROOT / "android/app/src/main/res"
    for folder, size in android_sizes.items():
        save_png(base, size, res / folder / "ic_launcher.png")

    # iOS AppIcon.appiconset（按 Contents.json 中的尺寸生成）
    ios_dir = ROOT / "ios/Runner/Assets.xcassets/AppIcon.appiconset"
    ios_spec = json.loads((ios_dir / "Contents.json").read_text(encoding="utf-8"))
    for item in ios_spec.get("images", []):
        filename = item.get("filename")
        if not filename:
            continue
        point = float(item["size"].split("x")[0])
        scale = float(item["scale"].rstrip("x"))
        save_png(base, round(point * scale), ios_dir / filename)

    # macOS AppIcon.appiconset
    macos_dir = ROOT / "macos/Runner/Assets.xcassets/AppIcon.appiconset"
    macos_sizes = {"app_icon_16.png": 16, "app_icon_32.png": 32, "app_icon_64.png": 64,
                   "app_icon_128.png": 128, "app_icon_256.png": 256,
                   "app_icon_512.png": 512, "app_icon_1024.png": 1024}
    for name, size in macos_sizes.items():
        save_png(base, size, macos_dir / name)

    # Web 图标与 favicon
    web = ROOT / "web"
    save_png(base, 192, web / "icons/Icon-192.png")
    save_png(base, 512, web / "icons/Icon-512.png")
    save_png(base, 192, web / "icons/Icon-maskable-192.png")
    save_png(base, 512, web / "icons/Icon-maskable-512.png")
    save_png(base, 32, web / "favicon.png")

    # 托盘图标
    save_png(base, 64, ROOT / "assets/icons/tray_icon.png")

    print(f"已从 {SRC.name} 生成全部平台图标")


if __name__ == "__main__":
    main()
