import 'package:material_ui/material_ui.dart';

import '../data/experiments.dart';
import '../l10n/app_i18n.dart';
import '../state/app_appearance.dart';
import '../state/settings_controller.dart';
import '../theme/app_theme.dart';
import 'widgets/experiment_card.dart';

/// 收藏页：展示已收藏的实验，可取消收藏或直接打开。
class FavoritesPage extends StatefulWidget {
  const FavoritesPage({
    super.key,
    required this.settings,
    required this.onOpenExperiment,
    required this.onBrowse,
  });

  final SettingsController settings;
  final ValueChanged<ExperimentInfo> onOpenExperiment;
  final VoidCallback onBrowse;

  @override
  State<FavoritesPage> createState() => _FavoritesPageState();
}

class _FavoritesPageState extends State<FavoritesPage> with AppAppearanceAware {
  @override
  void initState() {
    super.initState();
    widget.settings.addListener(_onChange);
  }

  @override
  void dispose() {
    widget.settings.removeListener(_onChange);
    super.dispose();
  }

  void _onChange() {
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final list = [
      for (final id in widget.settings.favorites)
        if (kExperimentById[id] != null) kExperimentById[id]!,
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                t.favoritesTitle,
                style: TextStyle(
                  color: AppColors.textPrimary,
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                t.favoritesSubtitle,
                style: TextStyle(color: AppColors.textSecondary, fontSize: 12),
              ),
            ],
          ),
        ),
        Expanded(
          child: list.isEmpty
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.star_outline_rounded,
                        size: 56,
                        color: AppColors.textSecondary,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        t.favoritesEmptyTitle,
                        style: TextStyle(
                          color: AppColors.textPrimary,
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        t.favoritesEmptyDesc,
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 16),
                      FilledButton.icon(
                        onPressed: widget.onBrowse,
                        icon: const Icon(Icons.science_rounded, size: 18),
                        label: Text(t.favoritesBrowse),
                      ),
                    ],
                  ),
                )
              : GridView.builder(
                  padding: const EdgeInsets.fromLTRB(24, 4, 24, 24),
                  gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                    maxCrossAxisExtent: 320,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 1.28,
                  ),
                  itemCount: list.length,
                  itemBuilder: (context, i) {
                    final exp = list[i];
                    return ExperimentCard(
                      experiment: exp,
                      settings: widget.settings,
                      onTap: () => widget.onOpenExperiment(exp),
                    );
                  },
                ),
        ),
      ],
    );
  }
}
