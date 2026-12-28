import 'package:material_ui/material_ui.dart';

import '../data/experiments.dart';
import '../l10n/app_i18n.dart';
import '../state/app_appearance.dart';
import '../state/settings_controller.dart';
import '../theme/app_theme.dart';
import 'scene/scene_host.dart';

/// 打开实验详情页。
void openExperiment(
  BuildContext context,
  SettingsController settings,
  ExperimentInfo experiment,
) {
  Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) =>
          ExperimentDetailPage(settings: settings, experiment: experiment),
    ),
  );
}

/// 按实验 id 打开详情页（Web 端 `?experiment=xxx`）。
void openExperimentById(
  BuildContext context,
  SettingsController settings,
  String id,
) {
  final exp = kExperimentById[id];
  if (exp != null) openExperiment(context, settings, exp);
}

/// 实验详情：左侧 3D 场景，右侧参数滑块与实时数据。
class ExperimentDetailPage extends StatefulWidget {
  const ExperimentDetailPage({
    super.key,
    required this.settings,
    required this.experiment,
  });

  final SettingsController settings;
  final ExperimentInfo experiment;

  @override
  State<ExperimentDetailPage> createState() => _ExperimentDetailPageState();
}

class _ExperimentDetailPageState extends State<ExperimentDetailPage>
    with AppAppearanceAware {
  late final ExperimentInfo _exp = widget.experiment;
  late final Map<String, double> _values;
  late final SceneHost _host;

  AppLanguage get _lang => widget.settings.language;

  final Map<String, dynamic> _telemetry = <String, dynamic>{};
  bool _playing = true;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    _values = _exp.defaultValues;
    final draft = widget.settings.paramDrafts[_exp.id];
    if (draft != null) {
      for (final p in _exp.params) {
        final saved = draft[p.key];
        if (saved != null) _values[p.key] = p.snap(saved);
      }
    }
    _host = createSceneHost(
      scene: _exp.scene,
      params: _values,
      onTelemetry: (values) {
        if (!mounted) return;
        setState(() {
          _telemetry
            ..clear()
            ..addAll(values);
        });
      },
      onReady: () {
        if (mounted) setState(() => _ready = true);
      },
    );
    widget.settings.markOpened(_exp.id);
  }

  @override
  void dispose() {
    _host.dispose();
    super.dispose();
  }

  void _setParam(ExperimentParam param, double raw) {
    final value = param.snap(raw);
    if (_values[param.key] == value) return;
    setState(() => _values[param.key] = value);
    widget.settings.updateParam(_exp.id, param.key, value);
    _host.setParams(_values);
  }

  void _resetParams() {
    setState(() {
      _values
        ..clear()
        ..addAll(_exp.defaultValues);
    });
    widget.settings.resetParams(_exp.id);
    _host.setParams(_values);
    _host.reset();
  }

  void _togglePlay() {
    setState(() => _playing = !_playing);
    _host.setPlaying(_playing);
  }

  String _formatReadout(ExperimentReadout r) {
    final raw = _telemetry[r.key];
    if (raw == null) return '—';
    if (raw is num) {
      if (!raw.isFinite) return '—';
      final text = r.digits <= 0
          ? raw.round().toString()
          : raw.toStringAsFixed(r.digits);
      final unit = localizedUnit(r.unit, _lang);
      return unit.isEmpty ? text : '$text $unit';
    }
    return raw.toString();
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 1020;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            _TopBar(
              experiment: _exp,
              settings: widget.settings,
              onFavorite: () {
                widget.settings.toggleFavorite(_exp.id);
                setState(() {});
              },
            ),
            Expanded(
              child: wide
                  ? Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Expanded(
                          child: Padding(
                            padding: const EdgeInsets.fromLTRB(20, 4, 10, 20),
                            child: _SceneSection(
                              host: _host,
                              playing: _playing,
                              ready: _ready,
                              onTogglePlay: _togglePlay,
                              onReset: _resetParams,
                            ),
                          ),
                        ),
                        SizedBox(
                          width: 392,
                          child: Padding(
                            padding: const EdgeInsets.fromLTRB(10, 4, 20, 20),
                            child: _buildPanel(),
                          ),
                        ),
                      ],
                    )
                  : SingleChildScrollView(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          SizedBox(
                            height: 340,
                            child: _SceneSection(
                              host: _host,
                              playing: _playing,
                              ready: _ready,
                              onTogglePlay: _togglePlay,
                              onReset: _resetParams,
                            ),
                          ),
                          const SizedBox(height: 14),
                          _buildPanel(shrink: true),
                        ],
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPanel({bool shrink = false}) {
    final content = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _infoCard(),
        const SizedBox(height: 12),
        _formulaCard(),
        const SizedBox(height: 12),
        _readoutCard(),
        const SizedBox(height: 12),
        _paramsCard(),
        if (_exp.steps.isNotEmpty) ...[
          const SizedBox(height: 12),
          _stepsCard(),
        ],
        if (_exp.tags.isNotEmpty) ...[const SizedBox(height: 12), _tagsCard()],
      ],
    );
    if (shrink) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [content],
      );
    }
    return SingleChildScrollView(child: content);
  }

  Widget _card({required Widget child, EdgeInsets? padding}) {
    return Container(
      padding: padding ?? const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.outline),
      ),
      child: child,
    );
  }

  Widget _sectionTitle(String title, {IconData? icon}) {
    return Row(
      children: [
        if (icon != null) ...[
          Icon(icon, size: 16, color: AppColors.secondary),
          const SizedBox(width: 6),
        ],
        Text(
          title,
          style: TextStyle(
            color: AppColors.textPrimary,
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  Widget _infoCard() {
    final cat = _exp.category;
    return _card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: cat.color.withValues(alpha: 0.16),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(cat.icon, size: 13, color: cat.color),
                    const SizedBox(width: 4),
                    Text(
                      t.categoryLabel(cat),
                      style: TextStyle(
                        color: cat.color,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            _exp.localizedDescription(_lang),
            style: TextStyle(
              color: AppColors.textSecondary,
              fontSize: 13,
              height: 1.65,
            ),
          ),
        ],
      ),
    );
  }

  Widget _formulaCard() {
    return _card(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle(t.detailFormula, icon: Icons.functions_rounded),
          const SizedBox(height: 10),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            decoration: BoxDecoration(
              color: AppColors.surfaceHigh,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              _exp.localizedFormula(_lang),
              style: TextStyle(
                color: AppColors.primary,
                fontSize: 16,
                fontWeight: FontWeight.w600,
                fontFamily: 'monospace',
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _readoutCard() {
    return _card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: _sectionTitle(
                  t.detailReadout,
                  icon: Icons.sensors_rounded,
                ),
              ),
              Container(
                width: 7,
                height: 7,
                decoration: BoxDecoration(
                  color: _ready || _telemetry.isNotEmpty
                      ? AppColors.tertiary
                      : AppColors.textSecondary,
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 5),
              Text(
                _telemetry.isNotEmpty ? t.liveUpdating : t.waitingScene,
                style: TextStyle(color: AppColors.textSecondary, fontSize: 10),
              ),
            ],
          ),
          const SizedBox(height: 12),
          LayoutBuilder(
            builder: (context, constraints) {
              final cols = constraints.maxWidth >= 320 ? 2 : 1;
              final width = (constraints.maxWidth - (cols - 1) * 8) / cols;
              return Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final r in _exp.readouts)
                    SizedBox(
                      width: width,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 9,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.surfaceHigh,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _exp.localizedReadoutLabel(r.key, _lang),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 11,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              _formatReadout(r),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: AppColors.textPrimary,
                                fontSize: 15,
                                fontWeight: FontWeight.w600,
                                fontFamily: 'monospace',
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                ],
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _paramsCard() {
    return _card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: _sectionTitle(t.detailParams, icon: Icons.tune_rounded),
              ),
              TextButton.icon(
                onPressed: _resetParams,
                icon: const Icon(Icons.restart_alt_rounded, size: 15),
                label: Text(
                  t.restoreDefault,
                  style: const TextStyle(fontSize: 11),
                ),
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.textSecondary,
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  minimumSize: const Size(0, 28),
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          for (final p in _exp.params) _paramSlider(p),
        ],
      ),
    );
  }

  Widget _paramSlider(ExperimentParam param) {
    final value = _values[param.key] ?? param.value;
    final disabled = (param.max - param.min).abs() < 1e-9;
    final divisions = (param.step > 0 && !disabled)
        ? ((param.max - param.min) / param.step).round()
        : null;
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  _exp.localizedParamLabel(param.key, _lang),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: AppColors.textPrimary, fontSize: 12),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: AppColors.primaryContainer,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  _exp.localizedParamDisplay(param, value, _lang),
                  style: TextStyle(
                    color: AppColors.primary,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    fontFamily: 'monospace',
                  ),
                ),
              ),
            ],
          ),
          if (!disabled)
            SliderTheme(
              data: SliderTheme.of(context).copyWith(
                trackHeight: 3,
                thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 7),
                overlayShape: const RoundSliderOverlayShape(overlayRadius: 14),
                activeTrackColor: AppColors.primary,
                inactiveTrackColor: AppColors.outline,
                thumbColor: AppColors.primary,
              ),
              child: Slider(
                value: param.clamp(value),
                min: param.min,
                max: param.max,
                divisions:
                    divisions != null && divisions > 0 && divisions <= 400
                    ? divisions
                    : null,
                onChanged: (v) => _setParam(param, v),
              ),
            )
          else
            Padding(
              padding: const EdgeInsets.only(top: 6, bottom: 4),
              child: Text(
                t.fixedParam,
                style: TextStyle(color: AppColors.textSecondary, fontSize: 11),
              ),
            ),
        ],
      ),
    );
  }

  Widget _stepsCard() {
    final steps = identical(_exp.steps, ExperimentInfo.defaultSteps)
        ? t.defaultSteps
        : _exp.steps;
    return _card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle(
            t.detailSteps,
            icon: Icons.format_list_numbered_rounded,
          ),
          const SizedBox(height: 10),
          for (var i = 0; i < steps.length; i++)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 20,
                    height: 20,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: AppColors.primaryContainer,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      '${i + 1}',
                      style: TextStyle(
                        color: AppColors.primary,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      steps[i],
                      style: TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                        height: 1.55,
                      ),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _tagsCard() {
    return _card(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle(t.detailTags, icon: Icons.local_offer_rounded),
          const SizedBox(height: 10),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final tag in _exp.localizedTags(_lang))
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 9,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceHigh,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    '# $tag',
                    style: TextStyle(
                      color: AppColors.textSecondary,
                      fontSize: 11,
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

class _TopBar extends StatelessWidget {
  const _TopBar({
    required this.experiment,
    required this.settings,
    required this.onFavorite,
  });

  final ExperimentInfo experiment;
  final SettingsController settings;
  final VoidCallback onFavorite;

  @override
  Widget build(BuildContext context) {
    final fav = settings.isFavorite(experiment.id);
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 10, 18, 10),
      child: Row(
        children: [
          IconButton(
            onPressed: () => Navigator.of(context).maybePop(),
            icon: const Icon(Icons.arrow_back_rounded),
            color: AppColors.textPrimary,
            tooltip: t.back,
          ),
          const SizedBox(width: 4),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  experiment.localizedTitle(settings.language),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: AppColors.textPrimary,
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                Text(
                  '${t.categoryLabel(experiment.category)}${t.detailSubtitleSuffix}',
                  style: TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 11,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            onPressed: onFavorite,
            tooltip: fav ? t.unfavorite : t.favorite,
            icon: Icon(
              fav ? Icons.star_rounded : Icons.star_outline_rounded,
              color: fav ? AppColors.warning : AppColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _SceneSection extends StatelessWidget {
  const _SceneSection({
    required this.host,
    required this.playing,
    required this.ready,
    required this.onTogglePlay,
    required this.onReset,
  });

  final SceneHost host;
  final bool playing;
  final bool ready;
  final VoidCallback onTogglePlay;
  final VoidCallback onReset;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.outline),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: AppColors.surfaceHigh,
              border: Border(bottom: BorderSide(color: AppColors.outline)),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.view_in_ar_rounded,
                  size: 16,
                  color: ready ? AppColors.tertiary : AppColors.textSecondary,
                ),
                const SizedBox(width: 6),
                Text(
                  ready ? t.sceneReady : t.scene3d,
                  style: TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 12,
                  ),
                ),
                const Spacer(),
                Text(
                  t.sceneControlsHint,
                  style: TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 11,
                  ),
                ),
                const SizedBox(width: 10),
                _ToolButton(
                  icon: playing
                      ? Icons.pause_rounded
                      : Icons.play_arrow_rounded,
                  label: playing ? t.pause : t.play,
                  onTap: onTogglePlay,
                ),
                const SizedBox(width: 6),
                _ToolButton(
                  icon: Icons.refresh_rounded,
                  label: t.reset,
                  onTap: onReset,
                ),
              ],
            ),
          ),
          Expanded(child: host.build(context)),
        ],
      ),
    );
  }
}

class _ToolButton extends StatelessWidget {
  const _ToolButton({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(8),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppColors.outline),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 15, color: AppColors.primary),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(color: AppColors.textPrimary, fontSize: 11),
            ),
          ],
        ),
      ),
    );
  }
}
