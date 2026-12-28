import 'dart:async';
import 'dart:io' show Platform, exit;

import 'package:flutter/foundation.dart';
import 'package:tray_manager/tray_manager.dart';
import 'package:window_manager/window_manager.dart';

import '../l10n/app_language.dart';
import '../l10n/app_strings.dart';
import '../state/settings_controller.dart';
import 'app_tray_base.dart';

AppTray createTray(SettingsController settings) => _DesktopTray(settings);

const int _kRadioGroupAppearance = 1;
const int _kRadioGroupLanguage = 2;

const String _kAppIconAsset = 'assets/icons/tray_icon.png';
const String _kShowIconAsset = 'assets/icons/tray_menu_show.png';
const String _kLanguageIconAsset = 'assets/icons/tray_menu_language.png';
const String _kLanguageZhIconAsset = 'assets/icons/tray_menu_language_zh.png';
const String _kLanguageZhHantIconAsset =
    'assets/icons/tray_menu_language_zh_hant.png';
const String _kLanguageEnIconAsset = 'assets/icons/tray_menu_language_en.png';
const String _kLanguageJaIconAsset = 'assets/icons/tray_menu_language_ja.png';
const String _kLanguageEsIconAsset = 'assets/icons/tray_menu_language_es.png';
const String _kAppearanceIconAsset = 'assets/icons/tray_menu_appearance.png';
const String _kThemeSystemIconAsset = 'assets/icons/tray_menu_theme_system.png';
const String _kThemeLightIconAsset = 'assets/icons/tray_menu_theme_light.png';
const String _kThemeDarkIconAsset = 'assets/icons/tray_menu_theme_dark.png';
const String _kExitIconAsset = 'assets/icons/tray_menu_exit.png';

String _languageIconAsset(AppLanguage language) => switch (language) {
  AppLanguage.zhHans => _kLanguageZhIconAsset,
  AppLanguage.zhHant => _kLanguageZhHantIconAsset,
  AppLanguage.en => _kLanguageEnIconAsset,
  AppLanguage.ja => _kLanguageJaIconAsset,
  AppLanguage.es => _kLanguageEsIconAsset,
};

String _themeIconAsset(AppThemeMode mode) => switch (mode) {
  AppThemeMode.system => _kThemeSystemIconAsset,
  AppThemeMode.light => _kThemeLightIconAsset,
  AppThemeMode.dark => _kThemeDarkIconAsset,
};

class _DesktopTray implements AppTray {
  _DesktopTray(this._settings);

  final SettingsController _settings;
  AppStrings get _strings => AppStrings(_settings.language);

  TrayIcon? _tray;
  Menu? _menu;
  Window? _window;
  ListenerId? _trayListener;
  ListenerId? _windowListener;
  final Map<String, Image?> _iconCache = {};
  bool _disposed = false;

  @override
  Future<void> init() async {
    if (!Platform.isWindows && !Platform.isMacOS && !Platform.isLinux) return;
    try {
      final tray = TrayIcon.create();
      if (tray == null) return;
      _tray = tray;
      final icon = ImageAsset.fromAsset('assets/icons/tray_icon.png');
      if (icon != null) tray.icon = icon;
      tray.setTooltip(_strings.trayVersion);
      _trayListener = tray.addListener(_onTrayEvent);
      tray.setContextMenuTrigger(ContextMenuTrigger.rightClicked);
      _rebuildMenu();
      tray.setVisible(true);

      final window = WindowManager.instance.getCurrent();
      if (window != null) {
        _window = window;
        _windowListener = window.addListener(_onWindowEvent);
      }
      _settings.addListener(_onSettingsChanged);
    } catch (error, stack) {
      debugPrint('system tray init failed: $error\n$stack');
    }
  }

  void _onSettingsChanged() {
    if (_disposed) return;
    _rebuildMenu();
  }

