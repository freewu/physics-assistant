/// 用系统默认浏览器打开外部链接。
library;

export 'external_link_io.dart'
    if (dart.library.js_interop) 'external_link_web.dart';
