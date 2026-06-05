import { SampleTemplate, DetectionStandard } from './types';

export const COLORS = {
  primary: '#006b35',
  primaryContainer: '#008744',
  background: '#f7fafc',
  surface: '#ffffff',
  onSurface: '#181c1e',
  secondary: '#555f71',
  error: '#ba1a1a',
  accentGreen: '#70dc8f',
  accentLight: '#d9e5df',
};

export const MOCK_DETECTION_STANDARDS: DetectionStandard[] = [
  { id: 'DS-001', name: '钴含量 (Co)', standard: '> 20.5', unit: '%', method: 'ICP-OES', category: '化学指标', analysisCenter: '化学分析室', createdAt: '2023-10-01', resultType: 'number' },
  { id: 'DS-002', name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法', category: '化学指标', analysisCenter: '化学分析室', createdAt: '2023-10-01', resultType: 'number' },
  { id: 'DS-003', name: '锰含量 (Mn)', standard: '10.0 - 15.0', unit: '%', method: 'ICP-OES', category: '化学指标', analysisCenter: '化学分析室', createdAt: '2023-10-01', resultType: 'number' },
  { id: 'DS-004', name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休', category: '物理指标', analysisCenter: '物理检测室', createdAt: '2023-10-01', resultType: 'number' },
  { id: 'DS-005', name: '磁性异物', standard: '< 100', unit: 'ppb', method: 'ICP-MS', category: '磁异', analysisCenter: '磁力分析室', createdAt: '2023-10-01', resultType: 'number' },
  { id: 'DS-006', name: '氨氮检测', standard: '< 15', unit: 'mg/L', method: '分光光度法', category: '化学指标', analysisCenter: '环境监测中心', createdAt: '2023-10-01', resultType: 'number' },
];

export const MOCK_SAMPLES = [
  { 
    id: 'SMP-2405-001', 
    name: 'NCM811 前驱体', 
    workshop: 'A车间', 
    node: '制样室', 
    status: 'completed', 
    time: '2024-05-20 10:42', 
    priority: true, 
    productModel: 'NCM-811-V1', 
    creator: '张工',
    batchNumber: 'B20240520-001',
    items: [
      { name: '钴含量 (Co)', standard: '> 20.5', unit: '%', method: 'ICP-OES' },
      { name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法' },
      { name: '锰含量 (Mn)', standard: '10.0 - 15.0', unit: '%', method: 'ICP-OES' },
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休' },
    ]
  },
  { 
    id: 'SMP-2405-002', 
    name: 'Co3O4 结晶液', 
    workshop: 'B车间', 
    node: '收样台', 
    status: 'analyzing', 
    time: '2024-05-20 09:15', 
    productModel: 'LCO-V2', 
    creator: '李工',
    batchNumber: 'B20240520-002',
    items: [
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休' }
    ]
  },
  { 
    id: 'SMP-2404-099', 
    name: '废水氨氮样本', 
    workshop: 'C车间', 
    node: '分析室', 
    status: 'completed', 
    time: '2024-05-19 16:30', 
    productModel: 'WATER-GEN', 
    creator: '运维员',
    batchNumber: 'W20240519-099',
    items: [
      { name: '氨氮', standard: '< 15', unit: 'mg/L', method: '分光光度法' },
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休' }
    ]
  },
];

export const WORKSHOP_STATS = [
  { name: 'A车间 (冶炼)', value: 45, color: '#006b35' },
  { name: 'B车间 (提纯)', value: 30, color: '#70dc8f' },
  { name: 'C车间 (合成)', value: 25, color: '#d9e5df' },
];

export const TREND_DATA = [
  { name: '1日', value: 40 },
  { name: '5日', value: 65 },
  { name: '10日', value: 85 },
  { name: '15日', value: 70 },
  { name: '20日', value: 92 },
  { name: '今日', value: 95 },
];

export const MOCK_TEMPLATES: SampleTemplate[] = [
  {
    id: 'TPL-001',
    name: 'NCM811 前驱体中控分析模板',
    workshop: '前驱体合成一车间',
    productModels: ['NCM811-A', 'NCM811-B'],
    sampleModel: 'NCM-811-V1',
    sampleType: '中控样',
    createdAt: '2023-10-24 08:30',
    status: 'active',
    requireAudit: true,
    sortOrder: 10,
    items: [
      { name: '钴含量 (Co)', standard: '> 20.5', unit: '%', method: 'ICP-OES' },
      { name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法' },
    ]
  },
  {
    id: 'TPL-002',
    name: 'Co3O4 结晶母液分析模板',
    workshop: '材料结晶二车间',
    productModels: ['Co3O4-Std'],
    sampleModel: 'LCO-V2',
    sampleType: '半成品',
    createdAt: '2023-10-23 14:15',
    status: 'active',
    requireAudit: true,
    sortOrder: 20,
    items: [
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休' }
    ]
  },
  {
    id: 'TPL-003',
    name: '废水氨氮检测模板',
    workshop: '废液处理车间',
    productModels: ['Universal'],
    sampleModel: 'WATER-GEN',
    sampleType: '环保/废水样',
    createdAt: '2023-10-20 09:00',
    status: 'inactive',
    requireAudit: false,
    sortOrder: 30,
    items: [
      { name: '氨氮', standard: '< 15', unit: 'mg/L', method: '分光光度法' }
    ]
  }
];

export const MOCK_SENDERS = [
  { id: '1', name: '张伟', employeeId: 'GEM-0101', workshop: '前驱体合成一车间', phone: '13812345678', status: 'enabled' },
  { id: '2', name: '王芳', employeeId: 'GEM-0102', workshop: '材料结晶二车间', phone: '13987654321', status: 'enabled' },
  { id: '3', name: '李强', employeeId: 'GEM-0103', workshop: '废液处理车间', phone: '13755556666', status: 'enabled' },
  { id: '4', name: '赵敏', employeeId: 'GEM-0104', workshop: '前驱体合成一车间', phone: '15011112222', status: 'disabled' },
  { id: '5', name: '钱进', employeeId: 'GEM-0105', workshop: '材料结晶二车间', phone: '', status: 'enabled' }, // Optional phone
];

