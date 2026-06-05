import React, { useState } from 'react';
import { 
  Save, 
  Printer, 
  RefreshCcw, 
  Info, 
  ClipboardCheck, 
  Barcode,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Plus,
  PlusCircle,
  Search,
  Filter,
  MoreVertical,
  Edit3,
  X,
  Eye,
  ArrowRight,
  Database,
  CalendarDays,
  Clock,
  FlaskConical,
  Archive,
  Check,
  History,
  Beaker
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_TEMPLATES, MOCK_DETECTION_STANDARDS } from '../constants';
import { SampleRecord, DetectionItem } from '../types';
import { db_getSamples, db_updateSample } from '../lib/db';

const FormField = ({ label, required, children }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] flex items-center gap-1">
      {label}
      {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
  </div>
);

const getChemicalSymbol = (name: string): string => {
  const match = name.match(/\(([^)]+)\)/);
  if (match && match[1]) {
    return match[1].trim();
  }
  const clean = name.trim();
  if (clean.includes('钴')) return 'Co';
  if (clean.includes('镍')) return 'Ni';
  if (clean.includes('锰')) return 'Mn';
  if (clean.includes('水分') || clean.includes('水')) return 'H2O';
  if (clean.includes('磁性')) return 'Fe';
  if (clean.includes('氨氮')) return 'N';
  return clean;
};

const StatCard = ({ icon: Icon, label, value, colorClass, isSelected, onClick }: { icon: any, label: string, value: string | number, colorClass: string, isSelected?: boolean, onClick?: () => void }) => (
  <button 
    type="button"
    onClick={onClick}
    className={cn(
      "bg-white border text-left rounded-2xl p-6 shadow-sm flex items-center gap-5 group transition-all w-full active:scale-95 cursor-pointer outline-none",
      isSelected 
        ? "border-primary ring-2 ring-primary/20 bg-slate-50/50 shadow-md" 
        : "border-slate-200 hover:border-slate-300 hover:shadow-md"
    )}
  >
    <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105", colorClass)}>
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
      <p className="text-2xl font-black text-slate-800 tracking-tighter leading-none">{value}</p>
    </div>
  </button>
);

const Input = ({ className, ...props }: any) => (
  <input 
    className={cn(
      "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all text-slate-700 placeholder:text-slate-300",
      className
    )} 
    {...props} 
  />
);

