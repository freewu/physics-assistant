import 'package:material_ui/material_ui.dart';

import '../data/experiments.dart';
import '../l10n/app_i18n.dart';
import '../state/settings_controller.dart';
import '../theme/app_theme.dart';
import 'widgets/experiment_card.dart';

/// 实验库：按分类筛选与关键字搜索 118 组 3D 实验。
class LibraryPage extends StatefulWidget {
  const LibraryPage({
    super.key,
    required this.settings,
    required this.onOpenExperiment,
  });

  final SettingsController settings;
  final ValueChanged<ExperimentInfo> onOpenExperiment;

  @override
  State<LibraryPage> createState() => _LibraryPageState();
}

class _LibraryPageState extends State<LibraryPage> {
  final TextEditingController _search = TextEditingController();
  ExperimentCategory? _category;
  String _query = '';

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  List<ExperimentInfo> get _filtered {
    var list = experimentsIn(_category);
    if (_query.trim().isNotEmpty) {
      final q = _query.trim().toLowerCase();
      list = list.where((e) {
        return e.title.toLowerCase().contains(q) ||
            e.description.toLowerCase().contains(q) ||
            e.formula.toLowerCase().contains(q) ||
            e.tags.any((t) => t.toLowerCase().contains(q));
      }).toList();
    }
    return list;
  }

  @override
  Widget build(BuildContext context) {
    final list = _filtered;
    final recent = [
      for (final id in widget.settings.recent)
        if (kExperimentById[id] != null) kExperimentById[id]!,
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(24, 20, 24, 0),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      t.navExperiments,
                      style: TextStyle(
                        color: AppColors.textPrimary,
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      t.experimentCount(kExperiments.length),
                      style: TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(
                width: 280,
                child: TextField(
                  controller: _search,
                  onChanged: (v) => setState(() => _query = v),
                  decoration: InputDecoration(
                    hintText: t.searchHint,
                    prefixIcon: const Icon(Icons.search_rounded, size: 20),
                    suffixIcon: _query.isEmpty
                        ? null
                        : IconButton(
                            icon: const Icon(Icons.close_rounded, size: 18),
                            onPressed: () {
                              _search.clear();
                              setState(() => _query = '');
                            },
                          ),
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SizedBox(
          height: 38,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 24),
            children: [
              _categoryChip(null, t.all, kExperiments.length),
              for (final cat in ExperimentCategory.values)
                _categoryChip(
                  cat,
                  t.categoryLabel(cat),
                  experimentsIn(cat).length,
                ),
            ],
          ),
        ),
        if (recent.isNotEmpty)
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  t.recentExperiments,
                  style: TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final exp in recent)
                      ActionChip(
                        backgroundColor: AppColors.surfaceHigh,
                        side: BorderSide(color: AppColors.outline),
                        avatar: Icon(
                          exp.category.icon,
                          size: 16,
                          color: exp.category.color,
                        ),
                        label: Text(
                          exp.title,
                          style: TextStyle(
                            color: AppColors.textPrimary,
                            fontSize: 12,
                          ),
                        ),
                        onPressed: () => widget.onOpenExperiment(exp),
                      ),
                  ],
                ),
              ],
            ),
          ),
        const SizedBox(height: 12),
        Expanded(
          child: list.isEmpty
              ? Center(
                  child: Text(
                    t.noMatchingExperiments,
                    style: TextStyle(color: AppColors.textSecondary),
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

  Widget _categoryChip(ExperimentCategory? cat, String label, int count) {
    final selected = _category == cat;
    final color = cat?.color ?? AppColors.primary;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: () => setState(() => _category = cat),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            color: selected
                ? color.withValues(alpha: 0.18)
                : AppColors.surfaceHigh,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: selected ? color : AppColors.outline),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (cat != null) ...[
                Icon(
                  cat.icon,
                  size: 15,
                  color: selected ? color : AppColors.textSecondary,
                ),
                const SizedBox(width: 6),
              ],
              Text(
                '$label $count',
                style: TextStyle(
                  color: selected ? color : AppColors.textSecondary,
                  fontSize: 12,
                  fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
