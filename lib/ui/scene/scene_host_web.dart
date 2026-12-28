import 'dart:js_interop';
import 'dart:ui_web' as ui_web;

import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

import 'scene_host.dart';

int _factoryCounter = 0;

SceneHost createHost({
  required String scene,
  required Map<String, double> params,
  required void Function(Map<String, dynamic> values) onTelemetry,
  required void Function() onReady,
}) =>
    _WebHost(
      scene: scene,
      params: params,
      onTelemetry: onTelemetry,
      onReady: onReady,
    );

class _WebHost implements SceneHost {
  _WebHost({
    required this.scene,
    required Map<String, double> params,
    required this.onTelemetry,
    required this.onReady,
  }) : _params = Map<String, double>.from(params) {
    _viewType = 'physics-scene-${_factoryCounter++}';
    ui_web.platformViewRegistry.registerViewFactory(
      _viewType,
      (int viewId, {Object? params}) {
        _iframe = web.HTMLIFrameElement();
        _iframe!.src =
            ui_web.assetManager.getAssetUrl('assets/scene/player.html');
        _iframe!.style
          ..setProperty('width', '100%')
          ..setProperty('height', '100%')
          ..setProperty('border', 'none')
          ..setProperty('background', '#080d18');
        _iframe!.setAttribute('allow', 'fullscreen');
        return _iframe!;
      },
    );
    _listener = ((web.Event event) {
      final msg = event as web.MessageEvent;
      final dynamic raw = msg.data.dartify();
      if (raw is! Map) return;
      final data = Map<String, dynamic>.from(raw);
      if (data['source'] != 'physics-scene') return;
      final type = data['type'];
      if (type == 'ready') {
        _ready = true;
        _post({
          'type': 'init',
          'scene': scene,
          'params': _params,
          'playing': _playing,
        });
        onReady();
      } else if (type == 'telemetry') {
        final values = data['values'];
        if (values is Map) {
          onTelemetry(Map<String, dynamic>.from(values));
        }
      }
    }).toJS;
    web.window.addEventListener('message', _listener);
  }

  final String scene;
  final void Function(Map<String, dynamic>) onTelemetry;
  final void Function() onReady;

  late final String _viewType;
  web.HTMLIFrameElement? _iframe;
  late final JSFunction _listener;
  Map<String, double> _params;
  bool _playing = true;
  bool _ready = false;

  void _post(Map<String, Object?> data) {
    final win = _iframe?.contentWindow;
    if (win == null) return;
    win.postMessage(
      <String, Object?>{'source': 'physics-scene', ...data}.jsify(),
      '*'.toJS,
    );
  }

  @override
  Widget build(BuildContext context) =>
      HtmlElementView(viewType: _viewType);

  @override
  void setParams(Map<String, double> params) {
    _params = Map<String, double>.from(params);
    if (_ready) _post({'type': 'params', 'params': _params});
  }

  @override
  void setPlaying(bool playing) {
    _playing = playing;
    if (_ready) _post({'type': 'action', 'action': playing ? 'play' : 'pause'});
  }

  @override
  void reset() {
    if (_ready) _post({'type': 'action', 'action': 'reset'});
  }

  @override
  void dispose() {
    web.window.removeEventListener('message', _listener);
    _iframe?.remove();
    _iframe = null;
  }
}
