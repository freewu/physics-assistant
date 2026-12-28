# 物理教学助手（physics_assistant）

Flutter + three.js 构建的物理 3D 交互实验应用，内置 **118 组** 实验，覆盖 7 大板块：

| 分类 | 数量 |
| --- | --- |
| 力学 | 38 |
| 电磁学 | 23 |
| 电路 | 16 |
| 光学 | 14 |
| 热学 | 13 |
| 声与波 | 8 |
| 微观世界 | 6 |

## 功能

- **实验库**：分类筛选、关键字搜索、最近打开、实验卡片收藏。
- **实验详情**：left 3D 场景（three.js 实时渲染，支持旋转/缩放/平移），右侧参数滑块实时驱动模型与读数，展示核心公式、实验步骤与知识点；参数草稿自动保存。
- **计算工具**：自由落体、欧姆定律、凸透镜成像、机械能四个即时计算器。
- **收藏**：本地保存常用实验。
- **设置**：深色 / 浅色 / 跟随系统主题，界面语言（简体中文 / 繁體中文 / English / 日本語 / Español），本地数据管理。
- **系统托盘**（桌面端）：显示主窗口、切换界面语言（简 / 繁 / 英 / 日 / 西）、切换外观主题、退出。

## 运行与构建（使用 just 管理）

项目使用 [just](https://github.com/casey/just) 统一管理常用命令：

```bash
just                      # 查看全部命令
just deps                 # flutter pub get
just web                  # Web 调试（Chrome）
just dev                  # 当前桌面平台调试
just check                # 格式检查 + analyze + test
just build-web            # 发布 Web 到 build/web
just build-windows        # Windows 桌面版
just build-apk            # Android APK
just bump 1.1.0           # 更新版本号（同步 kAppVersion）
just release 1.1.0        # 检查、改版本、提交、打标签并推送
```

直接使用 Flutter 命令同样可行：`flutter pub get`、`flutter run -d chrome`、`flutter build web --release`。

### 发版与五平台构建

推送 `v*` 标签后，`.github/workflows/release.yml` 会自动执行五项校验（标签与版本号一致性、格式、analyze、test）并并行构建五平台产物，上传到对应标签的 GitHub Release Assets：

| 平台 | 产物 |
| --- | --- |
| Windows | `physics-assistant-windows-x64.zip` |
| Linux | `physics-assistant-linux-x64.tar.gz` |
| macOS | `physics-assistant-macos-universal.zip` |
| iOS | `physics-assistant-ios-unsigned.ipa`（无签名） |
| Android | `physics-assistant-android.apk`、`physics-assistant-android.aab` |

本地一键发版：`just release 1.1.0`（检查 → 改版本 → 提交 → 打标签 → 推送），随后在 GitHub Release 补充版本说明即可。

### Windows 桌面构建前置条件

- 开启 Windows **开发者模式**（设置 → 系统 → 开发者选项），以允许 Flutter 创建插件符号链接。
- 安装 **NuGet CLI** 并将 `nuget.exe` 加入 PATH（`flutter_inappwebview_windows` 构建时需要下载 WebView2 / WIL / nlohmann.json）。当前机器已安装至 `C:\Users\24358\tools\nuget` 并写入用户 PATH，新开终端后生效。

应用图标由根目录 `logo.jpg` 生成，更新图标后执行 `python tools/generate_icons.py` 即可同步到 Windows / Android / iOS / macOS / Web 与托盘图标。

实验内容（标题、简介、公式、参数 / 读数标签、标签等 118 组数据）的多语言文案以 `tools/data/experiment_i18n.json` 为源，修改后执行 `python tools/generate_experiment_i18n.py` 重新生成 `lib/data/experiment_i18n_data.dart`。

Web 端支持启动参数：`?page=experiments|tools|favorites|settings`、`?experiment=lever`、`?theme=light|dark|system`、`?lang=zh_Hans|zh_Hant|en|ja|es`。

## 目录结构

```
assets/scene/              three.js r149、公共绘制引擎、场景脚本与播放器页面
lib/app.dart               应用根（主题同步、托盘）
lib/main.dart              入口与 URL 参数
lib/data/                  118 组实验目录（7 个分类文件）与多语言译文
lib/l10n/                  多语言界面文案（简 / 繁 / 英 / 日 / 西）
lib/ui/                    主框架、实验库、详情、收藏、工具、设置
lib/ui/scene/              场景宿主（Web iframe / 桌面·移动 WebView / 降级占位）
lib/state/                 设置与外观状态
lib/services/              本地存储、系统托盘、外部链接
```

## 通信协议

Flutter 与 `assets/scene/player.html` 通过 `postMessage`（`{source: 'physics-scene'}`）通信：

- Flutter → iframe：`init {scene, params, playing}`、`params`（增量合并）、`action {play|pause|reset|toggle}`。
- iframe → Flutter：`ready`、`telemetry {values, time}`。