const Select = ({ children, className, ...props }: any) => (
  <div className="relative">
    <select 
      className={cn(
        "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all text-slate-700 appearance-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
    </div>
  </div>
);

export const SampleEntry = () => {
  const [samples, setSamples] = useState<SampleRecord[]>(() => db_getSamples());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedSample, setSelectedSample] = useState<SampleRecord | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [workshopFilter, setWorkshopFilter] = useState('所有送样车间');
  const [modelFilter, setModelFilter] = useState('所有样品类型');
  const [dateFilter, setDateFilter] = useState('');
  const [activeStatFilter, setActiveStatFilter] = useState<'all' | 'today' | 'pending' | 'analyzing' | 'completed'>('all');

  const existingWorkshops = Array.from(new Set(samples.map(s => s.workshop).filter(Boolean)));
  const existingModels = Array.from(new Set(samples.map(s => s.productModel).filter(Boolean)));

  const filteredSamples = samples.filter((sample) => {
    const matchesSearch = searchQuery.trim() === '' || 
      sample.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesWorkshop = workshopFilter === '所有送样车间' || sample.workshop === workshopFilter;
    const matchesModel = modelFilter === '所有样品类型' || sample.productModel === modelFilter;
    const matchesDate = !dateFilter || (sample.time && sample.time.includes(dateFilter));

    let matchesStat = true;
    if (activeStatFilter === 'today') {
      const todayStr = new Date().toISOString().split('T')[0];
      matchesStat = !!(sample.time && (sample.time.includes(todayStr) || sample.time.includes('2024-05-20')));
    } else if (activeStatFilter === 'pending') {
      matchesStat = sample.status === 'pending';
    } else if (activeStatFilter === 'analyzing') {
      matchesStat = sample.status === 'analyzing';
    } else if (activeStatFilter === 'completed') {
      matchesStat = sample.status === 'completed';
    }

    return matchesSearch && matchesWorkshop && matchesModel && matchesDate && matchesStat;
  });

  // --- NEW STATE FOR TEMPLATE & ITEM MANAGEMENT ---
  const [newSampleItems, setNewSampleItems] = useState<DetectionItem[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [requireAuditVal, setRequireAuditVal] = useState(true);

  // Form states
  const [workshopVal, setWorkshopVal] = useState('三元前驱体一车间');
  const [sampleNameVal, setSampleNameVal] = useState('');
  const [batchNumberVal, setBatchNumberVal] = useState('');
  const [creatorVal, setCreatorVal] = useState('张工');
  const [isCreatorDropdownOpen, setIsCreatorDropdownOpen] = useState(false);
  const [creatorSearchQuery, setCreatorSearchQuery] = useState('');
  const [creationDateVal, setCreationDateVal] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  });

  // Modal selector states
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [addItemSearch, setAddItemSearch] = useState('');
  const [selectedStandardIds, setSelectedStandardIds] = useState<string[]>([]);

  const handleCreateNew = () => {
    setSelectedSample(null);
    setNewSampleItems([]);
    setSelectedModel('');
    setSampleNameVal('');
    setBatchNumberVal('');
    setRequireAuditVal(true);
    setWorkshopVal('三元前驱体一车间');
    setCreatorVal('张工');
    
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setCreationDateVal(`${year}-${month}-${day}T${hours}:${minutes}`);
    
    setIsModalOpen(true);
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    // Find template by sampleModel
    const template = MOCK_TEMPLATES.find(t => t.sampleModel === model);
    if (template) {
      setNewSampleItems(template.items.map(it => ({ ...it })));
      setRequireAuditVal(template.requireAudit !== false);
    } else {
      setNewSampleItems([]);
      setRequireAuditVal(true);
    }
  };

  const openAddItemModal = () => {
    setAddItemSearch('');
    setSelectedStandardIds([]);
    setIsAddItemModalOpen(true);
  };

  const removeSampleItem = (index: number) => {
    const items = [...newSampleItems];
    items.splice(index, 1);
    setNewSampleItems(items);
  };

  const handleItemUpdate = (index: number, field: keyof DetectionItem, value: string) => {
    const items = [...newSampleItems];
    (items[index] as any)[field] = value;
    setNewSampleItems(items);
  };
  // ------------------------------------------------

  const handleViewDetails = (sample: SampleRecord) => {
    setSelectedSample(sample);
    setIsDetailsOpen(true);
  };

  const handleSaveNewSample = () => {
    if (!sampleNameVal.trim()) {
      alert('请输入样品名称！');
      return;
    }
    if (!selectedModel) {
      alert('请选择样品模版！');
      return;
    }
    if (!batchNumberVal.trim()) {
      alert('请输入批次号！');
      return;
    }

    const uniqueId = `SMP-2405-${(samples.length + 1).toString().padStart(3, '0')}`;
    const formattedTime = creationDateVal.replace('T', ' ');
    const newRecord: SampleRecord = {
      id: uniqueId,
      name: sampleNameVal.trim(),
      workshop: workshopVal || '三元前驱体一车间',
      node: '待收样区',
      status: 'pending' as const,
      time: formattedTime,
      productModel: selectedModel,
      creator: creatorVal || '张工',
      batchNumber: batchNumberVal.trim(),
      requireAudit: requireAuditVal,
      items: newSampleItems.map(item => ({
        ...item,
        content: ''
      }))
    };

    db_updateSample(newRecord);
    setSamples(db_getSamples());
    setIsModalOpen(false);
    
    // Add prompt asking if they want to print the label
    const wantToPrint = window.confirm(`新样品 ${uniqueId} 生成成功！\n\n是否需要立即打印样品标签？`);
    if (wantToPrint) {
      alert(`[热敏标签条码打印机] 正在出纸打印标签中...\n--------------------------------------------------\n- 样品编号：${uniqueId}\n- 车间名称：${newRecord.workshop}\n- 样品名称：${newRecord.name}\n- 批次号码：${newRecord.batchNumber}\n- 制样时间：${newRecord.time}\n- 送 样 人：${newRecord.creator}\n- 检测项目：${newRecord.items.map(it => getChemicalSymbol(it.name)).join('、') || '无'}\n--------------------------------------------------`);
    } else {
      alert(`新样品 ${uniqueId} 生成成功！已发布至收样流。`);
    }
  };

  const handleSaveAndPrintNewSample = () => {
    if (!sampleNameVal.trim()) {
      alert('请输入样品名称！');
      return;
    }
    if (!selectedModel) {
      alert('请选择样品模版！');
      return;
    }
    if (!batchNumberVal.trim()) {
      alert('请输入批次号！');
      return;
    }

    const uniqueId = `SMP-2405-${(samples.length + 1).toString().padStart(3, '0')}`;
    const formattedTime = creationDateVal.replace('T', ' ');
    const newRecord: SampleRecord = {
      id: uniqueId,
      name: sampleNameVal.trim(),
      workshop: workshopVal || '三元前驱体一车间',
      node: '待收样区',
      status: 'pending' as const,
      time: formattedTime,
      productModel: selectedModel,
      creator: creatorVal || '张工',
      batchNumber: batchNumberVal.trim(),
      requireAudit: requireAuditVal,
      items: newSampleItems.map(item => ({
        ...item,
        content: ''
      }))
    };

    db_updateSample(newRecord);
    setSamples(db_getSamples());
    setIsModalOpen(false);
    
    alert(`新样品 ${uniqueId} 生成成功且已激活并在收样流中发布！\n\n[热敏标签条码打印机] 正在出纸打印标签中...\n--------------------------------------------------\n- 样品编号：${uniqueId}\n- 车间名称：${newRecord.workshop}\n- 样品名称：${newRecord.name}\n- 批次号码：${newRecord.batchNumber}\n- 制样时间：${newRecord.time}\n- 送 样 人：${newRecord.creator}\n- 检测项目：${newRecord.items.map(it => getChemicalSymbol(it.name)).join('、') || '无'}\n--------------------------------------------------`);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-3">制样管理</h1>
          <p className="text-sm font-medium text-slate-400">管理全厂区样品的制作录入、打印及其流转状态，确保源头数据精准。</p>
        </div>
        <button 
          onClick={handleCreateNew}
          className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-800 transition-all shadow-lg active:scale-95"
        >
          <Plus className="h-5 w-5" />
          <span>制作新样品</span>
        </button>
      </div>

      {/* Stats Summary Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          icon={Database} 
          label="累计制样" 
          value={2477 + samples.length} 
          colorClass="bg-slate-50 text-slate-600" 
          isSelected={activeStatFilter === 'all'}
          onClick={() => setActiveStatFilter('all')}
        />
        <StatCard 
          icon={CalendarDays} 
          label="今日制样" 
          value={samples.filter(s => s.time && (s.time.includes(new Date().toISOString().split('T')[0]) || s.time.includes('2024-05-20'))).length} 
          colorClass="bg-primary/10 text-primary" 
          isSelected={activeStatFilter === 'today'}
          onClick={() => setActiveStatFilter('today')}
        />
        <StatCard 
          icon={Clock} 
          label="待收样" 
          value={samples.filter(s => s.status === 'pending').length} 
          colorClass="bg-amber-50 text-amber-600" 
          isSelected={activeStatFilter === 'pending'}
          onClick={() => setActiveStatFilter('pending')}
        />
        <StatCard 
          icon={FlaskConical} 
          label="待分析" 
          value={samples.filter(s => s.status === 'analyzing').length} 
          colorClass="bg-blue-50 text-blue-600" 
          isSelected={activeStatFilter === 'analyzing'}
          onClick={() => setActiveStatFilter('analyzing')}
        />
        <StatCard 
          icon={Archive} 
          label="分析完成" 
          value={samples.filter(s => s.status === 'completed').length} 
          colorClass="bg-slate-900 text-white" 
          isSelected={activeStatFilter === 'completed'}
          onClick={() => setActiveStatFilter('completed')}
        />
      </div>

      {/* Filter & Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4 shadow-sm">
        <div className="relative flex-1 max-w-xs min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="请输入样品编号..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 font-medium"
          />
        </div>
        
        {/* 样品类型 (Sample Type) filter */}
        <select 
          value={modelFilter}
          onChange={(e) => setModelFilter(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer outline-none min-w-[140px]"
        >
          <option value="所有样品类型">所有样品类型</option>
          {existingModels.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <select 
          value={workshopFilter}
          onChange={(e) => setWorkshopFilter(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer outline-none min-w-[140px]"
        >
          <option value="所有送样车间">所有送样车间</option>
          {existingWorkshops.map(w => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>

        {/* 状态 (Status) filter */}
        <select 
          value={activeStatFilter}
          onChange={(e) => setActiveStatFilter(e.target.value as any)}
          className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer outline-none min-w-[140px]"
        >
          <option value="all">所有状态</option>
          <option value="pending">待收样</option>
          <option value="analyzing">待分析</option>
          <option value="completed">已完成</option>
          <option value="today">今日制样</option>
        </select>
        
        {/* 制样日期 (Registration Date) filter */}
        <div className="relative">
          <input 
            type="date" 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer outline-none min-w-[140px]"
          />
        </div>
        
        <div className="flex items-center gap-2 ml-auto">
           <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-2">共 {filteredSamples.length} 条记录</span>
        </div>
      </div>

      {/* Sample list table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">样品编号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">样品名称</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">样品类型</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">批次</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">送样车间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">状态</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">制样时间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSamples.map((sample) => (
                <tr key={sample.id} className="group hover:bg-slate-50/70 transition-all duration-200">
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-2">
                           <span className="text-sm font-mono font-black text-slate-700 tracking-tighter">{sample.id}</span>
                        </div>
                      </td>
                  <td className="py-5 px-6">
                    <p className="text-sm font-bold text-slate-800 leading-none">{sample.name}</p>
                  </td>
                  <td className="py-5 px-6">
                    <p className="text-xs font-bold text-slate-600 uppercase tracking-tight">{sample.productModel || 'N/A'}</p>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-mono font-bold text-slate-500">{sample.batchNumber || '20240502'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-bold text-slate-600">{sample.workshop}</span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2">
                       {sample.status === 'analyzing' ? (
                         <span className="flex items-center gap-1.5 text-[10px] font-black text-primary uppercase bg-primary/10 px-3 py-1 rounded-full"><div className="h-1 w-1 rounded-full bg-primary animate-pulse" />待分析</span>
                       ) : sample.status === 'pending' ? (
                         <span className="flex items-center gap-1.5 text-[10px] font-black text-amber-600 uppercase bg-amber-50 px-3 py-1 rounded-full">待收样</span>
                       ) : (
                         <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-full">已完成</span>
                       )}
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase">{sample.time}</span>
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex items-center justify-end gap-4">
                      <button 
                        onClick={() => handleViewDetails(sample)}
                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                      >
                         查看详情
                      </button>
                      <button 
                        onClick={() => {
                          alert(`[热敏标签条码打印机] 正在为您重新补打标签...\n--------------------------------------------------\n- 样品编号：${sample.id}\n- 车间名称：${sample.workshop}\n- 样品名称：${sample.name}\n- 批次号码：${sample.batchNumber || '--'}\n- 制样时间：${sample.time}\n- 送 样 人：${sample.creator || '--'}\n- 检测项目：${sample.items?.map(it => getChemicalSymbol(it.name)).join('、') || '无'}\n--------------------------------------------------`);
                        }}
                        className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:underline"
                      >
                        打印标签
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="bg-slate-50 rounded-[14px] w-full max-w-5xl max-h-full flex flex-col shadow-2xl relative z-10 animate-in zoom-in-95 duration-300 overflow-hidden">
             {/* Modal Header */}
             <div className="bg-white px-8 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                    <Plus className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tighter">新增样品</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">请准确填写生产现场送样信息</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all">
                   <X className="h-6 w-6" />
                </button>
             </div>

             {/* Modal Body - Scrollable */}
             <div className="flex-1 overflow-y-auto px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
                        <Info className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-black text-slate-800 tracking-tight">基础信息录入</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        <FormField label="送样车间" required>
                          <Select 
                            value={workshopVal} 
                            onChange={(e: any) => setWorkshopVal(e.target.value)}
                            disabled
                            className="bg-slate-100 opacity-70 cursor-not-allowed text-slate-400 font-bold"
                          >
                            <option value="三元前驱体一车间">三元前驱体一车间</option>
                            <option value="三元前驱体二车间">三元前驱体二车间</option>
                            <option value="钴酸锂车间">钴酸锂车间</option>
                          </Select>
                        </FormField>
                        <FormField label="样品名称" required>
                          <Select 
                            value={selectedModel} 
                            onChange={(e: any) => {
                              const model = e.target.value;
                              handleModelChange(model);
                              const template = MOCK_TEMPLATES.find(t => t.sampleModel === model);
                              if (template) {
                                setSampleNameVal(template.name);
                              } else {
                                setSampleNameVal('');
                              }
                            }}
                          >
                            <option value="">请选择样品模版及自动加载标准</option>
                            {MOCK_TEMPLATES.map(t => (
                              <option key={t.id} value={t.sampleModel}>{t.name} ({t.sampleModel})</option>
                            ))}
                          </Select>
                        </FormField>
                        <FormField label="批次号" required>
                          <Input 
                            value={batchNumberVal} 
                            onChange={(e: any) => setBatchNumberVal(e.target.value)} 
                            placeholder="例如：BAT-20260502-01" 
                          />
                        </FormField>
                        <FormField label="送样人" required>
                          <div className="relative">
                            <div 
                              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all"
                              onClick={() => {
                                setIsCreatorDropdownOpen(!isCreatorDropdownOpen);
                                setCreatorSearchQuery('');
                              }}
                            >
                              <span>{creatorVal || '请选择或搜索送样人'}</span>
                              <div className="text-slate-400">
                                <Search className="w-4 h-4 text-slate-400" />
                              </div>
                            </div>

                            {isCreatorDropdownOpen && (
                              <>
                                <div 
                                  className="fixed inset-0 z-40" 
                                  onClick={() => setIsCreatorDropdownOpen(false)}
                                />
                                <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                  <div className="p-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
                                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <input 
                                      type="text"
                                      value={creatorSearchQuery}
                                      onChange={(e) => setCreatorSearchQuery(e.target.value)}
                                      placeholder="搜索或输入送样人..."
                                      className="w-full bg-transparent border-none outline-none text-xs font-semibold text-slate-700 focus:ring-0 focus:outline-none"
                                      autoFocus
                                      onClick={(e) => e.stopPropagation()}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          if (creatorSearchQuery.trim()) {
                                            setCreatorVal(creatorSearchQuery.trim());
                                            setIsCreatorDropdownOpen(false);
                                          }
                                        }
                                      }}
                                    />
                                    {creatorSearchQuery && (
                                      <button 
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCreatorSearchQuery('');
                                        }}
                                        className="text-slate-400 hover:text-slate-600"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="max-h-48 overflow-y-auto py-1">
                                    {(() => {
                                      const filtered = ['张工', '李工', '王工', '赵工', '刘工', '陈工', '黄工', '周工', '吴工', '徐工', '孙工', '马工', '朱工', '胡工', '郭工', '何工', '高工', '林工'].filter(creator => 
                                        creator.toLowerCase().includes(creatorSearchQuery.toLowerCase())
                                      );

                                      if (filtered.length === 0) {
                                        return (
                                          <div className="px-3 py-2 text-xs text-slate-400 text-center">
                                            未找到对应人，按回车可直接添加 &ldquo;{creatorSearchQuery}&rdquo;
                                          </div>
                                        );
                                      }

                                      return filtered.map((creator) => (
                                        <div 
                                          key={creator}
                                          className={cn(
                                            "px-4 py-2 text-xs font-semibold cursor-pointer transition-colors flex justify-between items-center",
                                            creatorVal === creator 
                                              ? "bg-primary/5 text-primary" 
                                              : "text-slate-700 hover:bg-slate-50"
                                          )}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setCreatorVal(creator);
                                            setIsCreatorDropdownOpen(false);
                                          }}
                                        >
                                          <span>{creator}</span>
                                          {creatorVal === creator && <Check className="w-3 h-3 text-primary" />}
                                        </div>
                                      ));
                                    })()}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </FormField>
                        <div className="md:col-span-2">
                          <FormField label="制样时间" required>
                            <Input 
                              type="datetime-local" 
                              value={creationDateVal} 
                              onChange={(e: any) => setCreationDateVal(e.target.value)} 
                            />
                          </FormField>
                        </div>
                      </div>
                    </div>

                    {/* Detection Standards Table Refactor */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                           <ClipboardCheck className="h-5 w-5 text-primary" />
                           <h3 className="text-lg font-black text-slate-800 tracking-tight">检测项目详细配置</h3>
                        </div>
                        <button 
                          type="button"
                          onClick={openAddItemModal}
                          className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline flex items-center gap-1.5 bg-primary/5 px-2.5 py-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                        >
                          <PlusCircle className="h-3.5 w-3.5" /> 手动追加项目
                        </button>
                      </div>

                      {newSampleItems.length === 0 ? (
                        <div className="py-12 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-2xl">
                           <AlertCircle className="h-10 w-10 mb-2 opacity-20" />
                           <p className="text-xs font-bold uppercase tracking-widest">请选择样品模版已加载模板标准</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-100">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="bg-slate-50 italic">
                                <th className="py-3 px-4 font-black text-slate-300 uppercase tracking-widest text-[9px]">检测项目</th>
                                <th className="py-3 px-4 font-black text-slate-300 uppercase tracking-widest text-[9px]">判定标准</th>
                                <th className="py-3 px-4 font-black text-slate-300 uppercase tracking-widest text-[9px]">单位</th>
                                <th className="py-3 px-4 font-black text-slate-300 uppercase tracking-widest text-[9px]">方法</th>
                                <th className="py-3 px-4 text-right font-black text-slate-300 text-[9px]">操作</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium">
                              {newSampleItems.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50 group">
                                <td className="py-2 px-3 text-slate-500">
                                   {row.name || '未输入'}
                                </td>
                                <td className="py-2 px-3 text-slate-500">
                                   {row.standard || '未输入'}
                                </td>
                                <td className="py-2 px-3 font-mono text-slate-400">
                                   {row.unit || '---'}
                                </td>
                                <td className="py-2 px-3 text-slate-400">
                                   {row.method || '---'}
                                </td>
                                  <td className="py-2 px-3 text-right">
                                     <button 
                                      type="button"
                                      onClick={() => removeSampleItem(idx)}
                                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors inline-flex items-center justify-center font-bold"
                                      title="删除"
                                     >
                                        <X className="h-4 w-4 stroke-[2.5]" />
                                     </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-6">
                     {/* Label Preview Widget */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center">
                       <h4 className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 pb-3 border-b border-slate-100 text-center">标签动态预览</h4>
                       
                       <div className="w-full bg-white border-2 border-slate-900 rounded-xl p-4 flex flex-col gap-3 shadow-xl ring-8 ring-slate-50 font-sans text-slate-900 text-xs">
                          <div className="text-center border-b border-dashed border-slate-300 pb-2">
                             <p className="text-[14px] font-black tracking-widest text-slate-800">格林美样品标签</p>
                          </div>

                          {/* Barcode representation */}
                          <div className="flex flex-col items-center justify-center py-1">
                             <Barcode className="h-10 w-44 text-slate-800" />
                          </div>

                          <div className="space-y-1.5 text-[10px] font-medium border-t border-slate-200 pt-2.5">
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">样品编号：</span>
                                <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 rounded">SMP-2026-XXXX</span>
                             </div>
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">车间名称：</span>
                                <span className="font-bold text-slate-800 break-all">{workshopVal || '--'}</span>
                             </div>
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">样品名称：</span>
                                <span className="font-bold text-slate-800 break-all">{sampleNameVal || '--'}</span>
                             </div>
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">批　　号：</span>
                                <span className="font-mono font-bold text-slate-800 break-all">{batchNumberVal || '--'}</span>
                             </div>
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">制样时间：</span>
                                <span className="font-mono text-slate-800 break-all">{creationDateVal.replace('T', ' ')}</span>
                             </div>
                             <div className="flex items-start gap-1">
                                <span className="font-bold text-slate-400 shrink-0 select-none">送 样 人：</span>
                                <span className="font-bold text-slate-800">{creatorVal || '--'}</span>
                             </div>
                             <div className="flex items-start gap-1 pt-1.5 border-t border-dashed border-slate-200">
                                <span className="font-bold text-slate-400 shrink-0 select-none">检测项目：</span>
                                <div className="flex flex-wrap gap-1">
                                   {newSampleItems.length > 0 ? (
                                      newSampleItems.map((it, idx) => (
                                         <span key={idx} className="bg-emerald-50 text-emerald-700 font-extrabold px-1 rounded-[3px] text-[8px] border border-emerald-100/65">
                                            {getChemicalSymbol(it.name)}
                                         </span>
                                      ))
                                   ) : (
                                      <span className="text-slate-400 font-bold">--</span>
                                   )}
                                </div>
                             </div>
                          </div>
                       </div>

                       <div className="mt-5 flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-full">
                          <AlertCircle className="h-3 w-3 text-amber-500" />
                          <span className="text-[9px] font-bold text-amber-600">保存后自动激活条码效力</span>
                       </div>
                    </div>
                  </div>
                </div>
             </div>

             {/* Fixed Footer */}
             <div className="bg-white px-10 py-5 border-t border-slate-100 flex items-center justify-end gap-4 shrink-0">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 text-slate-400 font-bold text-sm uppercase tracking-widest hover:text-slate-600 transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={handleSaveNewSample}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-800 transition-all shadow-xl shadow-primary/20 group text-sm"
                >
                  <Save className="h-5 w-5" />
                  <span>保存</span>
                  <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Sample Detail Modal with Lifecycle Traceability */}
      {isDetailsOpen && selectedSample && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsDetailsOpen(false)} />
          
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[14px] shadow-2xl relative flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100 shadow-sm">
                    <Beaker className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-black bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase tracking-widest">样品详情</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {selectedSample.id}</span>
                    </div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">{selectedSample.name}</h2>
                  </div>
               </div>
               <button 
                 onClick={() => setIsDetailsOpen(false)}
                 className="p-2 hover:bg-slate-100 rounded-lg transition-all active:scale-90"
               >
                 <X className="w-5 h-5 text-slate-400" />
               </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-8 sm:p-10 custom-scrollbar">
              <div className="max-w-4xl mx-auto space-y-12">
                {/* Barcode Tag Header Display */}
                <div className="flex flex-col md:flex-row gap-8 items-center justify-between p-8 bg-slate-50 rounded-3xl border border-slate-100 shadow-inner">
                   <div className="space-y-4 text-center md:text-left">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">样品物理身份标识</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{selectedSample.id}</p>
                      </div>
                      <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                         <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500 uppercase">样名: {selectedSample.name}</div>
                         <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500 uppercase">批次: {selectedSample.batchNumber || '20240502'}</div>
                      </div>
                   </div>
                   <div className="bg-white p-5 rounded-2xl shadow-xl ring-8 ring-slate-100/50 border border-slate-200 w-full max-w-[280px]">
                      <div className="text-center border-b border-dashed border-slate-300 pb-2 mb-3">
                        <p className="text-[14px] font-black tracking-widest text-slate-800">格林美样品标签</p>
                      </div>
                      <div className="flex flex-col items-center justify-center py-1">
                        <Barcode className="h-10 w-40 text-slate-900" />

                      </div>
                      <div className="space-y-1.5 text-[10px] font-medium border-t border-slate-200 pt-2.5 mt-2">
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">样品编号：</span>
                           <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 rounded">{selectedSample.id}</span>
                        </div>
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">车间名称：</span>
                           <span className="font-bold text-slate-800 break-all">{selectedSample.workshop}</span>
                        </div>
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">样品名称：</span>
                           <span className="font-bold text-slate-800 break-all">{selectedSample.name}</span>
                        </div>
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">批　　号：</span>
                           <span className="font-mono font-bold text-slate-800 break-all">{selectedSample.batchNumber || '--'}</span>
                        </div>
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">制样时间：</span>
                           <span className="font-mono text-slate-800 break-all">{selectedSample.time}</span>
                        </div>
                        <div className="flex items-start gap-1">
                           <span className="font-bold text-slate-400 shrink-0 select-none">送 样 人：</span>
                           <span className="font-bold text-slate-800">{selectedSample.creator || '--'}</span>
                        </div>
                        <div className="flex items-start gap-1 pt-1.5 border-t border-dashed border-slate-200">
                           <span className="font-bold text-slate-400 shrink-0 select-none">检测项目：</span>
                           <div className="flex flex-wrap gap-1">
                              {selectedSample.items && selectedSample.items.length > 0 ? (
                                 selectedSample.items.map((it, idx) => (
                                    <span key={idx} className="bg-emerald-50 text-emerald-700 font-extrabold px-1 rounded-[3px] text-[8px] border border-emerald-100/65">
                                       {getChemicalSymbol(it.name)}
                                    </span>
                                 ))
                              ) : (
                                 <span className="text-slate-400 font-bold">--</span>
                              )}
                           </div>
                        </div>
                      </div>
                   </div>
                </div>

                {/* Lifecycle Timeline */}
                <div className="space-y-12 relative px-2 sm:px-0">
                  <div className="absolute left-6 top-8 bottom-8 w-1 bg-slate-100 rounded-full" />
                  
                  {/* Step 1: Registration (Prep) */}
                  <div className="relative pl-12 sm:pl-16">
                     <div className="absolute left-0 top-0 h-12 w-12 bg-white border-4 border-slate-50 rounded-2xl flex items-center justify-center shadow-md z-10">
                        <Plus className="w-5 h-5 text-indigo-500" />
                     </div>
                     <div>
                        <div className="flex items-center justify-between mb-4">
                           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">制样记录 (Registration)</h3>
                           <p className="text-[10px] font-bold text-slate-400 uppercase">{selectedSample.time}</p>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">送样车间</p>
                                <p className="text-xs font-bold text-slate-800">{selectedSample.workshop}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品名称</p>
                                <p className="text-xs font-bold text-slate-800 font-mono tracking-tighter">{selectedSample.name}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品类型</p>
                                <p className="text-xs font-bold text-slate-800">{selectedSample.productModel || '--'}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品批次</p>
                                <p className="text-xs font-bold text-slate-800">{selectedSample.batchNumber || '--'}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">送样人</p>
                                <p className="text-xs font-bold text-primary">{selectedSample.creator}</p>
                             </div>
                          </div>
                          
                          <div className="p-5 bg-indigo-50/30 border border-indigo-100/50 rounded-2xl flex flex-wrap gap-2">
                             <div className="w-full mb-1">
                                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">需检测项目</p>
                             </div>
                             {selectedSample.items?.map((item, i) => (
                               <span key={i} className="px-3 py-1 bg-white border border-indigo-100 text-[10px] font-bold text-indigo-600 rounded-lg shadow-sm">
                                 {item.name}
                               </span>
                             ))}
                          </div>
                        </div>
                     </div>
                  </div>

                  {/* Step 2: Receipt (Submission) */}
                  <div className="relative pl-12 sm:pl-16">
                     <div className="absolute left-0 top-0 h-12 w-12 bg-white border-4 border-slate-50 rounded-2xl flex items-center justify-center shadow-md z-10">
                        <Check className="w-5 h-5 text-amber-500" />
                     </div>
                     <div>
                        <div className="flex items-center justify-between mb-4">
                           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">收样记录 (Receipt)</h3>
                           <p className="text-[10px] font-bold text-slate-400 uppercase">{(selectedSample as any).receivedAt || '2024-05-20 11:30'}</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                           <div className="space-y-1">
                              <p className="text-[9px] font-black text-slate-400 uppercase">收样人</p>
                              <p className="text-xs font-black text-amber-600">系统管理员</p>
                           </div>
                           <div className="space-y-1">
                              
                              
                           </div>
                           <div className="pt-2 border-t border-slate-200/60 mt-1">
                              <p className="text-[10px] font-black text-slate-300 italic">收样时确认项目全部完整、密封良好且随附制样单一致。</p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Step 3: Analysis Result */}
                  <div className="relative pl-12 sm:pl-16">
                     <div className="absolute left-0 top-0 h-12 w-12 bg-white border-4 border-slate-50 rounded-2xl flex items-center justify-center shadow-md z-10">
                        <FlaskConical className="w-5 h-5 text-emerald-500" />
                     </div>
                     <div className="space-y-6">
                        <div className="flex items-center justify-between">
                           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">分析结果记录 (Analysis)</h3>
                           <p className="text-[10px] font-bold text-emerald-500 uppercase font-black">{selectedSample.status === 'completed' ? '2024-05-22 14:30' : '等待结果录入'}</p>
                        </div>
                        
                        {selectedSample.status === 'completed' ? (
                          Object.entries(
                            (selectedSample.items || []).reduce((acc, item) => {
                               const standard = MOCK_DETECTION_STANDARDS.find(s => s.name === item.name);
                               const center = standard?.analysisCenter || '分光分析中心';
                               if (!acc[center]) acc[center] = [];
                               acc[center].push(item);
                               return acc;
                            }, {} as Record<string, any[]>)
                          ).map(([center, items]) => {
                            const typedItems = items as any[];
                            return (
                              <div key={center} className="space-y-3">
                                 <div className="flex items-center gap-2 pl-1">
                                    <div className="h-1 w-3 bg-emerald-500 rounded-full" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{center}</span>
                                 </div>
                                 <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                                    <table className="w-full text-left">
                                       <thead className="bg-slate-50/50">
                                          <tr>
                                             <th className="py-3 px-5 text-[10px] font-black text-slate-400 uppercase">检测项</th>
                                             <th className="py-3 px-5 text-[10px] font-black text-slate-400 uppercase">基准位</th>
                                             <th className="py-3 px-5 text-[10px] font-black text-slate-400 uppercase text-right">实测值</th>
                                             <th className="py-3 px-5 text-[10px] font-black text-slate-400 uppercase text-center">结论</th>
                                          </tr>
                                       </thead>
                                       <tbody className="divide-y divide-slate-100">
                                          {typedItems.map((item, idx) => (
                                             <tr key={idx} className="group">
                                                <td className="py-3.5 px-5">
                                                   <p className="text-xs font-black text-slate-700">{item.name}</p>
                                                   <p className="text-[9px] font-bold text-slate-400">{item.method}</p>
                                                </td>
                                                <td className="py-3.5 px-5">
                                                   <span className="text-[10px] font-black text-slate-400 uppercase">{item.standard} {item.unit}</span>
                                                </td>
                                                <td className="py-3.5 px-5 text-right">
                                                   <span className="text-xs font-black text-primary italic font-mono">1.25 {item.unit}</span>
                                                </td>
                                                <td className="py-3.5 px-5 text-center">
                                                   <span className="px-2 py-0.5 bg-emerald-500 text-white text-[9px] font-black rounded-full uppercase shadow-lg shadow-emerald-500/20">合格</span>
                                                </td>
                                             </tr>
                                          ))}
                                       </tbody>
                                    </table>
                                 </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="py-8 bg-slate-50 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-300">
                             <Clock className="w-8 h-8 mb-2 opacity-20" />
                             <p className="text-xs font-bold uppercase tracking-widest">任务正在流转中，暂无分析数据</p>
                          </div>
                        )}
                     </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex items-center justify-end shrink-0">
               <button 
                 onClick={() => setIsDetailsOpen(false)}
                 className="px-8 py-2.5 bg-primary text-white rounded-lg text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
               >
                 关闭详情
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Append Standard Items Selection Modal */}
      {isAddItemModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsAddItemModalOpen(false)} />
          <div className="bg-slate-50 rounded-[20px] w-full max-w-2xl shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[85vh] border border-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-black text-slate-900">选择检测项目</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">从系统检测项目标准库中勾选追加项目</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsAddItemModalOpen(false)} 
                className="p-1 h-8 w-8 flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-slate-100 bg-white shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="输入检测项目名称、评定标准、方法搜索..." 
                  value={addItemSearch}
                  onChange={(e) => setAddItemSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 transition-colors text-slate-700"
                />
              </div>
            </div>

            {/* Standards List Table */}
            <div className="flex-1 overflow-y-auto p-4 bg-white">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold">
                    <th className="py-2.5 px-3 w-10 text-center">选择</th>
                    <th className="py-2.5 px-3">判定指标/名称</th>
                    <th className="py-2.5 px-3">标准范围</th>
                    <th className="py-2.5 px-3">单位</th>

                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                  {MOCK_DETECTION_STANDARDS
                    .filter(std => {
                      const searchLower = addItemSearch.toLowerCase();
                      return std.name.toLowerCase().includes(searchLower) ||
                        std.standard.toLowerCase().includes(searchLower) ||
                        (std.method && std.method.toLowerCase().includes(searchLower)) ||
                        (std.analysisCenter && std.analysisCenter.toLowerCase().includes(searchLower));
                    })
                    .map((std) => {
                      const isChecked = selectedStandardIds.includes(std.id);
                      return (
                        <tr 
                          key={std.id} 
                          onClick={() => {
                            if (isChecked) {
                              setSelectedStandardIds(selectedStandardIds.filter(id => id !== std.id));
                            } else {
                              setSelectedStandardIds([...selectedStandardIds, std.id]);
                            }
                          }}
                          className={cn(
                            "hover:bg-slate-50/80 cursor-pointer transition-colors",
                            isChecked && "bg-primary/5 hover:bg-primary/10"
                          )}
                        >
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <input 
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedStandardIds([...selectedStandardIds, std.id]);
                                } else {
                                  setSelectedStandardIds(selectedStandardIds.filter(id => id !== std.id));
                                }
                              }}
                              className="h-4 w-4 rounded text-primary focus:ring-primary border-slate-300 cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-3 font-sans font-bold text-slate-800">
                            <div className="flex flex-col">
                              <span>{std.name}</span>
                              <span className="text-[8px] text-slate-400 font-normal">
                                方法: {std.method || '--'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-extrabold">{std.standard}</td>
                          <td className="py-3 px-3">{std.unit}</td>

                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-slate-500">已选择 {selectedStandardIds.length} 项检测指标</span>
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 text-xs font-bold transition-colors"
                >
                  取消
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    const selectedItems = MOCK_DETECTION_STANDARDS.filter(s => selectedStandardIds.includes(s.id));
                    const itemsToAppend = selectedItems.map(s => ({
                      name: s.name,
                      standard: s.standard,
                      unit: s.unit,
                      method: s.method
                    }));

                    const uniqueToAppend = itemsToAppend.filter(item => 
                      !newSampleItems.some(existing => existing.name === item.name)
                    );

                    setNewSampleItems([...newSampleItems, ...uniqueToAppend]);
                    setIsAddItemModalOpen(false);
                  }}
                  className="px-5 py-2.5 bg-primary text-white text-xs font-extrabold rounded-xl hover:bg-emerald-800 transition-all shadow-md shadow-primary/10 active:scale-95"
                >
                  确认追加 ({selectedStandardIds.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
