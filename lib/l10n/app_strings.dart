import '../app_info.dart';
import '../data/experiment.dart';
import 'app_language.dart';

/// 应用界面文案（按语言切换）。
class AppStrings {
  const AppStrings(this.language);

  final AppLanguage language;

  String _s(String key) =>
      _tables[language]?[key] ?? _tables[AppLanguage.zhHans]![key] ?? key;

  // ---------------------------------------------------------------- 通用
  String get appTitle => _s('appTitle');
  String get appTagline => _s('appTagline');
  String get navExperiments => _s('navExperiments');
  String get navTools => _s('navTools');
  String get navFavorites => _s('navFavorites');
  String get navSettings => _s('navSettings');

  // ---------------------------------------------------------------- 托盘
  String get trayVersion => '${_s('appTitle')} v$kAppVersion';
  String get trayShow => _s('trayShow');
  String get trayLanguage => _s('trayLanguage');
  String get trayAppearance => _s('trayAppearance');
  String get themeSystem => _s('themeSystem');
  String get themeLight => _s('themeLight');
  String get themeDark => _s('themeDark');
  String get trayExit => _s('trayExit');

  // ---------------------------------------------------------------- 实验库
  String get sidebarFooter => _s('sidebarFooter');
  String experimentCount(int count) =>
      _s('experimentCount').replaceAll('{n}', '$count');
  String get searchHint => _s('searchHint');
  String get all => _s('all');
  String get recentExperiments => _s('recentExperiments');
  String get noMatchingExperiments => _s('noMatchingExperiments');

  String categoryLabel(ExperimentCategory category) => switch (category) {
    ExperimentCategory.mechanics => _s('catMechanics'),
    ExperimentCategory.electromagnetism => _s('catElectromagnetism'),
    ExperimentCategory.circuits => _s('catCircuits'),
    ExperimentCategory.optics => _s('catOptics'),
    ExperimentCategory.thermal => _s('catThermal'),
    ExperimentCategory.waves => _s('catWaves'),
    ExperimentCategory.micro => _s('catMicro'),
  };

  // ---------------------------------------------------------------- 收藏
  String get favoritesTitle => _s('favoritesTitle');
  String get favoritesSubtitle => _s('favoritesSubtitle');
  String get favoritesEmptyTitle => _s('favoritesEmptyTitle');
  String get favoritesEmptyDesc => _s('favoritesEmptyDesc');
  String get favoritesBrowse => _s('favoritesBrowse');

  // ---------------------------------------------------------------- 计算工具
  String get toolsTitle => _s('toolsTitle');
  String get toolsSubtitle => _s('toolsSubtitle');
  String get inputValueHint => _s('inputValueHint');
  String get toolFallTitle => _s('toolFallTitle');
  String get toolFallSubtitle => _s('toolFallSubtitle');
  String get labelHeightH => _s('labelHeightH');
  String get labelGravityG => _s('labelGravityG');
  String get resultTimeT => _s('resultTimeT');
  String get resultImpactV => _s('resultImpactV');
  String get toolOhmTitle => _s('toolOhmTitle');
  String get toolOhmSubtitle => _s('toolOhmSubtitle');
  String get labelVoltageU => _s('labelVoltageU');
  String get labelResistanceR => _s('labelResistanceR');
  String get resultCurrentI => _s('resultCurrentI');
  String get resultPowerP => _s('resultPowerP');
  String get toolLensTitle => _s('toolLensTitle');
  String get toolLensSubtitle => _s('toolLensSubtitle');
  String get labelObjectU => _s('labelObjectU');
  String get labelFocalF => _s('labelFocalF');
  String get resultImageV => _s('resultImageV');
  String get resultMagnificationM => _s('resultMagnificationM');
  String get resultImageNature => _s('resultImageNature');
  String get unitTimes => _s('unitTimes');
  String get lensNoImage => _s('lensNoImage');
  String get lensRealImage => _s('lensRealImage');
  String get lensVirtualImage => _s('lensVirtualImage');
  String get toolEnergyTitle => _s('toolEnergyTitle');
  String get toolEnergySubtitle => _s('toolEnergySubtitle');
  String get labelMassM => _s('labelMassM');
  String get labelSpeedV => _s('labelSpeedV');
  String get labelHeight => _s('labelHeight');
  String get resultKineticEk => _s('resultKineticEk');
  String get resultPotentialEp => _s('resultPotentialEp');
  String get resultTotalE => _s('resultTotalE');

