import 'package:material_ui/material_ui.dart';

import 'scene_host.dart';

SceneHost createHost({
  required String scene,
  required Map<String, double> params,
  required void Function(Map<String, dynamic> values) onTelemetry,
  required void Function() onReady,
}) =>
    _StubHost(scene: scene);

class _StubHost implements SceneHost {
  _StubHost({required this.scene});

  final String scene;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF0B1526), Color(0xFF13233F)],
        ),
      ),
      child: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.view_in_ar_rounded,
              size: 64,
              color: Color(0xFF4C8DFF),
            ),
            const SizedBox(height: 14),
            const Text(
              '3D 实验场景',
              style: TextStyle(
                color: Color(0xFFE9F0FA),
                fontSize: 18,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              '当前平台暂不支持内嵌 three.js 视图\n请在 Web 端打开以查看完整交互 3D 场景（$scene）',
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: Color(0xFF93A4BB),
                fontSize: 13,
                height: 1.6,
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  void setParams(Map<String, double> params) {}

  @override
  void setPlaying(bool playing) {}

  @override
  void reset() {}

  @override
  void dispose() {}
}
