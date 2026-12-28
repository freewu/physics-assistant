import 'experiment.dart';

/// 微观世界 · 6 组
final List<ExperimentInfo> kMicroExperiments = [
  ExperimentInfo(
    id: 'molecular_gaps',
    title: '006 分子间隙与分子作用力',
    category: ExperimentCategory.micro,
    scene: 'molecules',
    description: '水和酒精混合后总体积减小说明分子间有间隙；压缩与拉伸弹簧模型体会分子引力与斥力。',
    formula: 'F引 与 F斥 随距离变化，r₀ 时合力为零',
    params: [
      pi('temp', '温度', 20, 200, 60, '°C'),
      pi('volume', '压缩程度', 0, 100, 30, '%'),
    ],
    readouts: [
      rd('spacing', '分子平均间距', 'nm', 3),
      rd('force', '分子间作用力', '×10⁻¹² N', 2),
      rd('state', '作用力表现'),
    ],
    tags: ['分子动理论', '分子间隙'],
  ),
  ExperimentInfo(
    id: 'rutherford_scattering',
    title: '卢瑟福 α 粒子散射',
    category: ExperimentCategory.micro,
    scene: 'rutherford',
    description: 'α 粒子轰击金箔，绝大多数沿原方向前进，少数发生大角度偏转，说明原子核很小且集中了几乎全部质量。',
    formula: 'b = kqQ/(2E) · cot(θ/2)',
    params: [
      pa('energy', 'α 粒子能量', 1, 10, 0.5, 5, 'MeV'),
      pa('nuclei', '观察厚度', 1, 20, 5, 8, '层'),
    ],
    readouts: [
      rd('deflect', '大角度偏转比例', '%', 2),
      rd('closest', '最近距离', 'fm', 1),
      rd('state', '散射现象'),
    ],
    tags: ['α粒子散射', '原子核'],
  ),
  ExperimentInfo(
    id: 'oil_film',
    title: '108 油膜法估测分子大小',
    category: ExperimentCategory.micro,
    scene: 'oilFilm',
    description: '将一滴油酸酒精溶液滴在水面上形成单分子油膜，测出油膜面积后估算油酸分子直径。',
    formula: 'd = V/S',
    params: [
      pa('drop', '一滴溶液中油酸体积', 0.5, 10, 0.5, 2, '×10⁻³ mL'),
      pa('area', '油膜面积', 100, 2000, 50, 500, 'cm²'),
    ],
    readouts: [
      rd('d', '分子直径', '×10⁻¹⁰ m', 2),
      rd('area', '油膜面积', 'cm²', 0),
      rd('count', '分子个数估算', '×10²¹', 2),
    ],
    tags: ['油膜法', '分子大小'],
  ),
  ExperimentInfo(
    id: 'photoelectric_effect',
    title: '光电效应与截止电压',
    category: ExperimentCategory.micro,
    scene: 'photoelectric',
    description: '光照到金属表面逸出光电子，改变光的频率与电压，观察饱和电流和遏止电压。',
    formula: 'Eₖm = hν - W₀ = eU_c',
    params: [
      pi('wavelength', '入射光波长', 200, 800, 400, 'nm'),
      pa('voltage', '所加电压', -5, 5, 0.1, 1.0, 'V'),
      pi('metal', '金属(0钠 1钾 2锌)', 0, 2, 0),
    ],
    readouts: [
      rd('Ek', '光电子最大初动能', 'eV', 2),
      rd('stopV', '遏止电压', 'V', 2),
      rd('current', '光电流', 'mA', 3),
      rd('state', '是否发生光电效应'),
    ],
    tags: ['光电效应', '截止电压'],
  ),
  ExperimentInfo(
    id: 'brownian_motion',
    title: '布朗运动与扩散',
    category: ExperimentCategory.micro,
    scene: 'brownian',
    description: '显微镜下观察花粉微粒的无规则运动，温度越高运动越剧烈，间接反映液体分子的无规则运动。',
    formula: '扩散速率随温度升高而增大',
    params: [
      pa('temp', '温度', 20, 100, 1, 40, '°C'),
      pi('particles', '微粒数', 10, 80, 40),
    ],
    readouts: [
      rd('speed', '平均速率', 'μm/s', 2),
      rd('displacement', '平均位移', 'μm', 1),
      rd('state', '运动特征'),
    ],
    tags: ['布朗运动', '扩散'],
  ),
  ExperimentInfo(
    id: 'nuclear_radiation',
    title: 'αβγ 射线与核衰变',
    category: ExperimentCategory.micro,
    scene: 'nuclear',
    description: '观察 α、β、γ 三种射线在电场中的偏转及穿透能力差异，了解半衰期与核衰变规律。',
    formula: 'N = N₀(1/2)^(t/T)，E = mc²',
    params: [
      pi('kind', '射线(0 α 1 β 2 γ)', 0, 2, 1),
      pi('thickness', '吸收层厚度', 0, 5, 1),
      pi('field', '偏转电场', 0, 100, 50, '%'),
    ],
    readouts: [
      rd('penetration', '穿透能力', '', 2),
      rd('ionize', '电离能力', '', 2),
      rd('deflect', '电场偏转方向'),
    ],
    tags: ['射线', '核衰变'],
  ),
];
