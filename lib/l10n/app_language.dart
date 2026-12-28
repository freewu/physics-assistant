/// 界面语言。
enum AppLanguage {
  zhHans('zh_Hans', '简体中文', '简'),
  zhHant('zh_Hant', '繁體中文', '繁'),
  en('en', 'English', 'EN'),
  ja('ja', '日本語', '日'),
  es('es', 'Español', '西');

  const AppLanguage(this.code, this.nativeName, this.shortLabel);

  /// 持久化用代码。
  final String code;

  /// 语言自身名称（始终以其母语显示）。
  final String nativeName;

  /// 短标记（用于托盘 / 设置页紧凑展示）。
  final String shortLabel;

  static AppLanguage? fromCode(String? code) {
    if (code == null) return null;
    for (final lang in AppLanguage.values) {
      if (lang.code == code) return lang;
    }
    return null;
  }

  /// 从系统语言标签（如 `zh-TW`、`ja_JP`）推断界面语言。
  static AppLanguage? fromLocaleTag(String? tag) {
    if (tag == null || tag.isEmpty) return null;
    final normalized = tag.toLowerCase().replaceAll('-', '_');
    if (normalized.startsWith('zh')) {
      return (normalized.contains('hant') ||
              normalized.contains('tw') ||
              normalized.contains('hk') ||
              normalized.contains('mo'))
          ? AppLanguage.zhHant
          : AppLanguage.zhHans;
    }
    if (normalized.startsWith('ja')) return AppLanguage.ja;
    if (normalized.startsWith('es')) return AppLanguage.es;
    if (normalized.startsWith('en')) return AppLanguage.en;
    return null;
  }
}
