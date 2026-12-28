import '../l10n/app_language.dart';
import 'experiment.dart';
import 'experiment_i18n.dart';
import 'experiments_circuits.dart';
import 'experiments_em.dart';
import 'experiments_mechanics.dart';
import 'experiments_micro.dart';
import 'experiments_optics.dart';
import 'experiments_thermal.dart';
import 'experiments_waves.dart';

export 'experiment.dart';
export 'experiment_i18n.dart';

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

/// 按标题 / 描述 / 公式 / 标签 / id 搜索（可指定界面语言）。
List<ExperimentInfo> searchExperiments(
  String query, {
  ExperimentCategory? category,
  AppLanguage language = AppLanguage.zhHans,
}) {
  final list = experimentsIn(category);
  final q = query.trim().toLowerCase();
  if (q.isEmpty) return list;
  return list.where((e) {
    if (e.id.contains(q)) return true;
    if (e.localizedTitle(language).toLowerCase().contains(q)) return true;
    if (e.localizedDescription(language).toLowerCase().contains(q)) {
      return true;
    }
    if (e.localizedFormula(language).toLowerCase().contains(q)) return true;
    if (e.localizedTags(language).any((tag) => tag.toLowerCase().contains(q))) {
      return true;
    }
    return false;
  }).toList();
}