  void _rebuildMenu() {
    final tray = _tray;
    if (tray == null || _disposed) return;
    try {
      final menu = Menu.create();
      if (menu == null) return;
      tray.setTooltip(_strings.trayVersion);

      final versionItem = MenuItem.createWithLabelAndType(
        _strings.trayVersion,
        MenuItemType.normal,
      );
      if (versionItem != null) {
        versionItem.isEnabled = false;
        menu.addItem(versionItem);
        _attachIcon(versionItem, _kAppIconAsset);
      }
      menu.addSeparator();

      final showItem = _item(
        _strings.trayShow,
        MenuItemType.normal,
        _showWindow,
      );
      if (showItem != null) {
        menu.addItem(showItem);
        _attachIcon(showItem, _kShowIconAsset);
      }
      menu.addSeparator();

      final languageMenu = Menu.create();
      if (languageMenu != null) {
        for (final lang in AppLanguage.values) {
          final item = _radioItem(
            lang.nativeName,
            group: _kRadioGroupLanguage,
            checked: _settings.language == lang,
            onTap: () => unawaited(_settings.setLanguage(lang)),
          );
          if (item != null) {
            languageMenu.addItem(item);
            _attachIcon(item, _languageIconAsset(lang));
          }
        }
        _addSubmenu(
          menu,
          languageMenu,
          _strings.trayLanguage,
          _kLanguageIconAsset,
        );
      }

      final appearanceMenu = Menu.create();
      if (appearanceMenu != null) {
        for (final mode in AppThemeMode.values) {
          final label = switch (mode) {
            AppThemeMode.system => _strings.themeSystem,
            AppThemeMode.light => _strings.themeLight,
            AppThemeMode.dark => _strings.themeDark,
          };
          final item = _radioItem(
            label,
            group: _kRadioGroupAppearance,
            checked: _settings.themeMode == mode,
            onTap: () => unawaited(_settings.setThemeMode(mode)),
          );
          if (item != null) {
            appearanceMenu.addItem(item);
            _attachIcon(item, _themeIconAsset(mode));
          }
        }
        _addSubmenu(
          menu,
          appearanceMenu,
          _strings.trayAppearance,
          _kAppearanceIconAsset,
        );
      }

      menu.addSeparator();
      final exitItem = _item(_strings.trayExit, MenuItemType.normal, _quit);
      if (exitItem != null) {
        menu.addItem(exitItem);
        _attachIcon(exitItem, _kExitIconAsset);
      }
      _menu = menu;
      tray.setContextMenu(menu);
    } catch (error, stack) {
      debugPrint('system tray menu failed: $error\n$stack');
    }
  }

  void _addSubmenu(Menu parent, Menu submenu, String label, String iconAsset) {
    final item = MenuItem.createWithLabelAndType(label, MenuItemType.submenu);
    if (item == null) return;
    parent.addItem(item);
    _attachIcon(item, iconAsset);
    item.submenu = submenu;
  }

  void _attachIcon(MenuItem item, String asset) {
    final image = _loadIcon(asset);
    if (image != null) item.icon = image;
  }

  Image? _loadIcon(String asset) {
    if (_iconCache.containsKey(asset)) return _iconCache[asset];
    final image = ImageAsset.fromAsset(asset);
    _iconCache[asset] = image;
    return image;
  }

  void _disposeIcons() {
    for (final image in _iconCache.values) {
      image?.dispose();
    }
    _iconCache.clear();
  }

  MenuItem? _item(String label, MenuItemType type, VoidCallback onTap) {
    final item = MenuItem.createWithLabelAndType(label, type);
    if (item == null) return null;
    item.addListener((event) {
      if (event is MenuItemClickedEvent) onTap();
    });
    return item;
  }

  MenuItem? _radioItem(
    String label, {
    required int group,
    required bool checked,
    required VoidCallback onTap,
  }) {
    final item = _item(label, MenuItemType.radio, onTap);
    if (item == null) return null;
    item.radioGroup = group;
    item.state = checked ? MenuItemState.checked : MenuItemState.unchecked;
    return item;
  }

  void _onTrayEvent(TrayIconEvent event) {
    if (_disposed) return;
    switch (event) {
      case TrayIconClickedEvent():
      case TrayIconDoubleClickedEvent():
        _showWindow();
      case TrayIconRightClickedEvent():
        break;
    }
  }

  void _onWindowEvent(WindowEvent event) {
    if (event is WindowCloseRequestedEvent) {
      event.request.cancel();
      _window?.hide();
    }
  }

  void _showWindow() {
    final window = _window ?? WindowManager.instance.getCurrent();
    _window = window;
    if (window == null) return;
    if (window.isMinimized) window.restore();
    window.show();
    window.focus();
  }

  Future<void> _quit() async {
    _disposed = true;
    _settings.removeListener(_onSettingsChanged);
    final window = _window;
    final listener = _windowListener;
    if (window != null && listener != null) window.removeListener(listener);
    _windowListener = null;
    _tray?.dispose();
    _tray = null;
    _menu?.dispose();
    _menu = null;
    _disposeIcons();
    window?.close();
    exit(0);
  }

  @override
  Future<void> dispose() async {
    if (_disposed) return;
    _disposed = true;
    _settings.removeListener(_onSettingsChanged);
    final window = _window;
    final listener = _windowListener;
    if (window != null && listener != null) window.removeListener(listener);
    _windowListener = null;
    final tray = _tray;
    final trayListener = _trayListener;
    if (tray != null && trayListener != null) {
      tray.removeListener(trayListener);
    }
    _trayListener = null;
    if (tray != null) tray.dispose();
    _tray = null;
    _menu?.dispose();
    _menu = null;
    _disposeIcons();
  }
}
