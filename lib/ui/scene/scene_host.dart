import 'package:flutter/widgets.dart';

import 'scene_host_stub.dart'
    if (dart.library.js_interop) 'scene_host_web.dart'
    if (dart.library.io) 'scene_host_io.dart' as impl;

/// 3D 场景宿主：Web 端用 iframe 内嵌 three.js 播放器，桌面/移动端降级为说明视图。
abstract class SceneHost {
  Widget build(BuildContext context);
  void setParams(Map<String, double> params);
  void setPlaying(bool playing);
  void reset();
  void dispose();
}

SceneHost createSceneHost({
  required String scene,
  required Map<String, double> params,
  required void Function(Map<String, dynamic> values) onTelemetry,
  required void Function() onReady,
}) =>
    impl.createHost(
      scene: scene,
      params: params,
      onTelemetry: onTelemetry,
      onReady: onReady,
    );