  // ---------------------------------------------------------------- 实验详情
  String get detailFormula => _s('detailFormula');
  String get detailReadout => _s('detailReadout');
  String get liveUpdating => _s('liveUpdating');
  String get waitingScene => _s('waitingScene');
  String get detailParams => _s('detailParams');
  String get restoreDefault => _s('restoreDefault');
  String get fixedParam => _s('fixedParam');
  String get detailSteps => _s('detailSteps');
  String get detailTags => _s('detailTags');
  String get back => _s('back');
  String get unfavorite => _s('unfavorite');
  String get favorite => _s('favorite');
  String get detailSubtitleSuffix => _s('detailSubtitleSuffix');
  String get sceneReady => _s('sceneReady');
  String get scene3d => _s('scene3d');
  String get sceneControlsHint => _s('sceneControlsHint');
  String get pause => _s('pause');
  String get play => _s('play');
  String get reset => _s('reset');
  List<String> get defaultSteps => [_s('step1'), _s('step2'), _s('step3')];

  // ---------------------------------------------------------------- 场景占位
  String get stubTitle => _s('stubTitle');
  String stubDesc(String scene) => _s('stubDesc').replaceAll('{scene}', scene);

  // ---------------------------------------------------------------- 设置
  String get settingsSubtitle => _s('settingsSubtitle');
  String get settingsLanguage => _s('settingsLanguage');
  String get settingsAppearance => _s('settingsAppearance');
  String get settingsLocalData => _s('settingsLocalData');
  String get settingsAbout => _s('settingsAbout');
  String get clearDialogTitle => _s('clearDialogTitle');
  String get clearDialogContent => _s('clearDialogContent');
  String get cancel => _s('cancel');
  String get confirmClear => _s('confirmClear');
  String get cleared => _s('cleared');
  String get themeSystemTitle => _s('themeSystemTitle');
  String get themeSystemDesc => _s('themeSystemDesc');
  String get themeLightTitle => _s('themeLightTitle');
  String get themeLightDesc => _s('themeLightDesc');
  String get themeDarkTitle => _s('themeDarkTitle');
  String get themeDarkDesc => _s('themeDarkDesc');
  String get statFavorites => _s('statFavorites');
  String get statRecent => _s('statRecent');
  String get statDrafts => _s('statDrafts');
  String get localDataNote => _s('localDataNote');
  String get clearData => _s('clearData');
  String get aboutVersion => _s('aboutVersion').replaceAll('{v}', kAppVersion);
  String get aboutDescription => _s('aboutDescription');
  String get visitLibrary => _s('visitLibrary');

