import 'package:material_ui/material_ui.dart';

import 'app.dart';
import 'state/settings_controller.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final query = Uri.base.queryParameters;
  final page = query['page'];
  runApp(
    PhysicsApp(
      settings: SettingsController(
        themeMode: AppThemeMode.fromCode(query['theme']) ?? AppThemeMode.system,
      ),
      initialTab: switch (page) {
        'tools' => 1,
        'favorites' => 2,
        'settings' => 3,
        _ => 0,
      },
      initialExperiment: query['experiment'],
    ),
  );
}
