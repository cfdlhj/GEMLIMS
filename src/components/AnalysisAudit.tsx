import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  X,
  Check,
  RotateCcw,
  MessageSquare,
  ChevronDown,
  Calendar,
  Layers,
  Sparkles,
  Info,
  ChevronRight,
  ChevronLeft,
  User,
  ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db_getSamples, db_saveSamples, db_updateSample } from '../lib/db';
import { SampleRecord } from '../types';

export const AnalysisAudit = () => {
  const [samples, setSamples] = useState<SampleRecord[]>(() => db_getSamples());
  const [activeTab, setActiveTab] = useState<'pending' | 'completed' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [workshopFilter, setWorkshopFilter] = useState('ALL');
  const [prepDateFilter, setPrepDateFilter] = useState('');
  const [sampleTypeFilter, setSampleTypeFilter] = useState('ALL');
  const [selectedSample, setSelectedSample] = useState<SampleRecord | null>(null);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, workshopFilter, activeTab, prepDateFilter, sampleTypeFilter]);
  
  // Track selected items to return/reject
  const [rejectedItemNames, setRejectedItemNames] = useState<string[]>([]);
  const [itemRemarks, setItemRemarks] = useState<Record<string, string>>({});

  React.useEffect(() => {
    setRejectedItemNames([]);
    if (selectedSample) {
      const initialRemarks: Record<string, string> = {};
      selectedSample.items?.forEach(it => {
        initialRemarks[it.name] = it.remark || '';
      });
      setItemRemarks(initialRemarks);
    } else {
      setItemRemarks({});
    }
  }, [selectedSample?.id]);
  
  // Rejection dialog state
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Alert/Success messages
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleRefresh = () => {
    setSamples(db_getSamples());
    showToast('数据已刷新', 'info');
  };

  const existingSampleTypes = Array.from(new Set(samples.map(s => s.productModel).filter(Boolean) as string[]));
  const existingWorkshops = Array.from(new Set(samples.map(s => s.workshop).filter(Boolean) as string[]));

  // Filter logic
  const filteredSamples = samples.filter(s => {
    const isPendingAudit = s.status === 'submitted';
    const isCompleted = s.status === 'completed';
    const isRejected = s.status === 'analyzing' && !!s.rejectionRemark;
    
    const matchesTab = 
      activeTab === 'pending' ? isPendingAudit : 
      activeTab === 'completed' ? isCompleted : 
      isRejected;
    const matchesWorkshop = workshopFilter === 'ALL' || s.workshop === workshopFilter;
    const matchesSampleType = sampleTypeFilter === 'ALL' || s.productModel === sampleTypeFilter;
    const matchesPrepDate = !prepDateFilter || s.time.toLowerCase().includes(prepDateFilter.toLowerCase().trim());
    const matchesKeyword = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (s.batchNumber && s.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()));
                           
    return matchesTab && matchesWorkshop && matchesSampleType && matchesPrepDate && matchesKeyword;
  });

  const totalPages = Math.ceil(filteredSamples.length / itemsPerPage);
  const paginatedSamples = filteredSamples.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Calculate metrics
  const pendingCount = samples.filter(s => s.status === 'submitted').length;
  const approvedCount = samples.filter(s => s.status === 'completed').length;
  const returnedCount = samples.filter(s => s.status === 'analyzing' && s.rejectionRemark).length;

  // Handle Approve
  const handleApprove = (sample: SampleRecord) => {
    const updated = {
      ...sample,
      status: 'completed' as const,
      // Mark all items as approved
      items: sample.items?.map(it => ({ ...it, status: 'approved' as const })) || [],
      // Clear rejection remark upon successful approval
      rejectionRemark: undefined
    };
    db_updateSample(updated);
    setSamples(db_getSamples());
    setSelectedSample(null);
    showToast(`样品批次号 ${sample.id} 审核通过，数据已归档！`, 'success');
  };

  // Trigger Return/Rejection Setup
  const triggerReject = (sample: SampleRecord) => {
    setSelectedSample(sample);
    
    // Auto-construct a dynamic rejection reason from inline item remarks if provided
    const activeRejectedNames = rejectedItemNames.length > 0 
      ? rejectedItemNames 
      : (sample.items || []).map(it => it.name);
      
    const aggregatedRemarks = activeRejectedNames
      .map(name => {
        const itemReason = itemRemarks[name]?.trim();
        return itemReason ? `【${name}】${itemReason}` : `【${name}】待核对`;
      })
      .join('；');

    setRejectionReason(aggregatedRemarks || '');
    setIsRejectDialogOpen(true);
  };

  // Save Return/Rejection
  const handleConfirmReject = () => {
    if (!rejectionReason.trim()) {
      showToast('请填写退回修改的原因，以便分析师了解具体问题', 'error');
      return;
    }
    if (!selectedSample) return;

    // Determine which items are rejected
    const finalRejectedNames = rejectedItemNames.length > 0 
      ? rejectedItemNames 
      : (selectedSample.items || []).map(it => it.name);

    const updatedItems = selectedSample.items?.map(it => {
      if (finalRejectedNames.includes(it.name)) {
        return { 
          ...it, 
          status: 'rejected' as const,
          remark: itemRemarks[it.name]?.trim() || '需重新校准测定'
        };
      } else {
        // Unselected items can be marked as 'approved' and locked.
        return { ...it, status: 'approved' as const, remark: undefined };
      }
    }) || [];

    const updated = {
      ...selectedSample,
      status: 'analyzing' as const, // Change back to Analyzing
      items: updatedItems,
      rejectionRemark: `${rejectionReason.trim()} (被退回项目: ${finalRejectedNames.join('、')})`,
    };

    db_updateSample(updated);
    setSamples(db_getSamples());
    setIsRejectDialogOpen(false);
    setSelectedSample(null);
    showToast(`样品批次号 ${updated.id} 已退回修改！`, 'info');
  };

  // Helper to trace if result matches the standard (simple comparator mock)
  const isOutOfRange = (content: string, standard: string) => {
    if (!content) return false;
    const val = parseFloat(content);
    if (isNaN(val)) return false;

    // e.g. "> 20.5"
    if (standard.startsWith('>')) {
      const limit = parseFloat(standard.replace('>', '').trim());
      return val <= limit;
    }
    // e.g. "< 0.05"
    if (standard.startsWith('<')) {
      const limit = parseFloat(standard.replace('<', '').trim());
      return val >= limit;
    }
    // e.g. "50.0 - 55.0"
    if (standard.includes('-')) {
      const parts = standard.split('-').map(p => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return val < parts[0] || val > parts[1];
      }
    }
    return false;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-16">
      {/* Toast Alert */}
      {toast && (
        <div className={cn(
          "fixed top-6 right-6 z-[100] px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 border",
          toast.type === 'success' ? "bg-emerald-50 border-emerald-200 text-emerald-800" :
          toast.type === 'info' ? "bg-blue-50 border-blue-200 text-blue-800" :
          "bg-rose-50 border-rose-200 text-rose-800"
        )}>
          {toast.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          {toast.type === 'info' && <Info className="h-5 w-5 text-blue-500" />}
          {toast.type === 'error' && <AlertCircle className="h-5 w-5 text-rose-500" />}
          <span className="text-xs font-bold">{toast.message}</span>
        </div>
      )}





      {/* Main Workspace Workspace Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Menu Tab Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-start">
          <div className="flex space-x-2 bg-slate-50 p-1.5 rounded-2xl">
            <button
              onClick={() => { setActiveTab('pending'); setSelectedSample(null); }}
              className={cn(
                "px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all",
                activeTab === 'pending'
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-400 hover:text-slate-700"
              )}
            >
              待审核 ({pendingCount})
            </button>
            <button
              onClick={() => { setActiveTab('completed'); setSelectedSample(null); }}
              className={cn(
                "px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all",
                activeTab === 'completed'
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-400 hover:text-slate-700"
              )}
            >
              已审核 ({approvedCount})
            </button>
            <button
              onClick={() => { setActiveTab('rejected'); setSelectedSample(null); }}
              className={cn(
                "px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all",
                activeTab === 'rejected'
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-400 hover:text-slate-700"
              )}
            >
              已退回 ({returnedCount})
            </button>
          </div>
        </div>

        {/* Filter Area under tabs */}
        <div className="p-6 bg-slate-50/10 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 送样车间 Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">送样车间</label>
            <div className="relative">
              <select
                value={workshopFilter}
                onChange={(e) => setWorkshopFilter(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 focus:bg-white transition-all appearance-none text-slate-600"
              >
                <option value="ALL">全部送样车间</option>
                {existingWorkshops.map(workshop => (
                  <option key={workshop} value={workshop}>{workshop}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* 样品类型 Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">样品类型</label>
            <div className="relative">
              <select
                value={sampleTypeFilter}
                onChange={(e) => setSampleTypeFilter(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer hover:bg-slate-100 focus:bg-white transition-all appearance-none text-slate-600"
              >
                <option value="ALL">全部样品类型</option>
                {existingSampleTypes.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* 制样日期 Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">制样日期</label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="YYYY-MM-DD"
                value={prepDateFilter}
                onChange={(e) => setPrepDateFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-primary/10 transition-all text-slate-700 placeholder-slate-300"
              />
            </div>
          </div>

          {/* 关键词搜索 Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">关键词搜索</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="搜索化学名/单号/批次..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-primary/10 transition-all text-slate-700 placeholder-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Table List of Samples */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-150 text-slate-400 font-black">
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">样品编号</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">样品名称</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">样品类型</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">生产批次</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">送样车间</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072] text-center">指标检测进度</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072]">制样时间</th>
                <th className="py-4 px-6 text-[10px] uppercase tracking-widest text-[#566072] text-center">状态</th>
                <th className="py-4 px-6 text-right text-[10px] uppercase tracking-widest text-[#566072]">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
              {paginatedSamples.length > 0 ? (
                paginatedSamples.map((sampleRecord) => {
                  const hasObviousWarning = sampleRecord.items?.some(it => 
                    it.content && isOutOfRange(it.content, it.standard)
                  );
                  const filledCount = sampleRecord.items ? sampleRecord.items.filter(it => it.content).length : 0;
                  const totalCount = sampleRecord.items ? sampleRecord.items.length : 0;

                  return (
                    <tr 
                      key={sampleRecord.id}
                      onClick={() => setSelectedSample(sampleRecord)}
                      className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-6">
                        <span className="text-xs font-mono font-black text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
                          #{sampleRecord.id}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-850">{sampleRecord.name}</span>
                          {hasObviousWarning && (
                            <span className="inline-flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-rose-200 animate-pulse" title="检测到偏差警告" />
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-slate-500 font-extrabold">{sampleRecord.productModel || '--'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-slate-500 font-mono tracking-tighter">{sampleRecord.batchNumber || '--'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-slate-600">{sampleRecord.workshop}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-xs font-black text-slate-500">
                          {filledCount}/{totalCount} 项
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs text-slate-400 font-medium">{sampleRecord.time}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        {sampleRecord.status === 'submitted' && (
                          <span className="inline-flex text-[9px] font-black bg-amber-50 text-amber-600 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-amber-100">
                            待审核
                          </span>
                        )}
                        {sampleRecord.status === 'completed' && (
                          <span className="inline-flex text-[9px] font-black bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-100">
                            已通过
                          </span>
                        )}
                        {sampleRecord.status === 'analyzing' && sampleRecord.rejectionRemark && (
                          <span className="inline-flex text-[9px] font-black bg-rose-50 text-rose-500 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-rose-100">
                            已退回修改
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {sampleRecord.status === 'completed' || (sampleRecord.status === 'analyzing' && sampleRecord.rejectionRemark) ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSample(sampleRecord);
                            }}
                            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-black tracking-wider uppercase transition-colors"
                          >
                            详情
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSample(sampleRecord);
                            }}
                            className="px-3.5 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-[10px] font-black tracking-wider uppercase transition-colors"
                          >
                            审核
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-300 shadow-inner mb-4">
                        <ShieldCheck className="h-8 w-8" />
                      </div>
                      <p className="text-sm font-black text-slate-400 uppercase tracking-widest">暂无代审核记录</p>
                      <p className="text-xs text-slate-400 mt-1">切换车间、状态条件或等待分析中心提交新样品。</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {filteredSamples.length > 0 && (
          <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[11px] text-slate-400 font-bold">
              显示第 {(currentPage - 1) * itemsPerPage + 1} 至 {Math.min(currentPage * itemsPerPage, filteredSamples.length)} 条，共 {filteredSamples.length} 条记录
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 active:scale-95 disabled:scale-100 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-7 h-7 text-xs font-black rounded-lg transition-all",
                    currentPage === page 
                      ? "bg-primary text-white shadow-sm" 
                      : "text-slate-400 hover:bg-slate-150"
                  )}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 active:scale-95 disabled:scale-100 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DETAILED AUDIT MODAL DIALOG */}
      {selectedSample && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop screen */}
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm shadow-2xl" onClick={() => setSelectedSample(null)} />

          {/* Dialog Panel Container */}
          <div className="bg-white rounded-3xl shadow-2xl relative w-full max-w-4xl max-h-[85vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
            {/* Header info */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-20">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black bg-primary text-white px-2 py-0.5 rounded uppercase tracking-wider">
                    化学分析验证单复核
                  </span>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase font-mono">
                    #{selectedSample.id}
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-850 tracking-tight leading-none">
                  {selectedSample.name}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedSample(null)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content box */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Summary of Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100 text-left">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase block">生产批次</span>
                  <span className="text-xs font-black text-slate-800">{selectedSample.batchNumber || '--'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase block">样品类型</span>
                  <span className="text-xs font-black text-slate-800">{selectedSample.productModel || '--'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase block">来自车间</span>
                  <span className="text-xs font-black text-slate-800">{selectedSample.workshop}</span>
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase block">送样人员</span>
                  <span className="text-xs font-black text-slate-850">{selectedSample.creator || '王工'}</span>
                </div>
              </div>

              {/* Dev-log / Rejected reason if already rejected */}
              {selectedSample.rejectionRemark && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex gap-3.5 mt-4 text-left">
                  <div className="h-8 w-8 bg-white border border-rose-100 rounded-xl flex items-center justify-center scale-90 shrink-0 text-rose-500">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-wider text-rose-500">
                      退回整改批注
                    </p>
                    <p className="text-xs font-bold text-rose-700 leading-relaxed mt-0.5">
                      {selectedSample.rejectionRemark}
                    </p>
                  </div>
                </div>
              )}

              {/* TABLE OF ITEM DETAILS */}
              <div className="space-y-4 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    各项指标数据校对
                  </h3>
                  {selectedSample.status === 'submitted' && (
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      已标记 <span className="text-rose-500 font-extrabold">{rejectedItemNames.length}</span> 个项目准备退回
                    </span>
                  )}
                </div>
                
                <div className="border border-slate-150 rounded-2xl bg-white overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-black">
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px]">指标项目</th>
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px]">化验基准 (Standard)</th>
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px] text-right">化验测定值 (Reading)</th>
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px] text-center">系统判定</th>
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px] text-center">审核状态/评定</th>
                        <th className="py-3 px-4 uppercase tracking-widest text-[9px] text-left">退审备注/原因</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-650 font-bold">
                      {selectedSample.items && selectedSample.items.map((item, index) => {
                        const isAbnormal = item.content ? isOutOfRange(item.content, item.standard) : false;
                        const isCurrentlyRejected = rejectedItemNames.includes(item.name);
                        const databaseItemStatus = item.status;
                        
                        return (
                          <tr key={index} className={cn("hover:bg-slate-50/50 transition-colors", isCurrentlyRejected ? "bg-rose-50/30" : isAbnormal ? "bg-rose-50/10" : "")}>
                            <td className="py-3.5 px-4 font-black text-slate-800">
                              <span>{item.name}</span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 font-mono tracking-tighter">{item.standard} {item.unit}</td>
                            <td className="py-3.5 px-4 text-right text-slate-900 text-sm font-black font-mono tracking-tighter">
                              {item.content ? (
                                <span>{item.content} <span className="text-[10px] font-bold text-slate-300">{item.unit}</span></span>
                              ) : (
                                <span className="text-slate-300 italic font-medium text-xs">未测定</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {item.content ? (
                                isAbnormal ? (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-rose-50 text-rose-500 rounded text-[9px] font-black uppercase tracking-wide border border-rose-100">
                                    <AlertCircle className="h-3 w-3" />
                                    偏离基准
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-500 rounded text-[9px] font-black uppercase tracking-wide border border-emerald-100">
                                    <Check className="h-3 w-3 stroke-[3]" />
                                    正常
                                  </span>
                                )
                              ) : (
                                <span className="text-slate-300">-</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              {selectedSample.status === 'submitted' ? (
                                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 shrink-0 select-none">
                                  <button
                                    type="button"
                                    onClick={() => setRejectedItemNames(prev => prev.filter(name => name !== item.name))}
                                    className={cn(
                                      "px-2.5 py-1 rounded-md text-[9px] font-black uppercase transition-all tracking-wide",
                                      !isCurrentlyRejected 
                                        ? "bg-white text-emerald-600 shadow-sm border border-slate-200/40" 
                                        : "text-slate-400 hover:text-slate-600"
                                    )}
                                  >
                                    通过
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!isCurrentlyRejected) {
                                        setRejectedItemNames(prev => [...prev, item.name]);
                                      }
                                    }}
                                    className={cn(
                                      "px-2.5 py-1 rounded-md text-[9px] font-black uppercase transition-all tracking-wide",
                                      isCurrentlyRejected 
                                        ? "bg-rose-500 text-white shadow-sm" 
                                        : "text-slate-400 hover:text-rose-500"
                                    )}
                                  >
                                    退回
                                  </button>
                                </div>
                              ) : (
                                <div>
                                  {databaseItemStatus === 'rejected' ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-full text-[9px] font-black uppercase">
                                      退回重测
                                    </span>
                                  ) : databaseItemStatus === 'approved' || selectedSample.status === 'completed' ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[9px] font-black uppercase">
                                      已校准通过
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[9px] font-black uppercase">
                                      待复核
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-4 text-left">
                              {selectedSample.status === 'submitted' ? (
                                <input
                                  type="text"
                                  value={itemRemarks[item.name] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItemRemarks(prev => ({
                                      ...prev,
                                      [item.name]: val
                                    }));
                                    if (val.trim() && !isCurrentlyRejected) {
                                      setRejectedItemNames(prev => [...prev, item.name]);
                                    }
                                  }}
                                  placeholder={isCurrentlyRejected ? "输入具体退审原因..." : "标记'退回'即可在此输入原因"}
                                  className={cn(
                                    "w-full max-w-[240px] px-3 py-1.5 text-xs border rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 text-slate-700",
                                    isCurrentlyRejected 
                                      ? "bg-rose-50/40 border-rose-200 placeholder-rose-300" 
                                      : "bg-slate-50 border-slate-200/80 placeholder-slate-400 opacity-60 hover:opacity-100 focus:opacity-100"
                                  )}
                                />
                              ) : (
                                <span className={cn(
                                  "text-[11px] font-medium block max-w-[240px] truncate",
                                  item.remark ? "text-slate-600 font-bold" : "text-slate-300 italic"
                                )} title={item.remark}>
                                  {item.remark || '-'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="p-6 border-t border-slate-150 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-end gap-3 sticky bottom-0 z-10">
              {selectedSample.status === 'submitted' ? (
                <>
                  <button
                    onClick={() => setSelectedSample(null)}
                    className="w-full sm:w-auto px-6 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (rejectedItemNames.length > 0) {
                        triggerReject(selectedSample);
                      } else {
                        handleApprove(selectedSample);
                      }
                    }}
                    className="w-full sm:w-auto px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-700/20 cursor-pointer"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                    提交
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setSelectedSample(null)}
                  className="w-full sm:w-auto px-6 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
                >
                  关闭
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* REJECTION POPUP DRAWER/DIALOG */}
      {isRejectDialogOpen && selectedSample && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          {/* Backdrop screen */}
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsRejectDialogOpen(false)} />

          {/* Dialog Container */}
          <div className="bg-white rounded-3xl shadow-2xl relative w-full max-w-md p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center border border-rose-100">
                  <RotateCcw className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="font-black text-slate-800 tracking-tight leading-none text-base">
                    退回分析人员
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-1">
                    样品: {selectedSample.name} ({selectedSample.id})
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsRejectDialogOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
                  请详细说明退回退审原因 (退审意见为必填项) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="例如: 镍含量化验测定值偏离出标准区间较多，请校核化验原始滴定管线是否吸附，并在精修后重测上报。"
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 text-slate-700"
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                <div>
                  <p className="text-[9px] font-black uppercase text-rose-500 leading-none mb-1 text-left">
                    拟退回检测指标 ({rejectedItemNames.length > 0 ? rejectedItemNames.length : "全部"})
                  </p>
                  <p className="text-[10px] text-slate-600 font-bold text-left leading-relaxed">
                    {rejectedItemNames.length > 0 
                      ? rejectedItemNames.join('、') 
                      : "未勾选具体指标（默认全部退回重测）"}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200/60">
                  <p className="text-[9px] font-black uppercase text-slate-400 leading-none mb-1 text-left">
                    退审机制说明
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium text-left leading-relaxed">
                    退回后，仅被退回的指标在分析台呈开放编辑状态，其他未退回项将锁死。分析室精修重测并提交。
                  </p>
                </div>
              </div>

              {/* Confirm / Save Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setIsRejectDialogOpen(false)}
                  className="px-5 py-2 text-slate-400 text-xs font-bold uppercase tracking-wider hover:text-slate-600"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmReject}
                  className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-rose-200"
                >
                  确认退回
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
