import '../l10n/app_language.dart';
import 'experiment.dart';
import 'experiment_i18n_data.dart';

/// 取某条实验在指定语言下的译文（简体中文为数据源，返回 null）。
ExperimentTranslation? translationOf(ExperimentInfo exp, AppLanguage lang) {
  if (lang == AppLanguage.zhHans) return null;
  return kExperimentTranslations[exp.id]?[lang];
}

/// 只有中文里出现的单位，需要按语言本地化。
const Map<AppLanguage, Map<String, String>> _unitTables = {
  AppLanguage.zhHant: {'个': '個', '层': '層', '条': '條'},
  AppLanguage.en: {
    '匝': 'turns',
    '格': 'div',
    '个': '',
    '倍': '×',
    '层': 'layers',
    '元': 'CNY',
    '条': '',
  },
  AppLanguage.ja: {
    '匝': '回',
    '格': '目盛',
    '个': '個',
    '倍': '倍',
    '层': '層',
    '元': '円',
    '条': '本',
  },
  AppLanguage.es: {
    '匝': 'vueltas',
    '格': 'div',
    '个': 'uds',
    '倍': '×',
    '层': 'capas',
    '元': 'CNY',
    '条': '',
  },
};

/// 把参数量纲 / 读数单位翻译为指定语言（符号单位原样返回）。
String localizedUnit(String unit, AppLanguage lang) {
  if (unit.isEmpty) return unit;
  return _unitTables[lang]?[unit] ?? unit;
}

/// 实验内容的本地化读取入口。
extension ExperimentI18n on ExperimentInfo {
  String localizedTitle(AppLanguage lang) =>
      translationOf(this, lang)?.title ?? title;

  String localizedDescription(AppLanguage lang) =>
      translationOf(this, lang)?.description ?? description;

  String localizedFormula(AppLanguage lang) =>
      translationOf(this, lang)?.formula ?? formula;

  List<String> localizedTags(AppLanguage lang) =>
      translationOf(this, lang)?.tags ?? tags;

  String localizedParamLabel(String key, AppLanguage lang) {
    final tr = translationOf(this, lang);
    if (tr != null) {
      final label = tr.params[key];
      if (label != null) return label;
    }
    for (final p in params) {
      if (p.key == key) return p.label;
    }
    return key;
  }

  String localizedReadoutLabel(String key, AppLanguage lang) {
    final tr = translationOf(this, lang);
    if (tr != null) {
      final label = tr.readouts[key];
      if (label != null) return label;
    }
    for (final r in readouts) {
      if (r.key == key) return r.label;
    }
    return key;
  }

  /// 参数滑块上显示的值 + 本地化单位。
  String localizedParamDisplay(
    ExperimentParam param,
    double value,
    AppLanguage lang,
  ) {
    final text = param.integer || param.step >= 1
        ? value.round().toString()
        : value.toStringAsFixed(param.step >= 0.1 ? 1 : 2);
    final unit = localizedUnit(param.unit, lang);
    return unit.isEmpty ? text : '$text $unit';
  }
}
