import 'dart:async';

import 'package:material_ui/material_ui.dart';

import 'l10n/app_i18n.dart';
import 'services/app_tray.dart';
import 'services/app_tray_base.dart';
import 'state/app_appearance.dart';
import 'state/settings_controller.dart';
import 'theme/app_theme.dart';
import 'ui/home_page.dart';

/// 应用根组件：维护全局配色、主题模式与设置控制器。
class PhysicsApp extends StatefulWidget {
  const PhysicsApp({
    super.key,
    this.initialTab = 0,
    this.initialExperiment,
    this.settings,
  });

  final int initialTab;
  final String? initialExperiment;
  final SettingsController? settings;

  @override
  State<PhysicsApp> createState() => _PhysicsAppState();
}

class _PhysicsAppState extends State<PhysicsApp> with WidgetsBindingObserver {
  late final SettingsController _settings =
      widget.settings ?? SettingsController();
  late final bool _ownsSettings = widget.settings == null;

  Brightness? _appliedBrightness;
  AppLanguage? _appliedLanguage;
  AppTray? _tray;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    currentSettings = _settings;
    _settings.addListener(_refresh);
    _settings.load();
    _syncGlobals();
    final tray = createAppTray(_settings);
    _tray = tray;
    if (tray != null) unawaited(tray.init());
  }

  @override
  void dispose() {
    _settings.removeListener(_refresh);
    WidgetsBinding.instance.removeObserver(this);
    if (currentSettings == _settings) currentSettings = null;
    unawaited(_tray?.dispose());
    _tray = null;
    if (_ownsSettings) _settings.dispose();
    super.dispose();
  }

  @override
  void didChangePlatformBrightness() {
    if (_settings.themeMode == AppThemeMode.system) _refresh();
  }

  void _refresh() {
    var changed = false;
    final palette = _settings.paletteFor(
      WidgetsBinding.instance.platformDispatcher.platformBrightness,
    );
    if (palette.brightness != _appliedBrightness) {
      _appliedBrightness = palette.brightness;
      AppColors.apply(palette);
      changed = true;
    }
    if (_settings.language != _appliedLanguage) {
      _appliedLanguage = _settings.language;
      changed = true;
    }
    if (changed) appAppearanceRevision.value++;
    if (mounted) setState(() {});
  }

  void _syncGlobals() {
    final palette = _settings.paletteFor(
      WidgetsBinding.instance.platformDispatcher.platformBrightness,
    );
    _appliedBrightness = palette.brightness;
    _appliedLanguage = _settings.language;
    AppColors.apply(palette);
  }

  @override
  Widget build(BuildContext context) {
    final palette = _settings.paletteFor(
      WidgetsBinding.instance.platformDispatcher.platformBrightness,
    );
    AppColors.apply(palette);
    return MaterialApp(
      title: t.appTitle,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.of(palette),
      home: HomePage(
        settings: _settings,
        initialTab: widget.initialTab,
        initialExperiment: widget.initialExperiment,
      ),
    );
  }
}
