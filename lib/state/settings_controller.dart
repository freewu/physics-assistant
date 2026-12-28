import 'dart:async';

import 'package:flutter/foundation.dart';

import '../l10n/app_language.dart';
import '../services/settings_store.dart';
import '../theme/app_theme.dart';

/// 当前生效的设置控制器。
SettingsController? currentSettings;

/// 主题模式：跟随系统、浅色、深色。
enum AppThemeMode {
  system('system'),
  light('light'),
  dark('dark');

  const AppThemeMode(this.code);

  final String code;

  static AppThemeMode? fromCode(String? code) {
    if (code == null) return null;
    for (final mode in AppThemeMode.values) {
      if (mode.code == code) return mode;
    }
    return null;
  }
}

/// 应用设置：界面语言、主题模式、收藏、最近实验与实验参数草稿。
class SettingsController extends ChangeNotifier {
  SettingsController({
    SettingsStore? store,
    this.themeMode = AppThemeMode.system,
    this.language = AppLanguage.zhHans,
  }) : _store = store ?? defaultStore ?? const SettingsStore();

  @visibleForTesting
  static SettingsStore? defaultStore;

  static const String _themeKey = 'theme_mode';
  static const String _languageKey = 'language';
  static const String _favoritesKey = 'favorite_experiments';
  static const String _recentKey = 'recent_experiments';
  static const String _paramsPrefix = 'params.';
  static const int maxRecent = 8;

  final SettingsStore _store;

  AppThemeMode themeMode;

  /// 界面语言（简 / 繁 / 英 / 日 / 西）。
  AppLanguage language;

  /// 收藏的实验 id。
  final List<String> favorites = <String>[];

  /// 最近打开的实验 id（最新在前）。
  final List<String> recent = <String>[];

  /// 每个实验上次调节的参数（实验 id → 参数 key → 值）。
  final Map<String, Map<String, double>> paramDrafts =
      <String, Map<String, double>>{};

  final Map<String, Timer> _paramTimers = <String, Timer>{};

  AppPalette paletteFor(Brightness platformBrightness) => switch (themeMode) {
    AppThemeMode.light => kLightPalette,
    AppThemeMode.dark => kDarkPalette,
    AppThemeMode.system =>
      platformBrightness == Brightness.dark ? kDarkPalette : kLightPalette,
  };

  Future<void> load() async {
    final values = await _store.readAll();
    var changed = false;

    final storedMode = AppThemeMode.fromCode(values[_themeKey]);
    if (storedMode != null && storedMode != themeMode) {
      themeMode = storedMode;
      changed = true;
    }

    final storedLanguage = AppLanguage.fromCode(values[_languageKey]);
    if (storedLanguage != null && storedLanguage != language) {
      language = storedLanguage;
      changed = true;
    }

    final storedFavorites = values[_favoritesKey];
    if (storedFavorites != null && storedFavorites.isNotEmpty) {
      final ids = <String>[
        for (final id in storedFavorites.split(','))
          if (id.trim().isNotEmpty) id.trim(),
      ];
      if (!listEquals(ids, favorites)) {
        favorites
          ..clear()
          ..addAll(ids);
        changed = true;
      }
    }

    final storedRecent = values[_recentKey];
    if (storedRecent != null && storedRecent.isNotEmpty) {
      final ids = <String>[
        for (final id in storedRecent.split(','))
          if (id.trim().isNotEmpty) id.trim(),
      ];
      if (!listEquals(ids, recent)) {
        recent
          ..clear()
          ..addAll(ids.take(maxRecent));
        changed = true;
      }
    }

    for (final entry in values.entries) {
      if (!entry.key.startsWith(_paramsPrefix)) continue;
      final id = entry.key.substring(_paramsPrefix.length);
      final parsed = <String, double>{};
      for (final pair in entry.value.split(';')) {
        final parts = pair.split('=');
        if (parts.length != 2) continue;
        final value = double.tryParse(parts[1]);
        if (value != null) parsed[parts[0]] = value;
      }
      if (parsed.isNotEmpty) paramDrafts[id] = parsed;
    }
    if (changed) notifyListeners();
  }

  Future<void> setThemeMode(AppThemeMode mode) async {
    if (mode == themeMode) return;
    themeMode = mode;
    notifyListeners();
    await _store.write(_themeKey, mode.code);
  }

  Future<void> setLanguage(AppLanguage value) async {
    if (value == language) return;
    language = value;
    notifyListeners();
    await _store.write(_languageKey, value.code);
  }

  bool isFavorite(String id) => favorites.contains(id);

  Future<void> toggleFavorite(String id) async {
    if (favorites.contains(id)) {
      favorites.remove(id);
    } else {
      favorites.add(id);
    }
    notifyListeners();
    await _store.write(_favoritesKey, favorites.join(','));
  }

  Future<void> markOpened(String id) async {
    recent.remove(id);
    recent.insert(0, id);
    if (recent.length > maxRecent) recent.removeRange(maxRecent, recent.length);
    notifyListeners();
    await _store.write(_recentKey, recent.join(','));
  }

  void updateParam(String experimentId, String key, double value) {
    final draft = paramDrafts.putIfAbsent(
      experimentId,
      () => <String, double>{},
    );
    draft[key] = value;
    _paramTimers[experimentId]?.cancel();
    _paramTimers[experimentId] = Timer(const Duration(milliseconds: 400), () {
      final values = paramDrafts[experimentId];
      if (values == null) return;
      _store.write(
        '$_paramsPrefix$experimentId',
        values.entries.map((e) => '${e.key}=${e.value}').join(';'),
      );
    });
  }

  void resetParams(String experimentId) {
    paramDrafts.remove(experimentId);
    _paramTimers[experimentId]?.cancel();
    _store.write('$_paramsPrefix$experimentId', '');
  }

  Future<void> clearHistory() async {
    favorites.clear();
    recent.clear();
    paramDrafts.clear();
    for (final timer in _paramTimers.values) {
      timer.cancel();
    }
    _paramTimers.clear();
    notifyListeners();
    await _store.write(_favoritesKey, '');
    await _store.write(_recentKey, '');
  }

  @override
  void dispose() {
    for (final timer in _paramTimers.values) {
      timer.cancel();
    }
    _paramTimers.clear();
    super.dispose();
  }
}
