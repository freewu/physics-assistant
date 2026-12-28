import 'package:web/web.dart' as web;

/// Web 端的设置存储：直接写进 `localStorage`。
class SettingsStore {
  const SettingsStore();

  static const String _prefix = 'physics-assistant.';

  Future<Map<String, String>> readAll() async {
    try {
      final storage = web.window.localStorage;
      final values = <String, String>{};
      for (var i = 0; i < storage.length; i++) {
        final key = storage.key(i);
        if (key == null || !key.startsWith(_prefix)) continue;
        final value = storage.getItem(key);
        if (value != null) values[key.substring(_prefix.length)] = value;
      }
      return values;
    } on Object {
      return const <String, String>{};
    }
  }

  Future<void> write(String key, String value) async {
    try {
      web.window.localStorage.setItem('$_prefix$key', value);
    } on Object {
      // 隐私模式或容量不足时忽略。
    }
  }
}
