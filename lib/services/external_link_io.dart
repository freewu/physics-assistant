import 'dart:io';

Future<bool> openExternalUrl(String url) async {
  try {
    if (Platform.isWindows) {
      await Process.start('cmd.exe', <String>[
        '/c', 'start', '', url,
      ], mode: ProcessStartMode.detached);
      return true;
    }
    if (Platform.isMacOS) {
      await Process.start('open', <String>[url], mode: ProcessStartMode.detached);
      return true;
    }
    if (Platform.isLinux) {
      await Process.start('xdg-open', <String>[url], mode: ProcessStartMode.detached);
      return true;
    }
    return false;
  } on ProcessException {
    return false;
  }
}
