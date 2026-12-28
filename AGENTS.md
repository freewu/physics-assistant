# 开发约定（AGENTS.md）

## 1. 开发完成必须提交并推送

- 每次完成一轮开发（功能、修复、文档、配置等）后，必须执行 `git commit` 并 `git push` 到远程 `origin`。
- 提交前确认：`just check`（格式检查 + `flutter analyze` + `flutter test`）全部通过。
- 项目统一用 `just` 管理：依赖 `just deps`、调试 `just web` / `just dev`、检查 `just check`、构建 `just build-web` / `just build-windows` 等，完整列表执行 `just`。
- 提交信息使用清晰的动词开头（如 `feat: ...`、`fix: ...`、`docs: ...`、`chore: ...`）。
- 不要推送 `build/`、`.dart_tool/`、`.idea/` 等生成物。
- Windows 桌面构建需要：开启系统「开发者模式」（插件符号链接）并安装 NuGet CLI 到 PATH（`flutter_inappwebview_windows` 依赖）；GitHub Actions 的 Windows 任务同样需先安装 NuGet。

## 2. 收到「修改版本号」指令时执行发版流程

当用户下达修改版本号的指令（如「把版本号升到 1.1.0」「发版」）时，按以下顺序执行：

1. **修改版本号**：执行 `just bump 1.1.0`（同步更新 `pubspec.yaml` 的 `version` 与 `lib/app_info.dart` 的 `kAppVersion`）；也可用一键发版 `just release 1.1.0` 依次完成检查、改版本、提交、打标签并推送。
2. **提交版本变更**：`git add` 版本号相关文件并 `git commit`（如 `chore: bump version to v1.1.0`）。
3. **打标签**：执行 `git tag` 创建带注释标签（`git tag -a v1.1.0 -m "v1.1.0"`），标签名与版本号一致，前缀 `v`。
4. **推送**：`git push` 提交与标签（`git push origin main --tags`）。
5. **汇总本版本内容**：整理自上一个标签以来的提交记录与开发内容，生成中文版本说明（新功能、修复、优化、实验增减等）。
6. **创建 GitHub Release**：将汇总内容作为 Release 说明发布到对应标签（如 `gh release create vX.Y.Z --title "vX.Y.Z" --notes "..."`）。
7. **触发 GitHub Actions 五平台构建**：发布/推送标签后由 GitHub Actions（`.github/workflows/` 中标签触发的发布工作流）自动打包并产出以下平台可独立运行的产物（安装包或可独立执行文件），并上传到 Release Assets：
   - Windows（可执行文件或安装包）
   - Linux（可执行文件或安装包）
   - macOS（可执行文件或安装包）
   - iOS（安装包 / IPA）
   - Android（APK / AAB）
8. 若 Actions 工作流尚未配置或需要更新，先补齐五平台构建工作流再触发发版。

## 3. 其他约定

- 新增实验时，需同步更新实验目录数据与对应 three.js 场景，并保证 `ExperimentInfo.scene` 与 `window.PHYSICS_SCENE` 注册键一一对应。
- 场景中读取的数据 `rd(...)` 键必须与场景 `frame()` 返回的键一致。
