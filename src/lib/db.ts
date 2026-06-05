import { SampleRecord } from '../types';

const INITIAL_SAMPLES: SampleRecord[] = [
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
      { name: '钴含量 (Co)', standard: '> 20.5', unit: '%', method: 'ICP-OES', content: '21.3' },
      { name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法', content: '52.8' },
      { name: '锰含量 (Mn)', standard: '10.0 - 15.0', unit: '%', method: 'ICP-OES', content: '12.4' },
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休', content: '0.032' },
    ]
  },
  { 
    id: 'SMP-2405-002', 
    name: 'Co3O4 结晶液', 
    workshop: 'B车间', 
    node: '收样台', 
    status: 'submitted', // Awaiting audit
    time: '2024-05-20 09:15', 
    productModel: 'LCO-V2', 
    creator: '李工',
    batchNumber: 'B20240520-002',
    items: [
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休', content: '0.045' }
    ]
  },
  { 
    id: 'SMP-2405-003', 
    name: '三元前驱体中控样', 
    workshop: 'A车间', 
    node: '分析室', 
    status: 'submitted', // Awaiting audit
    time: '2024-05-20 14:30', 
    priority: true,
    productModel: 'NCM-523', 
    creator: '陈工',
    batchNumber: 'B20240520-003',
    items: [
      { name: '钴含量 (Co)', standard: '> 20.5', unit: '%', method: 'ICP-OES', content: '19.8' },
      { name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法', content: '51.5' },
    ]
  },
  { 
    id: 'SMP-2404-099', 
    name: '废水氨氮样本', 
    workshop: 'C车间', 
    node: '分析室', 
    status: 'analyzing', // Still analyzing (was rejected previously, or fresh)
    time: '2024-05-19 16:30', 
    productModel: 'WATER-GEN', 
    creator: '运维员',
    batchNumber: 'W20240519-099',
    rejectionRemark: '水分测试原始谱图不清晰，数据可能偏高，请重新校准仪器测定并上传。',
    items: [
      { name: '氨氮', standard: '< 15', unit: 'mg/L', method: '分光光度法', content: '11.2' },
      { name: '水分 (H2O)', standard: '< 0.05', unit: '%', method: '卡尔费休', content: '0.058' }
    ]
  },
  { 
    id: 'SMP-2405-004', 
    name: '高纯硫酸镍液体', 
    workshop: 'A车间', 
    node: '待收样区', 
    status: 'pending', // Awaiting verification / receipt
    time: '2024-05-20 16:10', 
    productModel: 'Ni-SULF-02', 
    creator: '张工',
    batchNumber: 'B20240520-004',
    items: [
      { name: '镍含量 (Ni)', standard: '50.0 - 55.0', unit: '%', method: '滴定法' },
    ]
  }
];

export const db_getSamples = (): SampleRecord[] => {
  if (typeof window === 'undefined') return INITIAL_SAMPLES;
  const saved = localStorage.getItem('gem_samples');
  if (!saved) {
    localStorage.setItem('gem_samples', JSON.stringify(INITIAL_SAMPLES));
    return INITIAL_SAMPLES;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_SAMPLES;
  }
};

export const db_saveSamples = (samples: SampleRecord[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('gem_samples', JSON.stringify(samples));
};

export const db_updateSample = (updated: SampleRecord): void => {
  const list = db_getSamples();
  const index = list.findIndex(s => s.id === updated.id);
  if (index > -1) {
    list[index] = updated;
  } else {
    list.unshift(updated);
  }
  db_saveSamples(list);
};
