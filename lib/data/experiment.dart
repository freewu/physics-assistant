import 'package:material_ui/material_ui.dart';

/// 物理实验分类（共 7 个，合计 118 组）。
enum ExperimentCategory {
  mechanics('mechanics', '力学', 38, Icons.precision_manufacturing_outlined, Color(0xFF4C8DFF)),
  electromagnetism('electromagnetism', '电磁学', 23, Icons.bolt_rounded, Color(0xFFF59E0B)),
  circuits('circuits', '电路', 16, Icons.electrical_services_rounded, Color(0xFF22C55E)),
  optics('optics', '光学', 14, Icons.visibility_rounded, Color(0xFFA855F7)),
  thermal('thermal', '热学', 13, Icons.local_fire_department_rounded, Color(0xFFF97316)),
  waves('waves', '声与波', 8, Icons.graphic_eq_rounded, Color(0xFF06B6D4)),
  micro('micro', '微观世界', 6, Icons.blur_on_rounded, Color(0xFFEC4899));

  const ExperimentCategory(
    this.code,
    this.label,
    this.expectedCount,
    this.icon,
    this.color,
  );

  final String code;
  final String label;
  final int expectedCount;
  final IconData icon;
  final Color color;
}

/// 一个可调参数（滑块）。
class ExperimentParam {
  const ExperimentParam({
    required this.key,
    required this.label,
    required this.min,
    required this.max,
    required this.step,
    required this.value,
    this.unit = '',
    this.integer = false,
  });

  final String key;
  final String label;
  final double min;
  final double max;
  final double step;
  final double value;
  final String unit;

  /// 是否按整数显示（如材料编号、档位）。
  final bool integer;

  double clamp(double v) => v.clamp(min, max).toDouble();

  /// 滑块按 step 对齐后的值。
  double snap(double v) {
    final clamped = clamp(v);
    if (step <= 0) return clamped;
    final steps = ((clamped - min) / step).round();
    return clamp(min + steps * step);
  }

  String display(double v) {
    final value = integer || step >= 1
        ? v.round().toString()
        : v.toStringAsFixed(step >= 0.1 ? 1 : 2);
    return unit.isEmpty ? value : '$value $unit';
  }
}

/// 实时数据读数（由 3D 场景计算后回传给 Flutter）。
class ExperimentReadout {
  const ExperimentReadout(this.key, this.label, {this.unit = '', this.digits = 2});

  final String key;
  final String label;
  final String unit;
  final int digits;
}

/// 一条实验信息。
class ExperimentInfo {
  const ExperimentInfo({
    required this.id,
    required this.title,
    required this.category,
    required this.scene,
    required this.description,
    required this.formula,
    required this.params,
    required this.readouts,
    this.steps = defaultSteps,
    this.tags = const [],
  });

  final String id;
  final String title;
  final ExperimentCategory category;

  /// three.js 场景类型（见 assets/scene/scenes.js）。
  final String scene;
  final String description;

  /// 关键公式（支持纯文本与上下标字符）。
  final String formula;
  final List<ExperimentParam> params;
  final List<ExperimentReadout> readouts;
  final List<String> steps;
  final List<String> tags;

  static const List<String> defaultSteps = [
    '观察 3D 实验装置与初始状态，拖动鼠标可旋转 / 缩放视角。',
    '调节右侧参数滑块，观察现象变化并读取实时数据。',
    '对照公式与原理归纳规律，点击重置可恢复初始条件。',
  ];

  /// 初始参数表。
  Map<String, double> get defaultValues => {
        for (final p in params) p.key: p.value,
      };
}

// ---------------------------------------------------------------- 构造辅助
ExperimentParam pa(
  String key,
  String label,
  double min,
  double max,
  double step,
  double value, [
  String unit = '',
]) =>
    ExperimentParam(
      key: key,
      label: label,
      min: min,
      max: max,
      step: step,
      value: value,
      unit: unit,
    );

ExperimentParam pi(
  String key,
  String label,
  int min,
  int max,
  int value, [
  String unit = '',
]) =>
    ExperimentParam(
      key: key,
      label: label,
      min: min.toDouble(),
      max: max.toDouble(),
      step: 1,
      value: value.toDouble(),
      unit: unit,
      integer: true,
    );

ExperimentReadout rd(
  String key,
  String label, [
  String unit = '',
  int digits = 2,
]) =>
    ExperimentReadout(key, label, unit: unit, digits: digits);
