import 'dart:convert';
import 'dart:io' show Platform;

import 'package:flutter/widgets.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

import 'scene_host.dart';
import 'scene_host_stub.dart' as stub;

SceneHost createHost({
  required String scene,
  required Map<String, double> params,
  required void Function(Map<String, dynamic> values) onTelemetry,
  required void Function() onReady,
}) {
  final supported = Platform.isWindows ||
      Platform.isMacOS ||
      Platform.isAndroid ||
      Platform.isIOS;
  if (!supported) {
    return stub.createHost(
      scene: scene,
      params: params,
      onTelemetry: onTelemetry,
      onReady: onReady,
    );
  }
  return _WebViewHost(
    scene: scene,
    params: params,
    onTelemetry: onTelemetry,
    onReady: onReady,
  );
}

/// 桌面 / 移动端用 WebView 加载本地 three.js 播放器。
class _WebViewHost implements SceneHost {
  _WebViewHost({
    required this.scene,
    required Map<String, double> params,
    required this.onTelemetry,
    required this.onReady,
  }) : _params = Map<String, double>.from(params);

  final String scene;
  final void Function(Map<String, dynamic>) onTelemetry;
  final void Function() onReady;

  InAppWebViewController? _controller;
  Map<String, double> _params;
  bool _playing = true;
  bool _loaded = false;
  bool _disposed = false;

  void _send(Map<String, Object?> data) {
    if (!_loaded || _disposed) return;
    final payload = jsonEncode(<String, Object?>{
      'source': 'physics-scene',
      ...data,
    });
    _controller?.evaluateJavascript(
      source: 'window.postMessage($payload, "*");',
    );
  }

  Future<void> _onLoadStop(InAppWebViewController controller) async {
    if (_disposed) return;
    _loaded = true;
    // 把播放器发往父窗口的消息转交给 Flutter。
    await controller.evaluateJavascript(source: '''
(function () {
  if (window.__piHostGlue) return;
  window.__piHostGlue = true;
  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || d.source !== 'physics-scene' || d.__fromHost) return;
    try {
      window.flutter_inappwebview.callHandler('physicsMsg', JSON.stringify(d));
    } catch (e) {}
  });
})();
''');
    _send({
      'type': 'init',
      'scene': scene,
      'params': _params,
      'playing': _playing,
    });
    onReady();
  }

  @override
  Widget build(BuildContext context) {
    return InAppWebView(
      initialFile: 'assets/scene/player.html',
      initialSettings: InAppWebViewSettings(
        javaScriptEnabled: true,
        allowFileAccessFromFileURLs: true,
        allowFileAccess: true,
        transparentBackground: false,
        supportZoom: false,
        isInspectable: false,
      ),
      onWebViewCreated: (controller) {
        _controller = controller;
        controller.addJavaScriptHandler(
          handlerName: 'physicsMsg',
          callback: (args) {
            if (args.isEmpty) return null;
            dynamic raw = args.first;
            if (raw is String) {
              try {
                raw = jsonDecode(raw);
              } catch (_) {
                return null;
              }
            }
            if (raw is! Map) return null;
            final data = Map<String, dynamic>.from(raw);
            final type = data['type'];
            if (type == 'telemetry') {
              final values = data['values'];
              if (values is Map) {
                onTelemetry(Map<String, dynamic>.from(values));
              }
            } else if (type == 'ready') {
              _onLoadStop(controller);
            }
            return null;
          },
        );
      },
      onLoadStop: (controller, url) async {
        await _onLoadStop(controller);
      },
    );
  }

  @override
  void setParams(Map<String, double> params) {
    _params = Map<String, double>.from(params);
    _send({'type': 'params', 'params': _params});
  }

  @override
  void setPlaying(bool playing) {
    _playing = playing;
    _send({'type': 'action', 'action': playing ? 'play' : 'pause'});
  }

  @override
  void reset() {
    _send({'type': 'action', 'action': 'reset'});
  }

  @override
  void dispose() {
    _disposed = true;
    _controller?.dispose();
    _controller = null;
  }
}
