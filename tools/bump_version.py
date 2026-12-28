"""同步版本号：pubspec.yaml 的 version 与 lib/app_info.dart 的 kAppVersion。"""
import io
import re
import sys


def main() -> int:
    if len(sys.argv) < 2:
        print("用法: python tools/bump_version.py <version> 例如 1.1.0")
        return 1
    version = sys.argv[1].lstrip("v")
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        print(f"版本号格式应为 X.Y.Z，收到: {version}")
        return 1

    pubspec_path = "pubspec.yaml"
    pubspec = io.open(pubspec_path, encoding="utf-8").read()
    match = re.search(r"^version:\s*(\S+)\s*$", pubspec, re.M)
    build = 1
    if match:
        old = match.group(1)
        old_build = old.split("+", 1)[1] if "+" in old else "0"
        build = int(old_build) + 1
        pubspec = pubspec[: match.start()] + f"version: {version}+{build}" + pubspec[match.end():]
    else:
        pubspec += f"\nversion: {version}+{build}\n"
    io.open(pubspec_path, "w", encoding="utf-8", newline="\n").write(pubspec)

    info_path = "lib/app_info.dart"
    info = io.open(info_path, encoding="utf-8").read()
    info = re.sub(
        r"const String kAppVersion = '[^']*';",
        f"const String kAppVersion = '{version}';",
        info,
    )
    io.open(info_path, "w", encoding="utf-8", newline="\n").write(info)
    print(f"版本号已更新为 {version}+{build}，kAppVersion = {version}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
