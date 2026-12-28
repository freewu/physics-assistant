# physics-assistant —— 118 组 3D 交互物理实验教学应用
#
#   常用：just check · just test · just analyze · just fmt · just run
#   列表：直接执行 just（不带参数）
#   说明：在 WSL 中会自动通过 cmd.exe 调用 Windows 侧的 flutter / dart

set shell := ["bash", "-uc"]
# Windows 上用 Git Bash 的 sh（勿用 bash：PATH 里的 bash.exe 通常是 WSL 的）
set windows-shell := ["sh", "-uc"]

# ---------------------------------------------------------------- 运行环境
wsl := if os() == "linux" {
  `grep -qi microsoft /proc/version 2>/dev/null && echo 1 || echo 0`
} else {
  "0"
}
flutter := if wsl == "1" {
  '_fl() { WSLENV="JAVA_HOME:ANDROID_HOME:ANDROID_SDK_ROOT:${WSLENV:-}" cmd.exe /c "cd /d $(wslpath -w "$PWD") && flutter $*"; }; _fl'
} else if os() == "windows" {
  "cmd.exe /c flutter"
} else {
  "flutter"
}
dart := if wsl == "1" {
  '_dt() { cmd.exe /c "cd /d $(wslpath -w "$PWD") && dart $*"; }; _dt'
} else if os() == "windows" {
  "cmd.exe /c dart"
} else {
  "dart"
}
python := if os() == "windows" { "python" } else { "python3" }

# ---------------------------------------------------------------- 默认
default:
    @just --list

# ---------------------------------------------------------------- 开发
# 拉取依赖（flutter pub get）
[group('开发')]
deps:
    @{{flutter}} pub get

# 运行应用，可附加参数：just run -d chrome
[group('开发')]
run *args:
    @{{flutter}} run {{args}}

# 启动当前桌面系统的调试：Windows 用 windows 设备，macOS 用 macos 设备
[group('开发')]
dev *args:
    @{{ if os() == "windows" { flutter + " run -d windows" } else if os() == "macos" { flutter + " run -d macos" } else if os() == "linux" { flutter + " run -d linux" } else { error("just dev 仅支持 Windows、macOS 或 Linux") } }} {{args}}

# 在 Chrome 中运行 Web 版调试
[group('开发')]
web *args:
    @{{flutter}} run -d chrome {{args}}

# 查看可用设备
[group('开发')]
devices:
    @{{flutter}} devices

# ---------------------------------------------------------------- 质量
# 静态分析（flutter analyze）
[group('质量')]
analyze:
    @{{flutter}} analyze

# 格式化源码（dart format）
[group('质量')]
fmt:
    @{{dart}} format lib test

# 检查格式（不改文件）
[group('质量')]
fmt-check:
    @{{dart}} format --output=none --set-exit-if-changed lib test

# 全部测试，可按名称过滤：just test 实验库
[group('质量')]
test filter="":
    @{{flutter}} test {{ if filter == "" { "" } else { "--name '" + filter + "'" } }}

# 提交前检查：格式 + 分析 + 测试
[group('质量')]
check: fmt-check analyze test
    @echo "✓ 检查全部通过"

# ---------------------------------------------------------------- 构建
# 构建 Web 产物到 build/web
[group('构建')]
build-web:
    @{{flutter}} build web --release

# 构建 Windows 桌面版
[group('构建')]
build-windows:
    @{{flutter}} build windows --release

# 构建 Linux 桌面版
[group('构建')]
build-linux:
    @{{flutter}} build linux --release

# 构建 macOS 桌面版
[group('构建')]
build-macos:
    @{{flutter}} build macos --release

# 构建 Android APK
[group('构建')]
build-apk:
    @{{flutter}} build apk --release

# 构建 Android App Bundle
[group('构建')]
build-aab:
    @{{flutter}} build appbundle --release

# 构建 iOS（无签名，需 macOS + Xcode）
[group('构建')]
build-ios:
    @{{flutter}} build ios --release --no-codesign

# 清理构建产物
[group('构建')]
clean:
    @{{flutter}} clean

# ---------------------------------------------------------------- 发布
# 更新版本号并同步 kAppVersion：just bump 1.1.0
[group('发布')]
bump version:
    @{{python}} tools/bump_version.py {{version}}

# 发版：检查、改版本、提交、打标签并推送（触发 GitHub Actions 五平台打包）
[group('发布')]
release version:
    @just check
    @just bump {{version}}
    @git add pubspec.yaml lib/app_info.dart
    @git commit -m "chore: bump version to v{{version}}"
    @git tag -a v{{version}} -m "v{{version}}"
    @git push origin HEAD --tags
    @echo "✓ 已推送 v{{version}}，请在 GitHub Release 中汇总版本内容并等待 Actions 构建"
