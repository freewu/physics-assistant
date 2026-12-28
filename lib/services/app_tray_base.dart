/// 桌面端系统托盘的生命周期接口。
abstract class AppTray {
  Future<void> init();
  Future<void> dispose();
}
