import 'package:flutter/widgets.dart';

/// 配色版本号，每次切换自增，用于让已压栈的页面重建。
final ValueNotifier<int> appAppearanceRevision = ValueNotifier<int>(0);

/// 让页面在切主题后真正重建一次。
mixin AppAppearanceAware<T extends StatefulWidget> on State<T> {
  @override
  void initState() {
    super.initState();
    appAppearanceRevision.addListener(_onAppearanceChanged);
  }

  void _onAppearanceChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    appAppearanceRevision.removeListener(_onAppearanceChanged);
    super.dispose();
  }
}
