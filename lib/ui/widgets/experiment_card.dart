import 'package:material_ui/material_ui.dart';

import '../../data/experiment.dart';
import '../../data/experiment_i18n.dart';
import '../../l10n/app_i18n.dart';
import '../../state/settings_controller.dart';
import '../../theme/app_theme.dart';

/// 实验卡片：展示分类、标题、公式与收藏状态。
class ExperimentCard extends StatelessWidget {
  const ExperimentCard({
    super.key,
    required this.experiment,
    required this.settings,
    required this.onTap,
  });

  final ExperimentInfo experiment;
  final SettingsController settings;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final cat = experiment.category;
    final fav = settings.isFavorite(experiment.id);
    final lang = settings.language;
    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.outline),
          ),
          padding: const EdgeInsets.fromLTRB(16, 14, 12, 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: cat.color.withValues(alpha: 0.16),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Icon(cat.icon, size: 20, color: cat.color),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      t.categoryLabel(cat),
                      style: TextStyle(
                        color: cat.color,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  InkWell(
                    borderRadius: BorderRadius.circular(20),
                    onTap: () => settings.toggleFavorite(experiment.id),
                    child: Padding(
                      padding: const EdgeInsets.all(4),
                      child: Icon(
                        fav ? Icons.star_rounded : Icons.star_outline_rounded,
                        size: 20,
                        color: fav
                            ? AppColors.warning
                            : AppColors.textSecondary,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                experiment.localizedTitle(lang),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: AppColors.textPrimary,
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                experiment.localizedDescription(lang),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: AppColors.textSecondary,
                  fontSize: 12,
                  height: 1.5,
                ),
              ),
              const Spacer(),
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: AppColors.surfaceHigh,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.functions_rounded,
                      size: 14,
                      color: AppColors.secondary,
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        experiment.localizedFormula(lang),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: AppColors.textPrimary,
                          fontSize: 12,
                          fontFamily: 'monospace',
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
