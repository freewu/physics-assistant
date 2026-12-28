import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:physics_assistant/app.dart';
import 'package:physics_assistant/data/experiments.dart';
import 'package:physics_assistant/l10n/app_language.dart';
import 'package:physics_assistant/services/settings_store.dart';
import 'package:physics_assistant/state/settings_controller.dart';

void main() {
  setUp(() {
    SettingsController.defaultStore = _MemoryStore();
  });

  tearDown(() {
    SettingsController.defaultStore = null;
  });

  testWidgets('应用启动展示实验库', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const PhysicsApp());
    await tester.pump();

    expect(find.text('物理助手'), findsWidgets);
    expect(find.text('实验'), findsWidgets);
    expect(find.textContaining('共 118 组'), findsOneWidget);
  });

  testWidgets('切换界面语言后导航文案随之变化', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    final settings = SettingsController(store: _MemoryStore());
    await tester.pumpWidget(PhysicsApp(settings: settings));
    await tester.pump();

    const expected = <AppLanguage, String>{
      AppLanguage.zhHant: '實驗',
      AppLanguage.en: 'Experiments',
      AppLanguage.ja: '実験',
      AppLanguage.es: 'Experimentos',
      AppLanguage.zhHans: '实验',
    };
    for (final entry in expected.entries) {
      await settings.setLanguage(entry.key);
      await tester.pump();
      expect(
        find.text(entry.value),
        findsWidgets,
        reason: 'language=${entry.key.code}',
      );
    }
  });

  test('界面语言设置会持久化并被重新加载', () async {
    final store = _MemoryStore();
    final first = SettingsController(store: store);
    await first.setLanguage(AppLanguage.ja);
    expect(store.values['language'], 'ja');

    final second = SettingsController(store: store);
    await second.load();
    expect(second.language, AppLanguage.ja);
  });

  test('118 组实验内容均具备多语言文案', () {
    final cjk = RegExp(r'[\u3400-\u9fff]');
    expect(kExperiments.length, 118);
    for (final e in kExperiments) {
      for (final lang in [
        AppLanguage.zhHant,
        AppLanguage.en,
        AppLanguage.ja,
        AppLanguage.es,
      ]) {
        final tr = translationOf(e, lang);
        expect(tr, isNotNull, reason: '${e.id}/${lang.code}');
        expect(e.localizedTitle(lang), isNotEmpty);
        expect(e.localizedDescription(lang), isNotEmpty);
        expect(e.localizedFormula(lang), isNotEmpty);
        expect(e.localizedTags(lang).length, e.tags.length);
        for (final p in e.params) {
          expect(e.localizedParamLabel(p.key, lang), isNotEmpty);
        }
        for (final r in e.readouts) {
          expect(e.localizedReadoutLabel(r.key, lang), isNotEmpty);
        }
        if (lang == AppLanguage.en || lang == AppLanguage.es) {
          expect(
            cjk.hasMatch(e.localizedTitle(lang)),
            isFalse,
            reason: '${e.id}/${lang.code} title',
          );
          expect(
            cjk.hasMatch(e.localizedDescription(lang)),
            isFalse,
            reason: '${e.id}/${lang.code} desc',
          );
          expect(
            cjk.hasMatch(e.localizedFormula(lang)),
            isFalse,
            reason: '${e.id}/${lang.code} formula',
          );
        }
      }
    }
  });

  test('实验搜索与单位使用当前语言', () {
    final en = searchExperiments('Ohm', language: AppLanguage.en);
    expect(en.any((e) => e.id == 'ohm_law'), isTrue);
    final es = searchExperiments('Coulomb', language: AppLanguage.es);
    expect(es.any((e) => e.id == 'coulomb_torsion'), isTrue);
    expect(localizedUnit('匝', AppLanguage.en), 'turns');
    expect(localizedUnit('匝', AppLanguage.ja), '回');
    expect(localizedUnit('V', AppLanguage.en), 'V');
  });

  test('系统语言标签映射到受支持语言', () {
    expect(AppLanguage.fromLocaleTag('zh-TW'), AppLanguage.zhHant);
    expect(AppLanguage.fromLocaleTag('zh_CN'), AppLanguage.zhHans);
    expect(AppLanguage.fromLocaleTag('ja_JP'), AppLanguage.ja);
    expect(AppLanguage.fromLocaleTag('es-ES'), AppLanguage.es);
    expect(AppLanguage.fromLocaleTag('en_US'), AppLanguage.en);
    expect(AppLanguage.fromLocaleTag('fr_FR'), isNull);
  });
}

/// 内存版设置存储，避免测试污染本机配置文件。
class _MemoryStore implements SettingsStore {
  final Map<String, String> values = {};

  @override
  Future<Map<String, String>> readAll() async => Map.of(values);

  @override
  Future<void> write(String key, String value) async {
    if (value.isEmpty) {
      values.remove(key);
    } else {
      values[key] = value;
    }
  }
}
