import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:physics_assistant/app.dart';

void main() {
  testWidgets('应用启动展示实验库', (WidgetTester tester) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const PhysicsApp());
    await tester.pump();

    expect(find.text('物理助手'), findsWidgets);
    expect(find.text('实验'), findsWidgets);
    expect(find.textContaining('共 118 组'), findsOneWidget);
  });
}
