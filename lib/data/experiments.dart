import 'experiment.dart';
import 'experiments_circuits.dart';
import 'experiments_em.dart';
import 'experiments_mechanics.dart';
import 'experiments_micro.dart';
import 'experiments_optics.dart';
import 'experiments_thermal.dart';
import 'experiments_waves.dart';

export 'experiment.dart';

/// 全部 118 组实验。
final List<ExperimentInfo> kExperiments = <ExperimentInfo>[
  ...kMechanicsExperiments,
  ...kElectromagnetismExperiments,
  ...kCircuitExperiments,
  ...kOpticsExperiments,
  ...kThermalExperiments,
  ...kWaveExperiments,
  ...kMicroExperiments,
];

final Map<String, ExperimentInfo> kExperimentById = <String, ExperimentInfo>{
  for (final e in kExperiments) e.id: e,
};

/// 按分类筛选，传 null 表示全部。
List<ExperimentInfo> experimentsIn(ExperimentCategory? category) =>
    category == null
        ? kExperiments
        : kExperiments.where((e) => e.category == category).toList();

/// 按标题 / 描述 / 标签 / id 搜索。
List<ExperimentInfo> searchExperiments(
  String query, {
  ExperimentCategory? category,
}) {
  final list = experimentsIn(category);
  final q = query.trim().toLowerCase();
  if (q.isEmpty) return list;
  return list.where((e) {
    if (e.id.contains(q)) return true;
    if (e.title.toLowerCase().contains(q)) return true;
    if (e.description.toLowerCase().contains(q)) return true;
    if (e.tags.any((tag) => tag.toLowerCase().contains(q))) return true;
    return false;
  }).toList();
}
