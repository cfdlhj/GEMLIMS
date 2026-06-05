import React, { useState } from 'react';
import { 
  Barcode, 
  Search, 
  CheckCircle2, 
  History, 
  Package, 
  MapPin, 
  User, 
  Clock,
  ArrowRight,
  Info,
  FlaskConical,
  ClipboardList,
  Plus,
  Check,
  X,
  Beaker
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_DETECTION_STANDARDS } from '../constants';
import { SampleRecord } from '../types';
import { db_getSamples, db_updateSample } from '../lib/db';

export const ReceiptManagement = () => {
  const [activeTab, setActiveTab] = useState<'scan' | 'list'>('scan');
  const [scanResult, setScanResult] = useState<SampleRecord | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [workshopFilter, setWorkshopFilter] = useState('全部车间');
  const [modelFilter, setModelFilter] = useState('全部样品类型');
  const [dateFilter, setDateFilter] = useState('');
  
  const [allReceipts, setAllReceipts] = useState<SampleRecord[]>(() =>
    db_getSamples().filter(s => s.status === 'analyzing' || s.status === 'submitted' || s.status === 'completed')
  );
  const [selectedSample, setSelectedSample] = useState<SampleRecord | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const existingModels = Array.from(new Set(allReceipts.map(s => s.productModel).filter(Boolean))) as string[];

  const handleViewDetails = (sample: SampleRecord) => {
    setSelectedSample(sample);
    setIsDetailsOpen(true);
  };

  const filteredReceipts = allReceipts.filter(s => {
    const matchesSearch = !searchQuery || s.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesWorkshop = workshopFilter === '全部车间' || s.workshop === workshopFilter;
    const matchesModel = modelFilter === '全部样品类型' || s.productModel === modelFilter;
    const matchesDate = !dateFilter || s.time.includes(dateFilter);
    
    return matchesSearch && matchesWorkshop && matchesModel && matchesDate;
  });

  const simulateScan = () => {
    setIsScanning(true);
    // Simulate API delay
    setTimeout(() => {
      // Pick a random pending sample to "scan"
      const pending = db_getSamples().find(s => s.status === 'pending');
      setScanResult(pending || db_getSamples()[0]);
      setIsScanning(false);
    }, 1500);
  };

  const confirmReceipt = () => {
    if (scanResult) {
      const receivedSample = { ...scanResult, status: 'analyzing' as const, node: '分析室' };
      db_updateSample(receivedSample);
      setAllReceipts(db_getSamples().filter(s => s.status === 'analyzing' || s.status === 'submitted' || s.status === 'completed'));
      setScanResult(null);
      // In a real app, this would be an API call
      alert('收样成功！样品已转入分析阶段。');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-start mb-2">
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button 
            onClick={() => setActiveTab('scan')}
            className={cn(
              "px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'scan' ? "bg-primary text-white shadow-md shadow-primary/20" : "text-slate-400 hover:text-slate-600"
            )}
          >
            扫码收样
          </button>
          <button 
            onClick={() => setActiveTab('list')}
            className={cn(
              "px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'list' ? "bg-primary text-white shadow-md shadow-primary/20" : "text-slate-400 hover:text-slate-600"
            )}
          >
            收样记录
          </button>
        </div>
      </div>

      {activeTab === 'scan' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-280px)]">
          {/* Scanner Simulation */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col items-center justify-center p-12 relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
            
            <div className="relative w-72 h-72 mb-8">
              {/* Animated Scan Box */}
              <div className="absolute inset-0 border-2 border-primary/20 rounded-3xl" />
              <div className="absolute -inset-px border-2 border-primary rounded-3xl clip-corners" />
              
              <div className={cn(
                "w-full h-full flex flex-col items-center justify-center p-8 transition-opacity duration-300",
                isScanning ? "opacity-30" : "opacity-100"
              )}>
                <Barcode className="w-32 h-32 text-primary/40 mb-4" />
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">等待扫描...</p>
              </div>

              {isScanning && (
                <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_15px_rgba(0,107,53,0.5)] animate-scan-beam" />
              )}
            </div>

            <button 
              onClick={simulateScan}
              disabled={isScanning}
              className="px-10 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest flex items-center gap-3 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 shadow-lg shadow-primary/30"
            >
              {isScanning ? '正在处理...' : '模拟扫码收样'}
              <Barcode className="w-5 h-5" />
            </button>
            
            <p className="mt-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Info className="w-3 h-3" />
              请对准样品标签上的条形码进行扫描
            </p>
          </div>

          {/* Scan Preview / Result */}
          <div className="bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center min-h-[500px]">
             {scanResult ? (
               <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200">
                    <div className="flex items-start justify-between mb-8">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-black px-2 py-1 bg-primary/10 text-primary rounded ring-1 ring-primary/20 uppercase">待收样</span>
                          <span className="text-xs font-bold text-slate-400">ID: {scanResult.id}</span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight">{scanResult.name}</h3>
                      </div>
                      <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                        <Package className="w-8 h-8 text-slate-300" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-6 mb-8">
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <MapPin className="w-3 h-3" /> 送样车间
                          </p>
                          <p className="text-sm font-bold text-slate-700">{scanResult.workshop}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Package className="w-3 h-3" /> 样品类型
                          </p>
                          <p className="text-sm font-bold text-slate-700">{scanResult.productModel || '--'}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Package className="w-3 h-3" /> 批次号
                          </p>
                          <p className="text-sm font-bold text-slate-700">{scanResult.batchNumber || '--'}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <User className="w-3 h-3" /> 送样人
                          </p>
                          <p className="text-sm font-bold text-slate-700">{scanResult.creator}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Clock className="w-3 h-3" /> 收样时间
                          </p>
                          <p className="text-sm font-bold text-slate-700">{scanResult.time}</p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            
                          </p>
                          
                       </div>
                    </div>

                    <div className="space-y-3">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <ClipboardList className="w-3 h-3" /> 检测项目清单
                       </p>
                       <div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden">
                          <table className="w-full text-left text-[10px]">
                             <thead className="bg-slate-100/50">
                                <tr>
                                   <th className="py-2 px-4 font-black text-slate-400">检测项</th>
                                   <th className="py-2 px-4 font-black text-slate-400">标准</th>
                                   <th className="py-2 px-4 font-black text-slate-400">单位</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-slate-200/50">
                                {scanResult.items?.map((item, idx) => (
                                   <tr key={idx}>
                                      <td className="py-2 px-4 font-bold text-slate-600">{item.name}</td>
                                      <td className="py-2 px-4 font-black text-primary font-mono">{item.standard}</td>
                                      <td className="py-2 px-4 text-slate-400">{item.unit}</td>
                                   </tr>
                                ))}
                                {(!scanResult.items || scanResult.items.length === 0) && (
                                   <tr>
                                      <td colSpan={3} className="py-4 text-center text-slate-300 font-bold italic">未配置检测项目</td>
                                   </tr>
                                )}
                             </tbody>
                          </table>
                       </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-slate-100 flex gap-4">
                       <button 
                         onClick={() => setScanResult(null)}
                         className="flex-1 px-6 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
                       >
                         重新扫描
                       </button>
                       <button 
                         onClick={confirmReceipt}
                         className="flex-[2] px-6 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95"
                       >
                         确认收样
                         <CheckCircle2 className="w-5 h-5" />
                       </button>
                    </div>
                  </div>
               </div>
             ) : (
               <div className="flex flex-col items-center text-center max-w-xs">
                 <div className="w-20 h-20 bg-slate-200/50 rounded-full flex items-center justify-center mb-6">
                    <Barcode className="w-10 h-10 text-slate-300" />
                 </div>
                 <h4 className="text-lg font-black text-slate-400 tracking-tight mb-2">未获取样品信息</h4>
                 <p className="text-sm text-slate-400 font-medium">请点击左侧按钮模拟扫描条形码，获取样品详情后确认收样。</p>
               </div>
             )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Enhanced Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <select 
                value={workshopFilter}
                onChange={(e) => setWorkshopFilter(e.target.value)}
                className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-600 outline-none hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <option>全部车间</option>
                <option>一车间</option>
                <option>二车间</option>
                <option>三车间</option>
              </select>

              <select 
                value={modelFilter}
                onChange={(e) => setModelFilter(e.target.value)}
                className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-600 outline-none hover:bg-slate-100 transition-colors cursor-pointer animate-fade-in"
              >
                <option value="全部样品类型">全部样品类型</option>
                {existingModels.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>

              <div className="relative">
                <input 
                  type="date" 
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="pl-4 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-500 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                   <History className="w-5 h-5 text-primary" />
                   <h3 className="font-black text-slate-800 tracking-tight uppercase">收样记录明细</h3>
                </div>
                <div className="text-[10px] font-bold text-slate-400">
                  共找到 {filteredReceipts.length} 条记录
                </div>
             </div>
             
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-slate-50/80">
                    <tr>
                      <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品编号</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品名称</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品类型</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">批次</th>
                      
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">送样人</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">送样车间</th>
                      <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">收样时间</th>
                      <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReceipts.map((sample) => (
                      <tr key={sample.id} onClick={() => handleViewDetails(sample)} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                        <td className="py-5 px-8">
                          <span className="text-[10px] font-black text-primary bg-primary/5 px-2 py-1 rounded ring-1 ring-primary/10">{sample.id}</span>
                        </td>
                        <td className="py-5 px-6">
                          <div className="font-bold text-slate-800">{sample.name}</div>
                        </td>
                        <td className="py-5 px-6">
                          <span className="text-xs font-bold text-slate-500">{sample.productModel || '--'}</span>
                        </td>
                        <td className="py-5 px-6">
                           <span className="text-xs font-mono font-bold text-slate-500">{sample.batchNumber || '20240502'}</span>
                        </td>
                        <td className="py-5 px-6">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                             <User className="w-3 h-3 text-slate-300" />
                             {sample.creator}
                          </div>
                        </td>
                        <td className="py-5 px-6">
                          <span className="text-xs font-bold text-slate-500">{sample.workshop}</span>
                        </td>
                        <td className="py-5 px-6">
                          <span className="text-[10px] text-slate-400 font-medium">{sample.time}</span>
                        </td>
                        <td className="py-5 px-8 text-right">
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               handleViewDetails(sample);
                             }}
                             className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                           >
                              查看详情
                           </button>
                        </td>
                      </tr>
                    ))}
                    {filteredReceipts.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-20 text-center">
                          <div className="flex flex-col items-center">
                            <ClipboardList className="w-12 h-12 text-slate-200 mb-4" />
                            <p className="text-sm font-bold text-slate-400">未找到相关记录</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
               </table>
             </div>
             
             <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
                <button className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-primary transition-colors">
                  查看全部历史记录
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Detailed Lifecycle Modal */}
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
                   <div className="bg-white p-4 rounded-2xl shadow-xl ring-8 ring-slate-100/50 border border-slate-100">
                      <div className="text-center mb-2">
                        <p className="text-[8px] font-black tracking-widest uppercase opacity-40">GEM INDUSTRY LABEL</p>
                      </div>
                      <Barcode className="h-16 w-40 text-slate-900" />
                      <div className="mt-2 text-center">
                        <p className="text-[10px] font-mono font-black text-slate-400">{selectedSample.id}</p>
                      </div>
                   </div>
                </div>

                {/* Lifecycle Timeline */}
                <div className="space-y-12 relative px-2 sm:px-0">
                  <div className="absolute left-6 top-8 bottom-8 w-1 bg-slate-100 rounded-full" />
                  
                  {/* Step 1: Registration */}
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
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">制样人</p>
                                <p className="text-xs font-bold text-slate-800">{selectedSample.creator || '张工'}</p>
                             </div>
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
                                <p className="text-xs font-bold text-primary">{selectedSample.creator || '张工'}</p>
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

                  {/* Step 2: Receipt */}
                  <div className="relative pl-12 sm:pl-16">
                     <div className="absolute left-0 top-0 h-12 w-12 bg-white border-4 border-slate-50 rounded-2xl flex items-center justify-center shadow-md z-10">
                        <Check className="w-5 h-5 text-amber-500" />
                     </div>
                     <div>
                        <div className="flex items-center justify-between mb-4">
                           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">收样记录 (Receipt)</h3>
                           <p className="text-[10px] font-bold text-slate-400 uppercase">2024-05-20</p>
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
    </div>
  );
};
