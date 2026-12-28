import 'dart:convert';
import 'dart:io';

/// 桌面 / Android 上的设置存储：写进用户配置目录的 JSON 文件。
class SettingsStore {
  const SettingsStore();

  File get _file {
    final env = Platform.environment;
    final base = Platform.isWindows
        ? env['APPDATA'] ?? env['LOCALAPPDATA']
        : env['XDG_CONFIG_HOME'] ??
              (env['HOME'] == null ? null : '${env['HOME']}/.config');
    final root = base ?? Directory.systemTemp.absolute.path;
    return File(
      '$root${Platform.pathSeparator}physics-assistant'
      '${Platform.pathSeparator}settings.json',
    );
  }

  Future<Map<String, String>> readAll() async {
    try {
      final file = _file;
      if (!file.existsSync()) return const <String, String>{};
      final decoded = jsonDecode(await file.readAsString());
      if (decoded is! Map) return const <String, String>{};
      return <String, String>{
        for (final entry in decoded.entries)
          if (entry.key is String && entry.value is String)
            entry.key as String: entry.value as String,
      };
    } on Object {
      return const <String, String>{};
    }
  }

  Future<void> write(String key, String value) async {
    try {
      final file = _file;
      final values = <String, String>{...await readAll(), key: value};
      await file.parent.create(recursive: true);
      await file.writeAsString(jsonEncode(values));
    } on Object {
      // 只读文件系统时忽略。
    }
  }
}
