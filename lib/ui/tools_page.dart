import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../theme/app_theme.dart';

/// 常用物理公式计算工具。
class ToolsPage extends StatelessWidget {
  const ToolsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(24, 20, 24, 4),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '物理计算工具',
                style: TextStyle(
                  color: AppColors.textPrimary,
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                '输入已知量即时得到结果，用于备课、讲题与课堂速算',
                style: TextStyle(color: AppColors.textSecondary, fontSize: 12),
              ),
            ],
          ),
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
            child: Wrap(
              spacing: 14,
              runSpacing: 14,
              children: const [
                _FallTool(),
                _OhmTool(),
                _LensTool(),
                _EnergyTool(),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _ToolCard extends StatelessWidget {
  const _ToolCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.color,
    required this.formula,
    required this.inputs,
    required this.results,
  });

  final String title;
  final String subtitle;
  final IconData icon;
  final Color color;
  final String formula;
  final List<Widget> inputs;
  final List<({String label, String value})> results;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 380,
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.outline),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  decoration: BoxDecoration(
                    color: color.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(icon, size: 21, color: color),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: TextStyle(
                          color: AppColors.textPrimary,
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      Text(
                        subtitle,
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 11,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              decoration: BoxDecoration(
                color: AppColors.surfaceHigh,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                formula,
                style: TextStyle(
                  color: AppColors.primary,
                  fontSize: 12,
                  fontFamily: 'monospace',
                ),
              ),
            ),
            const SizedBox(height: 12),
            ...inputs,
            const SizedBox(height: 10),
            for (final r in results)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        r.label,
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Text(
                      r.value,
                      style: TextStyle(
                        color: AppColors.textPrimary,
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        fontFamily: 'monospace',
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _NumField extends StatelessWidget {
  const _NumField({
    required this.controller,
    required this.label,
    required this.unit,
    required this.onChanged,
  });

  final TextEditingController controller;
  final String label;
  final String unit;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          SizedBox(
            width: 96,
            child: Text(
              label,
              style: TextStyle(color: AppColors.textPrimary, fontSize: 12),
            ),
          ),
          Expanded(
            child: SizedBox(
              height: 38,
              child: TextField(
                controller: controller,
                onChanged: onChanged,
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
                style: TextStyle(
                  color: AppColors.textPrimary,
                  fontSize: 13,
                  fontFamily: 'monospace',
                ),
                decoration: InputDecoration(
                  isDense: true,
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  suffixText: unit,
                  suffixStyle: TextStyle(
                      color: AppColors.textSecondary, fontSize: 11),
                  hintText: '输入数值',
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

double? _parse(TextEditingController c) =>
    double.tryParse(c.text.trim().replaceAll('，', ''));

String _fmt(double? v, {int digits = 2}) {
  if (v == null || !v.isFinite) return '—';
  final s = v.toStringAsFixed(digits);
  return s;
}

class _FallTool extends StatefulWidget {
  const _FallTool();

  @override
  State<_FallTool> createState() => _FallToolState();
}

class _FallToolState extends State<_FallTool> {
  final _h = TextEditingController(text: '20');
  final _g = TextEditingController(text: '9.8');

  @override
  void dispose() {
    _h.dispose();
    _g.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final h = _parse(_h);
    final g = _parse(_g);
    double? t, v;
    if (h != null && g != null && h >= 0 && g > 0) {
      t = math.sqrt(2 * h / g);
      v = g * t;
    }
    return _ToolCard(
      title: '自由落体计算',
      subtitle: '由下落高度求时间与末速度',
      icon: Icons.vertical_align_bottom_rounded,
      color: const Color(0xFF4C8DFF),
      formula: 'h = ½gt²,  v = gt = √(2gh)',
      inputs: [
        _NumField(
          controller: _h,
          label: '下落高度 h',
          unit: 'm',
          onChanged: (_) => setState(() {}),
        ),
        _NumField(
          controller: _g,
          label: '重力加速度 g',
          unit: 'm/s²',
          onChanged: (_) => setState(() {}),
        ),
      ],
      results: [
        (label: '下落时间 t', value: t == null ? '—' : '${_fmt(t, digits: 3)} s'),
        (label: '落地速度 v', value: v == null ? '—' : '${_fmt(v)} m/s'),
      ],
    );
  }
}

class _OhmTool extends StatefulWidget {
  const _OhmTool();

  @override
  State<_OhmTool> createState() => _OhmToolState();
}

class _OhmToolState extends State<_OhmTool> {
  final _u = TextEditingController(text: '220');
  final _r = TextEditingController(text: '1000');

  @override
  void dispose() {
    _u.dispose();
    _r.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final u = _parse(_u);
    final r = _parse(_r);
    double? i, p;
    if (u != null && r != null && r > 0) {
      i = u / r;
      p = u * u / r;
    }
    return _ToolCard(
      title: '欧姆定律计算',
      subtitle: '由电压与电阻求电流和功率',
      icon: Icons.electrical_services_rounded,
      color: const Color(0xFFF29E4C),
      formula: 'I = U/R,  P = U²/R = UI',
      inputs: [
        _NumField(
          controller: _u,
          label: '电压 U',
          unit: 'V',
          onChanged: (_) => setState(() {}),
        ),
        _NumField(
          controller: _r,
          label: '电阻 R',
          unit: 'Ω',
          onChanged: (_) => setState(() {}),
        ),
      ],
      results: [
        (label: '电流 I', value: i == null ? '—' : '${_fmt(i, digits: 4)} A'),
        (label: '功率 P', value: p == null ? '—' : '${_fmt(p)} W'),
      ],
    );
  }
}

class _LensTool extends StatefulWidget {
  const _LensTool();

  @override
  State<_LensTool> createState() => _LensToolState();
}

class _LensToolState extends State<_LensTool> {
  final _u = TextEditingController(text: '30');
  final _f = TextEditingController(text: '10');

  @override
  void dispose() {
    _u.dispose();
    _f.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final u = _parse(_u);
    final f = _parse(_f);
    double? v, mag;
    var note = '—';
    if (u != null && f != null && f > 0 && u > 0) {
      if ((u - f).abs() < 1e-9) {
        note = '不成像（光线平行射出）';
      } else {
        v = u * f / (u - f);
        mag = v.abs() / u;
        note = v > 0 ? '实像（倒立）' : '虚像（正立放大）';
      }
    }
    return _ToolCard(
      title: '凸透镜成像',
      subtitle: '由物距与焦距求像距和放大率',
      icon: Icons.camera_rounded,
      color: const Color(0xFF7BD88F),
      formula: '1/f = 1/u + 1/v,  m = |v/u|',
      inputs: [
        _NumField(
          controller: _u,
          label: '物距 u',
          unit: 'cm',
          onChanged: (_) => setState(() {}),
        ),
        _NumField(
          controller: _f,
          label: '焦距 f',
          unit: 'cm',
          onChanged: (_) => setState(() {}),
        ),
      ],
      results: [
        (label: '像距 v', value: v == null ? '—' : '${_fmt(v)} cm'),
        (label: '放大率 m', value: mag == null ? '—' : '${_fmt(mag)} 倍'),
        (label: '成像性质', value: note),
      ],
    );
  }
}

class _EnergyTool extends StatefulWidget {
  const _EnergyTool();

  @override
  State<_EnergyTool> createState() => _EnergyToolState();
}

class _EnergyToolState extends State<_EnergyTool> {
  final _m = TextEditingController(text: '2');
  final _v = TextEditingController(text: '10');
  final _h = TextEditingController(text: '5');

  @override
  void dispose() {
    _m.dispose();
    _v.dispose();
    _h.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final m = _parse(_m);
    final v = _parse(_v);
    final h = _parse(_h);
    const g = 9.8;
    final ek = (m != null && v != null) ? 0.5 * m * v * v : null;
    final ep = (m != null && h != null) ? m * g * h : null;
    final total = (ek != null && ep != null) ? ek + ep : null;
    return _ToolCard(
      title: '机械能计算',
      subtitle: '动能、重力势能与机械能总量',
      icon: Icons.bolt_rounded,
      color: const Color(0xFFB388FF),
      formula: 'Ek = ½mv²,  Ep = mgh,  E = Ek + Ep',
      inputs: [
        _NumField(
          controller: _m,
          label: '质量 m',
          unit: 'kg',
          onChanged: (_) => setState(() {}),
        ),
        _NumField(
          controller: _v,
          label: '速度 v',
          unit: 'm/s',
          onChanged: (_) => setState(() {}),
        ),
        _NumField(
          controller: _h,
          label: '高度 h',
          unit: 'm',
          onChanged: (_) => setState(() {}),
        ),
      ],
      results: [
        (label: '动能 Ek', value: ek == null ? '—' : '${_fmt(ek)} J'),
        (label: '重力势能 Ep', value: ep == null ? '—' : '${_fmt(ep)} J'),
        (label: '机械能 E', value: total == null ? '—' : '${_fmt(total)} J'),
      ],
    );
  }
}
