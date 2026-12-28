import '../state/settings_controller.dart';
import 'app_language.dart';
import 'app_strings.dart';

export 'app_language.dart';
export 'app_strings.dart';

/// 当前界面文案（随设置中的语言动态变化）。
AppStrings get t => AppStrings(currentSettings?.language ?? AppLanguage.zhHans);
