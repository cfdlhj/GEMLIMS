import React, { useState, useMemo, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import { 
  Activity, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Layers, 
  Filter,
  Check,
  ChevronRight,
  TrendingUp,
  Download,
  Info,
  Sliders,
  AlertTriangle,
  History,
  ArrowRight,
  CalendarDays
} from 'lucide-react';
import { db_getSamples } from '../lib/db';
import { cn } from '../lib/utils';
import { SampleRecord } from '../types';

// Glowing high-tech industrial color palette mapped elegantly onto light theme
const INDICATOR_THEME_COLORS = {
  '钴含量 (Co)': '#0284c7', // Sky Blue
  '镍含量 (Ni)': '#2563eb', // Royal Blue
  '锰含量 (Mn)': '#d97706', // Amber/orange
  '水分 (H2O)': '#db2777', // Rose Pink
  '磁性异物': '#059669', // Emerald green
  '氨氮检测': '#7c3aed', // Purple
  default: '#4f46e5'
};

const getRelativeDate = (offsetDays: number): string => {
  const d = new Date('2026-06-02');
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

// Simulated historical batches to provide rich trend charts out of the box
const BATCH_HISTORY_PRESETS: Record<string, Array<{ batchNumber: string; date: string; values: Record<string, number> }>> = {
  'NCM811 前驱体': [
    { batchNumber: 'B20260519-001', date: getRelativeDate(14), values: { '钴含量 (Co)': 21.0, '镍含量 (Ni)': 53.2, '锰含量 (Mn)': 12.1, '水分 (H2O)': 0.038, '磁性异物': 45 } },
    { batchNumber: 'B20260521-001', date: getRelativeDate(12), values: { '钴含量 (Co)': 20.8, '镍含量 (Ni)': 52.4, '锰含量 (Mn)': 12.3, '水分 (H2O)': 0.042, '磁性异物': 62 } },
    { batchNumber: 'B20260523-001', date: getRelativeDate(10), values: { '钴含量 (Co)': 21.5, '镍含量 (Ni)': 54.1, '锰含量 (Mn)': 11.8, '水分 (H2O)': 0.031, '磁性异物': 38 } },
    { batchNumber: 'B20260525-001', date: getRelativeDate(8), values: { '钴含量 (Co)': 21.2, '镍含量 (Ni)': 53.0, '锰含量 (Mn)': 12.5, '水分 (H2O)': 0.035, '磁性异物': 51 } },
    { batchNumber: 'B20260527-001', date: getRelativeDate(6), values: { '钴含量 (Co)': 20.4, '镍含量 (Ni)': 51.8, '锰含量 (Mn)': 13.0, '水分 (H2O)': 0.049, '磁性异物': 88 } },
    { batchNumber: 'B20260529-001', date: getRelativeDate(4), values: { '钴含量 (Co)': 21.3, '镍含量 (Ni)': 52.8, '锰含量 (Mn)': 12.4, '水分 (H2O)': 0.032, '磁性异物': 42 } },
    { batchNumber: 'B20260531-001', date: getRelativeDate(2), values: { '钴含量 (Co)': 21.8, '镍含量 (Ni)': 54.5, '锰含量 (Mn)': 12.0, '水分 (H2O)': 0.029, '磁性异物': 31 } },
    { batchNumber: 'B20260602-001', date: getRelativeDate(0), values: { '钴含量 (Co)': 21.1, '镍含量 (Ni)': 53.4, '锰含量 (Mn)': 12.2, '水分 (H2O)': 0.033, '磁性异物': 48 } },
  ],
  'Co3O4 结晶液': [
    { batchNumber: 'B20260520-002', date: getRelativeDate(13), values: { '水分 (H2O)': 0.039, '磁性异物': 74 } },
    { batchNumber: 'B20260522-002', date: getRelativeDate(11), values: { '水分 (H2O)': 0.047, '磁性异物': 61 } },
    { batchNumber: 'B20260524-002', date: getRelativeDate(9), values: { '水分 (H2O)': 0.033, '磁性异物': 93 } },
    { batchNumber: 'B20260526-002', date: getRelativeDate(7), values: { '水分 (H2O)': 0.041, '磁性异物': 55 } },
    { batchNumber: 'B20260528-002', date: getRelativeDate(5), values: { '水分 (H2O)': 0.052, '磁性异物': 105 } },
    { batchNumber: 'B20260530-002', date: getRelativeDate(3), values: { '水分 (H2O)': 0.045, '磁性异物': 78 } },
    { batchNumber: 'B20260601-002', date: getRelativeDate(1), values: { '水分 (H2O)': 0.038, '磁性异物': 69 } },
  ],
  '三元前驱体中控样': [
    { batchNumber: 'B20260520-003', date: getRelativeDate(13), values: { '钴含量 (Co)': 20.1, '镍含量 (Ni)': 52.0 } },
    { batchNumber: 'B20260522-003', date: getRelativeDate(11), values: { '钴含量 (Co)': 20.3, '镍含量 (Ni)': 51.2 } },
    { batchNumber: 'B20260524-003', date: getRelativeDate(9), values: { '钴含量 (Co)': 20.8, '镍含量 (Ni)': 50.9 } },
    { batchNumber: 'B20260526-003', date: getRelativeDate(7), values: { '钴含量 (Co)': 19.5, '镍含量 (Ni)': 51.7 } },
    { batchNumber: 'B20260528-003', date: getRelativeDate(5), values: { '钴含量 (Co)': 21.0, '镍含量 (Ni)': 52.3 } },
    { batchNumber: 'B20260530-003', date: getRelativeDate(3), values: { '钴含量 (Co)': 19.8, '镍含量 (Ni)': 51.5 } },
    { batchNumber: 'B20260601-003', date: getRelativeDate(1), values: { '钴含量 (Co)': 20.6, '镍含量 (Ni)': 51.9 } },
  ],
  '高纯硫酸镍液体': [
    { batchNumber: 'B20260521-004', date: getRelativeDate(12), values: { '镍含量 (Ni)': 51.9 } },
    { batchNumber: 'B20260523-004', date: getRelativeDate(10), values: { '镍含量 (Ni)': 52.8 } },
    { batchNumber: 'B20260525-004', date: getRelativeDate(8), values: { '镍含量 (Ni)': 53.4 } },
    { batchNumber: 'B20260527-004', date: getRelativeDate(6), values: { '镍含量 (Ni)': 51.1 } },
    { batchNumber: 'B20260529-004', date: getRelativeDate(4), values: { '镍含量 (Ni)': 52.5 } },
    { batchNumber: 'B20260531-004', date: getRelativeDate(2), values: { '镍含量 (Ni)': 52.0 } },
  ],
  '废水氨氮样本': [
    { batchNumber: 'W20260527-099', date: getRelativeDate(6), values: { '氨氮检测': 12.0, '水分 (H2O)': 0.041 } },
    { batchNumber: 'W20260528-099', date: getRelativeDate(5), values: { '氨氮检测': 9.8, '水分 (H2O)': 0.038 } },
    { batchNumber: 'W20260529-099', date: getRelativeDate(4), values: { '氨氮检测': 14.2, '水分 (H2O)': 0.048 } },
    { batchNumber: 'W20260530-099', date: getRelativeDate(3), values: { '氨氮检测': 13.5, '水分 (H2O)': 0.054 } },
    { batchNumber: 'W20260531-099', date: getRelativeDate(2), values: { '氨氮检测': 11.2, '水分 (H2O)': 0.058 } },
    { batchNumber: 'W20260601-099', date: getRelativeDate(1), values: { '氨氮检测': 11.5, '水分 (H2O)': 0.042 } },
  ]
};

// Target range settings for automated warning/failed mapping
const DETAILED_INDICATOR_SPECS: Record<string, { min: number; max: number; standardStr: string; unit: string; displayGroup: string }> = {
  '钴含量 (Co)': { min: 20.5, max: 22.0, standardStr: '20.5 - 22.0', unit: '%', displayGroup: 'CO' },
  '镍含量 (Ni)': { min: 51.5, max: 54.5, standardStr: '51.5 - 54.5', unit: '%', displayGroup: 'Ni' },
  '锰含量 (Mn)': { min: 11.5, max: 13.0, standardStr: '11.5 - 13.0', unit: '%', displayGroup: 'Mn' },
  '水分 (H2O)': { min: 0.010, max: 0.045, standardStr: '0.010 - 0.045', unit: '%', displayGroup: 'H2O' },
  '磁性异物': { min: 10, max: 80, standardStr: '< 80', unit: 'ppb', displayGroup: 'Fe' },
  '氨氮检测': { min: 5.0, max: 14.0, standardStr: '< 14.0', unit: 'mg/L', displayGroup: 'S' },
};

// Evaluates whether a value is qualified based on specs
const isValueQualified = (val: number, itemName: string): boolean => {
  const spec = DETAILED_INDICATOR_SPECS[itemName];
  if (spec) {
    return val >= spec.min && val <= spec.max;
  }
  return true;
};

// Dynamically detects the status range of a specific value for a given indicator
const evaluatePointStatus = (val: number, itemName: string): 'normal' | 'warning' | 'exceeded' => {
  const spec = DETAILED_INDICATOR_SPECS[itemName];
  if (!spec) return 'normal';
  
  if (val < spec.min || val > spec.max) {
    return 'exceeded';
  }
  
  // Close to limits within 12% tolerance is labeled as warning
  const range = spec.max - spec.min;
  const tolerance = range * 0.12;
  if ((val - spec.min) <= tolerance || (spec.max - val) <= tolerance) {
    return 'warning';
  }
  
  return 'normal';
};

export const SampleResultAnalysis = () => {
  const localSamples = useMemo(() => db_getSamples(), []);

  // Compute available product Sample Types
  const sampleTypes = useMemo(() => {
    const fromPresets = Object.keys(BATCH_HISTORY_PRESETS);
    const fromLocal = Array.from(new Set(localSamples.map(s => s.name).filter(Boolean)));
    return Array.from(new Set([...fromPresets, ...fromLocal]));
  }, [localSamples]);

  // Sequential Phase States:
  // 1. Selector State: Selected Sample Type
  const [selectedSampleType, setSelectedSampleType] = useState<string>(sampleTypes[0] || 'NCM811 前驱体');

  // 2. Selector State: Selected Date Filter Range
  const [activeDatePill, setActiveDatePill] = useState<'7d' | '15d' | '30d' | 'all'>('30d');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('2026-06-02');

  // Compute default and dynamic date adjustments when changing fast pills
  useEffect(() => {
    const end = '2026-06-02';
    if (activeDatePill === 'all') {
      setStartDate('2026-05-10');
      setEndDate(end);
    } else {
      const days = activeDatePill === '7d' ? 6 : activeDatePill === '15d' ? 14 : 29;
      setStartDate(getRelativeDate(days));
      setEndDate(end);
    }
  }, [activeDatePill]);

  // Compute available analytics items under active product
  const detectionItemsInfo = useMemo(() => {
    const itemsMap: Record<string, { name: string; standard: string; unit: string }> = {};
    
    // Default system presets
    if (selectedSampleType === 'NCM811 前驱体') {
      itemsMap['钴含量 (Co)'] = { name: '钴含量 (Co)', standard: '20.5 - 22.0', unit: '%' };
      itemsMap['镍含量 (Ni)'] = { name: '镍含量 (Ni)', standard: '51.5 - 54.5', unit: '%' };
      itemsMap['锰含量 (Mn)'] = { name: '锰含量 (Mn)', standard: '11.5 - 13.0', unit: '%' };
      itemsMap['水分 (H2O)'] = { name: '水分 (H2O)', standard: '0.010 - 0.045', unit: '%' };
      itemsMap['磁性异物'] = { name: '磁性异物', standard: '< 80', unit: 'ppb' };
    } else if (selectedSampleType === 'Co3O4 结晶液') {
      itemsMap['水分 (H2O)'] = { name: '水分 (H2O)', standard: '0.010 - 0.045', unit: '%' };
      itemsMap['磁性异物'] = { name: '磁性异物', standard: '< 80', unit: 'ppb' };
    } else if (selectedSampleType === '三元前驱体中控样') {
      itemsMap['钴含量 (Co)'] = { name: '钴含量 (Co)', standard: '20.5 - 22.0', unit: '%' };
      itemsMap['镍含量 (Ni)'] = { name: '镍含量 (Ni)', standard: '51.5 - 54.5', unit: '%' };
    } else if (selectedSampleType === '高纯硫酸镍液体') {
      itemsMap['镍含量 (Ni)'] = { name: '镍含量 (Ni)', standard: '51.5 - 54.5', unit: '%' };
    } else if (selectedSampleType === '废水氨氮样本') {
      itemsMap['氨氮检测'] = { name: '氨氮检测', standard: '< 14.0', unit: 'mg/L' };
      itemsMap['水分 (H2O)'] = { name: '水分 (H2O)', standard: '0.010 - 0.045', unit: '%' };
    }

    // Local DB overrides
    localSamples
      .filter(s => s.name === selectedSampleType && s.items)
      .forEach(s => {
        s.items?.forEach(it => {
          itemsMap[it.name] = {
            name: it.name,
            standard: it.standard || DETAILED_INDICATOR_SPECS[it.name]?.standardStr || '0 - 100',
            unit: it.unit || DETAILED_INDICATOR_SPECS[it.name]?.unit || '%'
          };
        });
      });

    return Object.values(itemsMap);
  }, [selectedSampleType, localSamples]);

  // 3. Selector State: Selected single detection item (检测项目：单选)
  const [selectedIndicator, setSelectedIndicator] = useState<string>('');
  const selectedIndicators = useMemo(() => selectedIndicator ? [selectedIndicator] : [], [selectedIndicator]);

  // Auto configure default active indicators whenever product type changes
  useEffect(() => {
    if (detectionItemsInfo.length > 0) {
      // Prefer starting with high priority items if present
      const preferred = detectionItemsInfo.find(di => di.name.includes('钴') || di.name.includes('镍') || di.name.includes('水分'));
      setSelectedIndicator(preferred ? preferred.name : detectionItemsInfo[0].name);
    } else {
      setSelectedIndicator('');
    }
  }, [detectionItemsInfo]);

  // Compile active comparison data series based on presets + local DB updates
  const comparisonData = useMemo(() => {
    let records = [...(BATCH_HISTORY_PRESETS[selectedSampleType] || [])];

    // Find and inject local storage testing entries matching selected sample type
    const storageMatching = localSamples.filter(s => 
      s.name === selectedSampleType && 
      s.batchNumber && 
      (s.status === 'completed' || s.status === 'submitted')
    );

    storageMatching.forEach(s => {
      const existsIndex = records.findIndex(r => r.batchNumber === s.batchNumber);
      const values: Record<string, number> = {};
      
      s.items?.forEach(it => {
        if (it.content) {
          const numVal = parseFloat(it.content);
          if (!isNaN(numVal)) {
            values[it.name] = numVal;
          }
        }
      });

      const dateStr = s.time ? s.time.split(' ')[0] : new Date().toISOString().split('T')[0];

      if (Object.keys(values).length > 0) {
        const itemObj = {
          batchNumber: s.batchNumber!,
          date: dateStr,
          values
        };

        if (existsIndex > -1) {
          records[existsIndex] = {
            ...records[existsIndex],
            values: { ...records[existsIndex].values, ...values }
          };
        } else {
          records.push(itemObj);
        }
      }
    });

    // Sort chronologically/by batch number
    records.sort((a, b) => a.batchNumber.localeCompare(b.batchNumber));

    // Filter based on selected date ranges
    if (startDate) {
      records = records.filter(r => r.date >= startDate);
    }
    if (endDate) {
      records = records.filter(r => r.date <= endDate);
    }

    return records;
  }, [selectedSampleType, localSamples, startDate, endDate]);

  // Construct chart trend data specifically tracking the chosen indicator
  const singleIndicatorChartData = useMemo(() => {
    if (!selectedIndicator) return [];
    
    return comparisonData
      .map(item => {
        const val = item.values[selectedIndicator];
        if (val === undefined) return null;
        return {
          batchNumber: item.batchNumber,
          date: item.date,
          displayDate: item.date.substring(5), // e.g., "05-28"
          value: val,
          status: evaluatePointStatus(val, selectedIndicator)
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [comparisonData, selectedIndicator]);

  // Construct chart trend data tracking all selected indicators (检测项目多选支持)
  const chartTrendData = useMemo(() => {
    if (selectedIndicators.length === 0) return [];
    
    return comparisonData
      .map(item => {
        const hasAnyVal = selectedIndicators.some(ind => item.values[ind] !== undefined);
        if (!hasAnyVal) return null;
        
        const row: any = {
          batchNumber: item.batchNumber,
          date: item.date,
          displayDate: item.date.substring(5),
        };
        
        selectedIndicators.forEach(ind => {
          const val = item.values[ind];
          if (val !== undefined) {
            row[ind] = val;
            row[`status_${ind}`] = evaluatePointStatus(val, ind);
          }
        });
        
        return row;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [comparisonData, selectedIndicators]);

  // Dynamic calculations of core SPC statistics
  const metricsStats = useMemo(() => {
    if (singleIndicatorChartData.length === 0) {
      return { count: 0, average: 0, min: 0, max: 0, yieldRate: 100, alarmCount: 0 };
    }
    const vals = singleIndicatorChartData.map(d => d.value);
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = sum / vals.length;
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);

    let alarms = 0;
    let qualifiedCount = 0;
    
    singleIndicatorChartData.forEach(d => {
      if (d.status !== 'normal') alarms++;
      if (d.status !== 'exceeded') qualifiedCount++;
    });

    const yieldRate = (qualifiedCount / singleIndicatorChartData.length) * 100;

    return {
      count: singleIndicatorChartData.length,
      average: parseFloat(avg.toFixed(3)),
      min: parseFloat(minVal.toFixed(3)),
      max: parseFloat(maxVal.toFixed(3)),
      yieldRate: parseFloat(yieldRate.toFixed(1)),
      alarmCount: alarms
    };
  }, [singleIndicatorChartData]);

  // Specs limits config
  const currentSpec = useMemo(() => {
    return DETAILED_INDICATOR_SPECS[selectedIndicator] || { min: 0, max: 100, standardStr: '未指定', unit: '%', displayGroup: 'N/A' };
  }, [selectedIndicator]);

  const handleExportCSV = () => {
    alert(`[SPC 数据报表已打包生成]\n\n分析目标: ${selectedSampleType}\n时间范围: ${startDate} 至 ${endDate}\n监测指标: ${selectedIndicators.join('、')}\n样品量: ${chartTrendData.length} 批\n\n已成功生成多指标联合标准趋势报表及控制日志文件！`);
  };

  // Custom high-contrast node renderers matching indicator status
  const CustomizedDot = (props: any) => {
    const { cx, cy, stroke, payload, currentDataKey } = props;
    if (cx === undefined || cy === undefined) return null;
    
    const status = currentDataKey ? payload[`status_${currentDataKey}`] : payload.status;
    if (status === 'exceeded') {
      return (
        <g key={`${cx}-${cy}-${currentDataKey || 'default'}`}>
          <circle cx={cx} cy={cy} r={9} fill="rgba(239, 68, 68, 0.4)" className="animate-pulse" />
          <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} stroke="#ef4444" strokeWidth={1.5} />
          <circle cx={cx} cy={cy} r={5} fill="#ef4444" stroke="#ffffff" strokeWidth={1.5} />
        </g>
      );
    }
    if (status === 'warning') {
      return (
        <g key={`${cx}-${cy}-${currentDataKey || 'default'}`}>
          <circle cx={cx} cy={cy} r={6.5} fill="#f59e0b" stroke="#ffffff" strokeWidth={1.5} />
        </g>
      );
    }
    return (
      <circle key={`${cx}-${cy}-${currentDataKey || 'default'}`} cx={cx} cy={cy} r={4.5} fill="#ffffff" stroke={stroke} strokeWidth={2} />
    );
  };

  return (
    <div className="space-y-6 text-slate-800 min-h-screen font-sans bg-slate-50/50 p-1 md:p-4">
      
      {/* SECTION 2: Horizontal Filter Control Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
        {/* Subtle top indicator band */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-sky-500 via-blue-500 to-emerald-500" />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
          
          {/* STEP 1: Choose Material */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-[10px] font-mono font-black text-white">01</span>
                <span>选择样品 / 产品门类</span>
              </span>
            </label>
            <div className="relative">
              <select
                value={selectedSampleType}
                onChange={(e) => setSelectedSampleType(e.target.value)}
                className="w-full pl-3.5 pr-10 py-2.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 hover:bg-slate-100/50 hover:border-slate-300 transition-all cursor-pointer"
              >
                {sampleTypes.map(name => {
                  return (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  );
                })}
              </select>
              <Layers className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* STEP 2: Time Selector */}
          <div className="space-y-2 border-slate-200 lg:border-x lg:px-6">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-mono font-black text-white">02</span>
                <span>选定趋势时间区间</span>
              </span>
            </label>
            
            <div className="space-y-2">
              {/* Custom Date Inputs Picker */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setActiveDatePill('all');
                    }}
                    className="w-full pl-7 pr-2 py-1.5 text-[10px] font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <CalendarDays className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
                <span className="text-[10px] text-slate-400 font-bold shrink-0">至</span>
                <div className="relative flex-1">
                  <input 
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setActiveDatePill('all');
                    }}
                    className="w-full pl-7 pr-2 py-1.5 text-[10px] font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <CalendarDays className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* STEP 3 Single dropdown selector for active indicator */}
          <div className="space-y-2 lg:col-span-1">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-mono font-black text-white">03</span>
                <span>指定分析检验项目</span>
              </span>
            </label>
            <div className="relative text-slate-850">
              {detectionItemsInfo.length === 0 ? (
                <div className="w-full px-3 py-2.5 text-xs font-bold text-slate-400 bg-slate-50 border border-slate-200 rounded-xl">
                  当前暂无指标配置
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={selectedIndicator}
                    onChange={(e) => setSelectedIndicator(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 hover:bg-slate-100/50 hover:border-slate-300 transition-all cursor-pointer inline-block"
                    style={{
                      borderLeft: `3.5px solid ${INDICATOR_THEME_COLORS[selectedIndicator as keyof typeof INDICATOR_THEME_COLORS] || INDICATOR_THEME_COLORS.default}`
                    }}
                  >
                    {detectionItemsInfo.map(item => {
                      return (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                      );
                    })}
                  </select>
                  <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 3: Primary Big Data Charts Cockpit (Full Width Layout) */}
      <div className="space-y-6">

          {/* MAIN GRAPH WORKSPACE */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative space-y-4">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-4.5 w-1 bg-sky-500 rounded-full shrink-0" />
                <div>
                  <h3 className="text-xs font-black text-slate-850 flex items-center gap-1.5">
                    {selectedSampleType} 批次质量趋势波动图
                    <Info size={12} className="text-slate-400 hover:text-slate-650 cursor-pointer" title="控制标准：绿色区域为工艺控制正常段，超出上下界线代表偏离工艺指标" />
                  </h3>
                </div>
              </div>

              {/* Status Tags */}
              <div className="flex flex-wrap items-center gap-1.5 self-end">
                {selectedIndicators.map(ind => {
                  const color = INDICATOR_THEME_COLORS[ind as keyof typeof INDICATOR_THEME_COLORS] || INDICATOR_THEME_COLORS.default;
                  return (
                    <span 
                      key={ind} 
                      className="bg-slate-50 border border-slate-200 text-slate-700 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 shadow-sm"
                    >
                      <span className="h-1.5 w-1.5 rounded-full inline-block animate-pulse" style={{ backgroundColor: color }} />
                      {ind}
                    </span>
                  );
                })}
                <span className="bg-sky-50 text-sky-600 border border-sky-100 px-2 py-1 rounded text-[10px] font-bold font-mono">
                  SPC 趋势图
                </span>
              </div>
            </div>

            {/* Recharts trend canvas wrapper */}
            <div className="w-full h-[340px] p-1 bg-white relative">
              {chartTrendData.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 font-bold text-xs space-y-2 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                  <Info className="h-8 w-8 text-slate-300 animate-bounce" />
                  <span>当前选择的时间范围、检测样品或控制指标暂未发现检验报告，请重置选择</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartTrendData}
                    margin={{ top: 20, right: 30, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    
                    <XAxis 
                      dataKey="batchNumber" 
                      height={45}
                      tick={(props: any) => {
                        const { x, y, payload } = props;
                        const item = chartTrendData[payload.index];
                        const dateStr = item ? item.date : '';
                        return (
                          <g transform={`translate(${x},${y})`}>
                            <text x={0} y={0} dy={10} textAnchor="middle" fill="#475569" fontSize={9} fontFamily="monospace" fontWeight="bold">
                              {payload.value}
                            </text>
                            <text x={0} y={12} dy={12} textAnchor="middle" fill="#94a3b8" fontSize={8} fontFamily="monospace">
                              {dateStr}
                            </text>
                          </g>
                        );
                      }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={{ stroke: '#e2e8f0' }}
                    />
                    
                    <YAxis 
                      domain={selectedIndicators.length === 1 ? [
                        typeof currentSpec.min === 'number' ? Math.max(0, currentSpec.min - (currentSpec.max - currentSpec.min) * 0.4) : 'auto', 
                        typeof currentSpec.max === 'number' ? currentSpec.max + (currentSpec.max - currentSpec.min) * 0.4 : 'auto'
                      ] : ['auto', 'auto']}
                      tick={{ fill: '#64748b', fontSize: 10 }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={{ stroke: '#e2e8f0' }}
                    />

                    {/* Standard boundaries visually colored inside graph */}
                    {selectedIndicators.length === 1 && typeof currentSpec.min === 'number' && typeof currentSpec.max === 'number' && (
                      <ReferenceArea 
                        {...({
                          y1: currentSpec.min,
                          y2: currentSpec.max,
                          fill: "rgba(16, 185, 129, 0.04)",
                          stroke: "rgba(16, 185, 129, 0.12)",
                          strokeDasharray: "4 4"
                        } as any)}
                      />
                    )}

                    {/* USL Limits Line */}
                    {selectedIndicators.length === 1 && typeof currentSpec.max === 'number' && (
                      <ReferenceLine 
                        y={currentSpec.max} 
                        stroke="#f43f5e" 
                        strokeWidth={1.5}
                        strokeDasharray="4 2"
                        label={{ value: `标准上限 (USL): ${currentSpec.max}`, fill: '#b91c1c', fontSize: 9, position: 'insideTopLeft', offset: 8 }}
                      />
                    )}

                    {/* LSL Limits Line */}
                    {selectedIndicators.length === 1 && typeof currentSpec.min === 'number' && (
                      <ReferenceLine 
                        y={currentSpec.min} 
                        stroke="#f43f5e" 
                        strokeWidth={1.5}
                        strokeDasharray="4 2"
                        label={{ value: `标准下限 (LSL): ${currentSpec.min}`, fill: '#b91c1c', fontSize: 9, position: 'insideBottomLeft', offset: 8 }}
                      />
                    )}

                    {/* Mean baseline dotted representation */}
                    {selectedIndicators.length === 1 && metricsStats.average > 0 && (
                      <ReferenceLine 
                        y={metricsStats.average} 
                        stroke="#64748b" 
                        strokeWidth={1}
                        strokeDasharray="3 3"
                        label={{ value: `制程均值: ${metricsStats.average}`, fill: '#475569', fontSize: 9, position: 'center' }}
                      />
                    )}

                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-xl min-w-[240px] max-w-sm space-y-2.5 text-slate-850 text-xs">
                              <p className="font-mono font-bold text-slate-800 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                                <span>批号: {data.batchNumber}</span>
                                <span className="text-[10px] text-slate-400 font-normal">{data.date}</span>
                              </p>
                              
                              <div className="space-y-1.5">
                                {payload.map((item: any) => {
                                  const indicatorName = item.name;
                                  const val = item.value;
                                  const status = data[`status_${indicatorName}`];
                                  const spec = DETAILED_INDICATOR_SPECS[indicatorName] || { min: 0, max: 100, standardStr: '未指定', unit: '%', displayGroup: 'N/A' };
                                  const color = INDICATOR_THEME_COLORS[indicatorName as keyof typeof INDICATOR_THEME_COLORS] || INDICATOR_THEME_COLORS.default;
                                  
                                  return (
                                    <div key={indicatorName} className="flex flex-col gap-1 pb-1.5 border-b border-dashed border-slate-105 last:border-none last:pb-0">
                                      <div className="flex items-center justify-between font-bold text-[11px] text-slate-700">
                                        <div className="flex items-center gap-1.5">
                                          <span className="h-2 w-2 rounded-full inline-block animate-pulse" style={{ backgroundColor: color }} />
                                          <span>{indicatorName}</span>
                                        </div>
                                        <span className="font-mono text-slate-900 text-xs">
                                          {val} {spec.unit}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                                        <span>标准范围: {spec.standardStr || '未指定'}</span>
                                        <span className={cn(
                                          "px-1.5 py-0.5 rounded text-[8px] font-black leading-none",
                                          status === 'exceeded' && "bg-rose-50 text-rose-600 border border-rose-100",
                                          status === 'warning' && "bg-amber-50 text-amber-600 border border-amber-100 animate-pulse",
                                          status === 'normal' && "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                        )}>
                                          {status === 'exceeded' ? '不合格 (NG)' : status === 'warning' ? '预警 (SPC)' : '指标良好 (OK)'}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />

                    {selectedIndicators.map(ind => {
                      const color = INDICATOR_THEME_COLORS[ind as keyof typeof INDICATOR_THEME_COLORS] || INDICATOR_THEME_COLORS.default;
                      return (
                        <Line
                          key={ind}
                          type="monotone"
                          dataKey={ind}
                          name={ind}
                          stroke={color}
                          strokeWidth={3}
                          dot={(dotProps: any) => (
                            <CustomizedDot {...dotProps} currentDataKey={ind} />
                          )}
                          activeDot={{ r: 7 }}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

          </div>

      </div>

    </div>
  );
};