  static const Map<AppLanguage, Map<String, String>> _tables = {
    AppLanguage.zhHans: {
      'appTitle': '物理助手',
      'appTagline': '118 组 3D 交互实验 · 力学 · 电磁 · 光学 · 热学',
      'navExperiments': '实验',
      'navTools': '工具',
      'navFavorites': '收藏',
      'navSettings': '设置',
      'trayShow': '显示主窗口',
      'trayLanguage': '界面语言',
      'trayAppearance': '系统外观',
      'themeSystem': '跟随系统',
      'themeLight': '浅色',
      'themeDark': '深色',
      'trayExit': '退出',
      'sidebarFooter': '118 组实验 · 离线可用',
      'experimentCount': '共 {n} 组 3D 交互实验 · 拖动调节参数，实时观察现象与读数',
      'searchHint': '搜索实验、公式或知识点',
      'all': '全部',
      'recentExperiments': '最近实验',
      'noMatchingExperiments': '没有找到匹配的实验',
      'catMechanics': '力学',
      'catElectromagnetism': '电磁学',
      'catCircuits': '电路',
      'catOptics': '光学',
      'catThermal': '热学',
      'catWaves': '声与波',
      'catMicro': '微观世界',
      'favoritesTitle': '我的收藏',
      'favoritesSubtitle': '收藏的实验会保存在本地，下次打开可直接进入',
      'favoritesEmptyTitle': '还没有收藏任何实验',
      'favoritesEmptyDesc': '在实验卡片或详情页点击星标即可收藏',
      'favoritesBrowse': '去实验库看看',
      'toolsTitle': '物理计算工具',
      'toolsSubtitle': '输入已知量即时得到结果，用于备课、讲题与课堂速算',
      'inputValueHint': '输入数值',
      'toolFallTitle': '自由落体计算',
      'toolFallSubtitle': '由下落高度求时间与末速度',
      'labelHeightH': '下落高度 h',
      'labelGravityG': '重力加速度 g',
      'resultTimeT': '下落时间 t',
      'resultImpactV': '落地速度 v',
      'toolOhmTitle': '欧姆定律计算',
      'toolOhmSubtitle': '由电压与电阻求电流和功率',
      'labelVoltageU': '电压 U',
      'labelResistanceR': '电阻 R',
      'resultCurrentI': '电流 I',
      'resultPowerP': '功率 P',
      'toolLensTitle': '凸透镜成像',
      'toolLensSubtitle': '由物距与焦距求像距和放大率',
      'labelObjectU': '物距 u',
      'labelFocalF': '焦距 f',
      'resultImageV': '像距 v',
      'resultMagnificationM': '放大率 m',
      'resultImageNature': '成像性质',
      'unitTimes': '倍',
      'lensNoImage': '不成像（光线平行射出）',
      'lensRealImage': '实像（倒立）',
      'lensVirtualImage': '虚像（正立放大）',
      'toolEnergyTitle': '机械能计算',
      'toolEnergySubtitle': '动能、重力势能与机械能总量',
      'labelMassM': '质量 m',
      'labelSpeedV': '速度 v',
      'labelHeight': '高度 h',
      'resultKineticEk': '动能 Ek',
      'resultPotentialEp': '重力势能 Ep',
      'resultTotalE': '机械能 E',
      'detailFormula': '核心公式',
      'detailReadout': '实时数据',
      'liveUpdating': '实时更新',
      'waitingScene': '等待场景',
      'detailParams': '参数调节',
      'restoreDefault': '恢复默认',
      'fixedParam': '该参数为固定值',
      'detailSteps': '实验步骤',
      'detailTags': '知识点',
      'back': '返回',
      'unfavorite': '取消收藏',
      'favorite': '收藏',
      'detailSubtitleSuffix': ' · 3D 交互实验',
      'sceneReady': '3D 场景已就绪',
      'scene3d': '3D 场景',
      'sceneControlsHint': '拖动旋转 · 滚轮缩放 · 右键平移',
      'pause': '暂停',
      'play': '播放',
      'reset': '重置',
      'step1': '观察 3D 实验装置与初始状态，拖动鼠标可旋转 / 缩放视角。',
      'step2': '调节右侧参数滑块，观察现象变化并读取实时数据。',
      'step3': '对照公式与原理归纳规律，点击重置可恢复初始条件。',
      'stubTitle': '3D 实验场景',
      'stubDesc': '当前平台暂不支持内嵌 three.js 视图\n请在 Web 端打开以查看完整交互 3D 场景（{scene}）',
      'settingsSubtitle': '外观主题与本地数据管理',
      'settingsLanguage': '界面语言',
      'settingsAppearance': '外观主题',
      'settingsLocalData': '本地数据',
      'settingsAbout': '关于',
      'clearDialogTitle': '清空本地数据？',
      'clearDialogContent': '将清除全部收藏、最近实验与参数调节草稿，此操作不可撤销。',
      'cancel': '取消',
      'confirmClear': '确认清空',
      'cleared': '本地数据已清空',
      'themeSystemTitle': '跟随系统',
      'themeSystemDesc': '自动适配系统外观',
      'themeLightTitle': '浅色主题',
      'themeLightDesc': '明亮白底，适合白天',
      'themeDarkTitle': '深色主题',
      'themeDarkDesc': '深蓝背景，适合演示',
      'statFavorites': '收藏实验',
      'statRecent': '最近打开',
      'statDrafts': '参数草稿',
      'localDataNote': '收藏、浏览记录与每次调节的滑杆位置都保存在本机，不会上传。',
      'clearData': '清空数据',
      'aboutVersion': '版本 v{v} · 118 组 3D 实验 · Flutter + three.js',
      'aboutDescription': '覆盖力学、电磁学、电路、光学、热学、声与波、微观世界七大板块，全部场景采用 three.js 实时渲染，支持离线运行。所有参数与读数均由物理模型实时计算。',
      'visitLibrary': '访问 gaokao123.top 实验库',
    },
    AppLanguage.zhHant: {
      'appTitle': '物理助手',
      'appTagline': '118 組 3D 互動實驗 · 力學 · 電磁 · 光學 · 熱學',
      'navExperiments': '實驗',
      'navTools': '工具',
      'navFavorites': '收藏',
      'navSettings': '設定',
      'trayShow': '顯示主視窗',
      'trayLanguage': '介面語言',
      'trayAppearance': '系統外觀',
      'themeSystem': '跟隨系統',
      'themeLight': '淺色',
      'themeDark': '深色',
      'trayExit': '結束',
      'sidebarFooter': '118 組實驗 · 離線可用',
      'experimentCount': '共 {n} 組 3D 互動實驗 · 拖動調節參數，即時觀察現象與讀數',
      'searchHint': '搜尋實驗、公式或知識點',
      'all': '全部',
      'recentExperiments': '最近實驗',
      'noMatchingExperiments': '沒有找到符合的實驗',
      'catMechanics': '力學',
      'catElectromagnetism': '電磁學',
      'catCircuits': '電路',
      'catOptics': '光學',
      'catThermal': '熱學',
      'catWaves': '聲與波',
      'catMicro': '微觀世界',
      'favoritesTitle': '我的收藏',
      'favoritesSubtitle': '收藏的實驗會儲存在本機，下次開啟可直接進入',
      'favoritesEmptyTitle': '還沒有收藏任何實驗',
      'favoritesEmptyDesc': '在實驗卡片或詳情頁點擊星標即可收藏',
      'favoritesBrowse': '去實驗庫看看',
      'toolsTitle': '物理計算工具',
      'toolsSubtitle': '輸入已知量即時得到結果，用於備課、講題與課堂速算',
      'inputValueHint': '輸入數值',
      'toolFallTitle': '自由落體計算',
      'toolFallSubtitle': '由落下高度求時間與末速度',
      'labelHeightH': '下落高度 h',
      'labelGravityG': '重力加速度 g',
      'resultTimeT': '下落時間 t',
      'resultImpactV': '落地速度 v',
      'toolOhmTitle': '歐姆定律計算',
      'toolOhmSubtitle': '由電壓與電阻求電流與功率',
      'labelVoltageU': '電壓 U',
      'labelResistanceR': '電阻 R',
      'resultCurrentI': '電流 I',
      'resultPowerP': '功率 P',
      'toolLensTitle': '凸透鏡成像',
      'toolLensSubtitle': '由物距與焦距求像距與放大率',
      'labelObjectU': '物距 u',
      'labelFocalF': '焦距 f',
      'resultImageV': '像距 v',
      'resultMagnificationM': '放大率 m',
      'resultImageNature': '成像性質',
      'unitTimes': '倍',
      'lensNoImage': '不成像（光線平行射出）',
      'lensRealImage': '實像（倒立）',
      'lensVirtualImage': '虛像（正立放大）',
      'toolEnergyTitle': '機械能計算',
      'toolEnergySubtitle': '動能、重力位能與機械能總量',
      'labelMassM': '質量 m',
      'labelSpeedV': '速度 v',
      'labelHeight': '高度 h',
      'resultKineticEk': '動能 Ek',
      'resultPotentialEp': '重力位能 Ep',
      'resultTotalE': '機械能 E',
      'detailFormula': '核心公式',
      'detailReadout': '即時數據',
      'liveUpdating': '即時更新',
      'waitingScene': '等待場景',
      'detailParams': '參數調節',
      'restoreDefault': '恢復預設',
      'fixedParam': '此參數為固定值',
      'detailSteps': '實驗步驟',
      'detailTags': '知識點',
      'back': '返回',
      'unfavorite': '取消收藏',
      'favorite': '收藏',
      'detailSubtitleSuffix': ' · 3D 互動實驗',
      'sceneReady': '3D 場景已就緒',
      'scene3d': '3D 場景',
      'sceneControlsHint': '拖動旋轉 · 滾輪縮放 · 右鍵平移',
      'pause': '暫停',
      'play': '播放',
      'reset': '重設',
      'step1': '觀察 3D 實驗裝置與初始狀態，拖動滑鼠可旋轉 / 縮放視角。',
      'step2': '調節右側參數滑桿，觀察現象變化並讀取即時數據。',
      'step3': '對照公式與原理歸納規律，點擊重置可恢復初始條件。',
      'stubTitle': '3D 實驗場景',
      'stubDesc': '目前平台暫不支援內嵌 three.js 檢視\n請在 Web 端開啟以查看完整互動 3D 場景（{scene}）',
      'settingsSubtitle': '外觀主題與本機資料管理',
      'settingsLanguage': '介面語言',
      'settingsAppearance': '外觀主題',
      'settingsLocalData': '本機資料',
      'settingsAbout': '關於',
      'clearDialogTitle': '清空本機資料？',
      'clearDialogContent': '將清除全部收藏、最近實驗與參數調節草稿，此操作無法復原。',
      'cancel': '取消',
      'confirmClear': '確認清空',
      'cleared': '本機資料已清空',
      'themeSystemTitle': '跟隨系統',
      'themeSystemDesc': '自動配合系統外觀',
      'themeLightTitle': '淺色主題',
      'themeLightDesc': '明亮白底，適合白天',
      'themeDarkTitle': '深色主題',
      'themeDarkDesc': '深藍背景，適合演示',
      'statFavorites': '收藏實驗',
      'statRecent': '最近開啟',
      'statDrafts': '參數草稿',
      'localDataNote': '收藏、瀏覽記錄與每次調節的滑桿位置都儲存在本機，不會上傳。',
      'clearData': '清空資料',
      'aboutVersion': '版本 v{v} · 118 組 3D 實驗 · Flutter + three.js',
      'aboutDescription': '涵蓋力學、電磁學、電路、光學、熱學、聲與波、微觀世界七大板塊，全部場景採用 three.js 即時渲染，支援離線執行。所有參數與讀數均由物理模型即時計算。',
      'visitLibrary': '前往 gaokao123.top 實驗庫',
    },
    AppLanguage.en: {
      'appTitle': 'Physics Assistant',
      'appTagline':
          '118 interactive 3D experiments · Mechanics · EM · Optics · Thermal',
      'navExperiments': 'Experiments',
      'navTools': 'Tools',
      'navFavorites': 'Favorites',
      'navSettings': 'Settings',
      'trayShow': 'Show Window',
      'trayLanguage': 'Language',
      'trayAppearance': 'Appearance',
      'themeSystem': 'System',
      'themeLight': 'Light',
      'themeDark': 'Dark',
      'trayExit': 'Quit',
      'sidebarFooter': '118 experiments · offline ready',
      'experimentCount': '{n} interactive 3D experiments · Drag sliders to observe results live',
      'searchHint': 'Search experiments, formulas or topics',
      'all': 'All',
      'recentExperiments': 'Recent',
      'noMatchingExperiments': 'No matching experiments',
      'catMechanics': 'Mechanics',
      'catElectromagnetism': 'Electromagnetism',
      'catCircuits': 'Circuits',
      'catOptics': 'Optics',
      'catThermal': 'Thermal',
      'catWaves': 'Sound & Waves',
      'catMicro': 'Microscopic World',
      'favoritesTitle': 'My Favorites',
      'favoritesSubtitle': 'Saved locally for quick access next time',
      'favoritesEmptyTitle': 'No favorites yet',
      'favoritesEmptyDesc': 'Tap the star on a card or detail page to save one',
      'favoritesBrowse': 'Browse experiments',
      'toolsTitle': 'Physics Calculators',
      'toolsSubtitle': 'Enter known values for instant results—great for lessons and quick checks',
      'inputValueHint': 'Enter value',
      'toolFallTitle': 'Free Fall',
      'toolFallSubtitle': 'Time and final speed from drop height',
      'labelHeightH': 'Drop height h',
      'labelGravityG': 'Gravity g',
      'resultTimeT': 'Time t',
      'resultImpactV': 'Impact speed v',
      'toolOhmTitle': "Ohm's Law",
      'toolOhmSubtitle': 'Current and power from voltage and resistance',
      'labelVoltageU': 'Voltage U',
      'labelResistanceR': 'Resistance R',
      'resultCurrentI': 'Current I',
      'resultPowerP': 'Power P',
      'toolLensTitle': 'Convex Lens Imaging',
      'toolLensSubtitle': 'Image distance and magnification from object distance and focal length',
      'labelObjectU': 'Object distance u',
      'labelFocalF': 'Focal length f',
      'resultImageV': 'Image distance v',
      'resultMagnificationM': 'Magnification m',
      'resultImageNature': 'Image nature',
      'unitTimes': '×',
      'lensNoImage': 'No image (rays emerge parallel)',
      'lensRealImage': 'Real image (inverted)',
      'lensVirtualImage': 'Virtual image (upright, magnified)',
      'toolEnergyTitle': 'Mechanical Energy',
      'toolEnergySubtitle': 'Kinetic, gravitational potential and total energy',
      'labelMassM': 'Mass m',
      'labelSpeedV': 'Speed v',
      'labelHeight': 'Height h',
      'resultKineticEk': 'Kinetic energy Ek',
      'resultPotentialEp': 'Potential energy Ep',
      'resultTotalE': 'Total energy E',
      'detailFormula': 'Key Formula',
      'detailReadout': 'Live Data',
      'liveUpdating': 'Live',
      'waitingScene': 'Waiting for scene',
      'detailParams': 'Parameters',
      'restoreDefault': 'Restore defaults',
      'fixedParam': 'This parameter is fixed',
      'detailSteps': 'Steps',
      'detailTags': 'Key Concepts',
      'back': 'Back',
      'unfavorite': 'Remove favorite',
      'favorite': 'Add to favorites',
      'detailSubtitleSuffix': ' · 3D interactive experiment',
      'sceneReady': '3D scene ready',
      'scene3d': '3D scene',
      'sceneControlsHint':
          'Drag to rotate · Scroll to zoom · Right-drag to pan',
      'pause': 'Pause',
      'play': 'Play',
      'reset': 'Reset',
      'step1': 'Observe the 3D apparatus and initial state; drag to rotate or zoom the view.',
      'step2': 'Adjust the sliders on the right and read the live data as the scene changes.',
      'step3': 'Compare with the formula to summarize the pattern; press Reset to restore initial conditions.',
      'stubTitle': '3D Experiment Scene',
      'stubDesc': 'Embedded three.js view is not supported on this platform\nOpen the web version for the full interactive 3D scene ({scene})',
      'settingsSubtitle': 'Appearance, language and local data',
      'settingsLanguage': 'Interface Language',
      'settingsAppearance': 'Appearance',
      'settingsLocalData': 'Local Data',
      'settingsAbout': 'About',
      'clearDialogTitle': 'Clear local data?',
      'clearDialogContent': 'This will remove all favorites, recent experiments and saved parameter drafts. This cannot be undone.',
      'cancel': 'Cancel',
      'confirmClear': 'Clear',
      'cleared': 'Local data cleared',
      'themeSystemTitle': 'System',
      'themeSystemDesc': 'Follows the system appearance',
      'themeLightTitle': 'Light',
      'themeLightDesc': 'Bright background for daytime',
      'themeDarkTitle': 'Dark',
      'themeDarkDesc': 'Deep blue background for presentations',
      'statFavorites': 'Favorites',
      'statRecent': 'Recent',
      'statDrafts': 'Drafts',
      'localDataNote': 'Favorites, history and slider positions are stored on this device only.',
      'clearData': 'Clear data',
      'aboutVersion': 'Version v{v} · 118 3D experiments · Flutter + three.js',
      'aboutDescription': 'Covers seven areas—mechanics, electromagnetism, circuits, optics, thermal, sound & waves and the microscopic world—all rendered live with three.js and runnable offline. Every parameter and readout is computed from physical models in real time.',
      'visitLibrary': 'Visit gaokao123.top library',
    },
    AppLanguage.ja: {
      'appTitle': '物理アシスタント',
      'appTagline': '118 の 3D インタラクティブ実験 · 力学 · 電磁 · 光学 · 熱学',
      'navExperiments': '実験',
      'navTools': 'ツール',
      'navFavorites': 'お気に入り',
      'navSettings': '設定',
      'trayShow': 'メインウィンドウを表示',
      'trayLanguage': '言語',
      'trayAppearance': '外観',
      'themeSystem': 'システムに従う',
      'themeLight': 'ライト',
      'themeDark': 'ダーク',
      'trayExit': '終了',
      'sidebarFooter': '118 の実験 · オフライン対応',
      'experimentCount': '全 {n} 件の 3D 実験 · スライダーで調整し、現象と数値をリアルタイム観察',
      'searchHint': '実験・公式・知識を検索',
      'all': 'すべて',
      'recentExperiments': '最近の実験',
      'noMatchingExperiments': '一致する実験が見つかりません',
      'catMechanics': '力学',
      'catElectromagnetism': '電磁気学',
      'catCircuits': '回路',
      'catOptics': '光学',
      'catThermal': '熱学',
      'catWaves': '音と波',
      'catMicro': 'ミクロの世界',
      'favoritesTitle': 'お気に入り',
      'favoritesSubtitle': 'お気に入りは端末に保存され、次回すぐに開けます',
      'favoritesEmptyTitle': 'お気に入りはまだありません',
      'favoritesEmptyDesc': 'カードや詳細ページの星をタップしてお気に入り登録',
      'favoritesBrowse': '実験を探す',
      'toolsTitle': '物理計算ツール',
      'toolsSubtitle': '既知の値を入力すると即座に計算。授業準備や解説に便利',
      'inputValueHint': '数値を入力',
      'toolFallTitle': '自由落下の計算',
      'toolFallSubtitle': '落下高さから時間と落下速度を求める',
      'labelHeightH': '落下高さ h',
      'labelGravityG': '重力加速度 g',
      'resultTimeT': '落下時間 t',
      'resultImpactV': '着地速度 v',
      'toolOhmTitle': 'オームの法則',
      'toolOhmSubtitle': '電圧と抵抗から電流と電力を求める',
      'labelVoltageU': '電圧 U',
      'labelResistanceR': '抵抗 R',
      'resultCurrentI': '電流 I',
      'resultPowerP': '電力 P',
      'toolLensTitle': '凸レンズの結像',
      'toolLensSubtitle': '物体距離と焦点距離から像距離と倍率を求める',
      'labelObjectU': '物体距離 u',
      'labelFocalF': '焦点距離 f',
      'resultImageV': '像距離 v',
      'resultMagnificationM': '倍率 m',
      'resultImageNature': '像の性質',
      'unitTimes': '倍',
      'lensNoImage': '像を結ばない（光線は平行に出る）',
      'lensRealImage': '実像（倒立）',
      'lensVirtualImage': '虚像（正立拡大）',
      'toolEnergyTitle': '力学的エネルギーの計算',
      'toolEnergySubtitle': '運動・位置・力学的エネルギーの合計',
      'labelMassM': '質量 m',
      'labelSpeedV': '速度 v',
      'labelHeight': '高さ h',
      'resultKineticEk': '運動エネルギー Ek',
      'resultPotentialEp': '位置エネルギー Ep',
      'resultTotalE': '力学的エネルギー E',
      'detailFormula': '主要公式',
      'detailReadout': 'リアルタイムデータ',
      'liveUpdating': '更新中',
      'waitingScene': 'シーン待機中',
      'detailParams': 'パラメータ調整',
      'restoreDefault': '初期値に戻す',
      'fixedParam': 'このパラメータは固定値です',
      'detailSteps': '実験手順',
      'detailTags': 'ポイント',
      'back': '戻る',
      'unfavorite': 'お気に入り解除',
      'favorite': 'お気に入り登録',
      'detailSubtitleSuffix': ' · 3D インタラクティブ実験',
      'sceneReady': '3D シーン準備完了',
      'scene3d': '3D シーン',
      'sceneControlsHint': 'ドラッグで回転 · ホイールでズーム · 右ドラッグで移動',
      'pause': '一時停止',
      'play': '再生',
      'reset': 'リセット',
      'step1': '3D 装置と初期状態を観察します。ドラッグで回転、ホイールでズームできます。',
      'step2': '右側のスライダーを調整し、現象の変化とリアルタイムデータを読み取ります。',
      'step3': '公式と照らし合わせて法則をまとめ、リセットで初期条件に戻せます。',
      'stubTitle': '3D 実験シーン',
      'stubDesc':
          'このプラットフォームでは three.js ビューを埋め込めません\nWeb 版で完全な 3D シーンをご覧ください（{scene}）',
      'settingsSubtitle': '外観・言語・ローカルデータの管理',
      'settingsLanguage': '表示言語',
      'settingsAppearance': '外観テーマ',
      'settingsLocalData': 'ローカルデータ',
      'settingsAbout': 'このアプリについて',
      'clearDialogTitle': 'ローカルデータを消去しますか？',
      'clearDialogContent': 'お気に入り・最近の実験・パラメータの下書きをすべて削除します。元に戻せません。',
      'cancel': 'キャンセル',
      'confirmClear': '消去する',
      'cleared': 'ローカルデータを消去しました',
      'themeSystemTitle': 'システム',
      'themeSystemDesc': 'システムの外観に合わせる',
      'themeLightTitle': 'ライトテーマ',
      'themeLightDesc': '明るい白背景、昼間に最適',
      'themeDarkTitle': 'ダークテーマ',
      'themeDarkDesc': '濃紺の背景、演示に最適',
      'statFavorites': 'お気に入り',
      'statRecent': '最近',
      'statDrafts': '下書き',
      'localDataNote': 'お気に入り・履歴・スライダー位置は端末内にのみ保存され、送信されません。',
      'clearData': 'データを消去',
      'aboutVersion': 'バージョン v{v} · 118 の 3D 実験 · Flutter + three.js',
      'aboutDescription': '力学・電磁気学・回路・光学・熱学・音と波・ミクロの世界の 7 分野を収録。すべてのシーンは three.js でリアルタイム描画され、オフラインでも動作します。パラメータと数値は物理モデルにより即時計算されます。',
      'visitLibrary': 'gaokao123.top の実験ライブラリを開く',
    },
    AppLanguage.es: {
      'appTitle': 'Asistente de Física',
      'appTagline':
          '118 experimentos 3D interactivos · Mecánica · EM · Óptica · Térmica',
      'navExperiments': 'Experimentos',
      'navTools': 'Herramientas',
      'navFavorites': 'Favoritos',
      'navSettings': 'Ajustes',
      'trayShow': 'Mostrar ventana principal',
      'trayLanguage': 'Idioma',
      'trayAppearance': 'Apariencia',
      'themeSystem': 'Sistema',
      'themeLight': 'Claro',
      'themeDark': 'Oscuro',
      'trayExit': 'Salir',
      'sidebarFooter': '118 experimentos · sin conexión',
      'experimentCount': '{n} experimentos 3D interactivos · Ajusta los parámetros y observa en tiempo real',
      'searchHint': 'Buscar experimentos, fórmulas o conceptos',
      'all': 'Todos',
      'recentExperiments': 'Recientes',
      'noMatchingExperiments': 'No se encontraron experimentos',
      'catMechanics': 'Mecánica',
      'catElectromagnetism': 'Electromagnetismo',
      'catCircuits': 'Circuitos',
      'catOptics': 'Óptica',
      'catThermal': 'Térmica',
      'catWaves': 'Sonido y ondas',
      'catMicro': 'Mundo microscópico',
      'favoritesTitle': 'Mis favoritos',
      'favoritesSubtitle':
          'Los favoritos se guardan localmente para abrirlos después',
      'favoritesEmptyTitle': 'Aún no hay favoritos',
      'favoritesEmptyDesc':
          'Toca la estrella en una tarjeta o en el detalle para guardar',
      'favoritesBrowse': 'Explorar experimentos',
      'toolsTitle': 'Calculadoras de física',
      'toolsSubtitle':
          'Introduce los valores conocidos para obtener resultados al instante',
      'inputValueHint': 'Introduce un valor',
      'toolFallTitle': 'Caída libre',
      'toolFallSubtitle': 'Tiempo y velocidad final a partir de la altura',
      'labelHeightH': 'Altura de caída h',
      'labelGravityG': 'Gravedad g',
      'resultTimeT': 'Tiempo t',
      'resultImpactV': 'Velocidad final v',
      'toolOhmTitle': 'Ley de Ohm',
      'toolOhmSubtitle':
          'Corriente y potencia a partir de tensión y resistencia',
      'labelVoltageU': 'Tensión U',
      'labelResistanceR': 'Resistencia R',
      'resultCurrentI': 'Corriente I',
      'resultPowerP': 'Potencia P',
      'toolLensTitle': 'Imagen en lente convexa',
      'toolLensSubtitle':
          'Distancia de imagen y aumento a partir de la distancia y la focal',
      'labelObjectU': 'Distancia objeto u',
      'labelFocalF': 'Distancia focal f',
      'resultImageV': 'Distancia imagen v',
      'resultMagnificationM': 'Aumento m',
      'resultImageNature': 'Naturaleza de la imagen',
      'unitTimes': '×',
      'lensNoImage': 'Sin imagen (los rayos salen paralelos)',
      'lensRealImage': 'Imagen real (invertida)',
      'lensVirtualImage': 'Imagen virtual (derecha y aumentada)',
      'toolEnergyTitle': 'Energía mecánica',
      'toolEnergySubtitle': 'Energía cinética, potencial gravitatoria y total',
      'labelMassM': 'Masa m',
      'labelSpeedV': 'Velocidad v',
      'labelHeight': 'Altura h',
      'resultKineticEk': 'Energía cinética Ek',
      'resultPotentialEp': 'Energía potencial Ep',
      'resultTotalE': 'Energía total E',
      'detailFormula': 'Fórmula clave',
      'detailReadout': 'Datos en vivo',
      'liveUpdating': 'En vivo',
      'waitingScene': 'Esperando escena',
      'detailParams': 'Parámetros',
      'restoreDefault': 'Restablecer',
      'fixedParam': 'Este parámetro es fijo',
      'detailSteps': 'Procedimiento',
      'detailTags': 'Conceptos clave',
      'back': 'Volver',
      'unfavorite': 'Quitar de favoritos',
      'favorite': 'Añadir a favoritos',
      'detailSubtitleSuffix': ' · experimento 3D interactivo',
      'sceneReady': 'Escena 3D lista',
      'scene3d': 'Escena 3D',
      'sceneControlsHint':
          'Arrastra para girar · Rueda para zoom · Clic derecho para desplazar',
      'pause': 'Pausa',
      'play': 'Reproducir',
      'reset': 'Restablecer',
      'step1': 'Observa el montaje 3D y su estado inicial; arrastra para girar o hacer zoom.',
      'step2':
          'Ajusta los controles de la derecha y lee los datos en tiempo real.',
      'step3': 'Compara con la fórmula para deducir la ley; pulsa Restablecer para volver al estado inicial.',
      'stubTitle': 'Escena del experimento 3D',
      'stubDesc': 'Esta plataforma no admite la vista three.js integrada\nAbre la versión web para ver la escena 3D interactiva ({scene})',
      'settingsSubtitle': 'Apariencia, idioma y datos locales',
      'settingsLanguage': 'Idioma de la interfaz',
      'settingsAppearance': 'Apariencia',
      'settingsLocalData': 'Datos locales',
      'settingsAbout': 'Acerca de',
      'clearDialogTitle': '¿Borrar datos locales?',
      'clearDialogContent': 'Se eliminarán favoritos, experimentos recientes y borradores de parámetros. No se puede deshacer.',
      'cancel': 'Cancelar',
      'confirmClear': 'Borrar',
      'cleared': 'Datos locales borrados',
      'themeSystemTitle': 'Sistema',
      'themeSystemDesc': 'Se adapta a la apariencia del sistema',
      'themeLightTitle': 'Tema claro',
      'themeLightDesc': 'Fondo claro ideal de día',
      'themeDarkTitle': 'Tema oscuro',
      'themeDarkDesc': 'Fondo azul profundo ideal para presentar',
      'statFavorites': 'Favoritos',
      'statRecent': 'Recientes',
      'statDrafts': 'Borradores',
      'localDataNote': 'Favoritos, historial y posiciones de los controles se guardan solo en este dispositivo.',
      'clearData': 'Borrar datos',
      'aboutVersion': 'Versión v{v} · 118 experimentos 3D · Flutter + three.js',
      'aboutDescription': 'Cubre siete áreas—mecánica, electromagnetismo, circuitos, óptica, térmica, sonido y ondas y mundo microscópico—con escenas renderizadas en tiempo real con three.js y funcionamiento sin conexión. Todos los parámetros y lecturas se calculan con modelos físicos.',
      'visitLibrary': 'Visitar la biblioteca gaokao123.top',
    },
  };
}
