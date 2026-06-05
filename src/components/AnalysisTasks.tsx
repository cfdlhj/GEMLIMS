import React, { useState, useRef } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  FlaskConical, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Barcode,
  FileUp,
  ChevronRight,
  Beaker,
  MoreVertical,
  History,
  X,
  Upload,
  Image as ImageIcon,
  FileText,
  Trash2,
  Save,
  Check,
  Calendar,
  LayoutGrid,
  ChevronDown,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_DETECTION_STANDARDS } from '../constants';
import { SampleRecord, DetectionStandard } from '../types';
import { db_getSamples, db_updateSample } from '../lib/db';

const MetricCard = ({ label, value, icon: Icon, colorClass }: any) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between group transition-all hover:border-primary/20">
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-black text-slate-800 tracking-tighter">{value}</p>
    </div>
    <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", colorClass)}>
      <Icon className="w-6 h-6" />
    </div>
  </div>
);

export const AnalysisTasks = () => {
  const [samples, setSamples] = useState<SampleRecord[]>(() => db_getSamples());
  const [selectedCenter, setSelectedCenter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [modelQuery, setModelQuery] = useState('全部样品类型');
  const [workshopQuery, setWorkshopQuery] = useState('全部送样车间');
  const [dateQuery, setDateQuery] = useState('');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SampleRecord | null>(null);
  const [results, setResults] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<{name: string, size: string, type: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const centers = [
     { id: 'ALL', name: '全部中心' },
     { id: 'INORGANIC', name: '无机分析中心' },
     { id: 'TITRATION', name: '化学滴定中心' },
     { id: 'PHYSICAL', name: '物性检测中心' },
     { id: 'TRACE', name: '痕量分析中心' },
     { id: 'ENV', name: '环境监测中心' }
  ];

  // Enhanced filtering logic
  const allTasks = samples.map((s, idx) => ({
    ...s,
    center: idx % 3 === 0 ? '无机分析中心' : idx % 3 === 1 ? '化学滴定中心' : '物性检测中心',
    receivedAt: '2024-05-20',
    status: s.status as any
  }));

  const existingModels = Array.from(new Set(allTasks.map(t => t.productModel).filter(Boolean))) as string[];
  const existingWorkshops = Array.from(new Set(allTasks.map(t => t.workshop).filter(Boolean))) as string[];

  const filteredTasks = allTasks.filter(t => {
    const hasRejectedItems = t.items?.some(it => it.status === 'rejected');
    const isTaskRejected = t.status === 'analyzing' && (hasRejectedItems || !!t.rejectionRemark);
    const isTaskPending = t.status === 'analyzing' && !isTaskRejected;

    // Filter by tab
    const matchesTab = activeTab === 'pending' 
      ? t.status === 'analyzing'
      : (t.status === 'completed' || t.status === 'submitted');
      
    // Filter by status query condition
    let matchesStatus = true;
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'pending') {
        matchesStatus = isTaskPending;
      } else if (statusFilter === 'rejected') {
        matchesStatus = isTaskRejected;
      } else if (statusFilter === 'submitted') {
        matchesStatus = t.status === 'submitted';
      } else if (statusFilter === 'completed') {
        matchesStatus = t.status === 'completed';
      }
    }

    const matchesCenter = selectedCenter === 'ALL' || t.center === centers.find(c => c.id === selectedCenter)?.name;
    const matchesSearch = !searchQuery || t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModel = modelQuery === '全部样品类型' || t.productModel === modelQuery;
    const matchesWorkshop = workshopQuery === '全部送样车间' || t.workshop === workshopQuery;
    const matchesDate = !dateQuery || t.receivedAt.includes(dateQuery);
    return matchesTab && matchesStatus && matchesCenter && matchesSearch && matchesModel && matchesWorkshop && matchesDate;
  });

  const stats = {
    analyzingCount: allTasks.filter(t => t.status === 'analyzing').length,
    pending: allTasks.filter(t => t.status === 'analyzing' && !t.items?.some(it => it.status === 'rejected') && !t.rejectionRemark).length,
    rejected: allTasks.filter(t => t.status === 'analyzing' && (t.items?.some(it => it.status === 'rejected') || !!t.rejectionRemark)).length,
    completed: allTasks.filter(t => t.status === 'completed' || t.status === 'submitted').length,
    total: allTasks.length
  };

  const handleOpenEntry = (task: SampleRecord) => {
    setSelectedTask(task);
    setIsEntryModalOpen(true);
    // Initialize results with previous or empty values
    const initialResults: Record<string, string> = {};
    task.items?.forEach((item, idx) => {
      initialResults[idx.toString()] = item.content || '';
    });
    setResults(initialResults);
    setAttachments([]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files).map((f: File) => ({
        name: f.name,
        size: (f.size / 1024).toFixed(1) + ' KB',
        type: f.type
      }));
      setAttachments([...attachments, ...newFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleOpenDetail = (task: SampleRecord) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
  };

  const handleSubmitResults = () => {
    if (!selectedTask) return;

    const itemUpdates = selectedTask.items?.map((item, idx) => {
      const isApproved = item.status === 'approved';
      return {
        ...item,
        content: results[idx.toString()] || '',
        status: isApproved ? ('approved' as const) : undefined
      };
    }) || [];

    const updatedTask: SampleRecord = {
      ...selectedTask,
      status: 'submitted' as const,
      items: itemUpdates,
      rejectionRemark: undefined
    };

    db_updateSample(updatedTask);
    setSamples(db_getSamples());
    setIsEntryModalOpen(false);
    alert('分析结果已提交，已流转至复核员进行结果审核流程！');
  };

  return (
    <div className="space-y-6">
      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          label="待完成任务" 
          value={stats.pending} 
          icon={Clock} 
          colorClass="bg-amber-50 text-amber-500" 
        />
        <MetricCard 
          label="已完成任务" 
          value={stats.completed} 
          icon={CheckCircle2} 
          colorClass="bg-emerald-50 text-emerald-500" 
        />
        <MetricCard 
          label="累计任务" 
          value={stats.total} 
          icon={LayoutGrid} 
          colorClass="bg-blue-50 text-blue-500" 
        />
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {/* Header & Tabs */}
        <div className="flex items-center justify-start">
          <div className="flex bg-slate-50 p-1 rounded-xl grow-0">
            <button 
              onClick={() => { setActiveTab('pending'); setStatusFilter('ALL'); }}
              className={cn(
                "px-8 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'pending' ? "bg-white text-slate-800 shadow-sm border border-slate-200" : "text-slate-400 hover:text-slate-600"
              )}
            >
              待分析 ({stats.analyzingCount})
            </button>
            <button 
              onClick={() => { setActiveTab('completed'); setStatusFilter('ALL'); }}
              className={cn(
                "px-8 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'completed' ? "bg-white text-slate-800 shadow-sm border border-slate-200" : "text-slate-400 hover:text-slate-600"
              )}
            >
              已完成 ({stats.completed})
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-100">

          {/* Sample Search (Moved to front and renamed) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">样品编号</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="请输入样品编号..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>

          {/* Status Select Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">状态</label>
            <div className="relative">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer text-slate-600 appearance-none"
              >
                <option value="ALL">全部状态</option>
                {activeTab === 'pending' ? (
                  <>
                    <option value="pending">待分析</option>
                    <option value="rejected">已退回/重测</option>
                  </>
                ) : (
                  <>
                    <option value="submitted">待审核</option>
                    <option value="completed">已审核完成</option>
                  </>
                )}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>


          {/* Model Search */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">样品类型</label>
            <div className="relative">
              <select 
                value={modelQuery}
                onChange={(e) => setModelQuery(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer text-slate-600"
              >
                <option value="全部样品类型">全部样品类型</option>
                {existingModels.map(model => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Workshop Filter */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">送样车间</label>
            <div className="relative">
              <select 
                value={workshopQuery}
                onChange={(e) => setWorkshopQuery(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer text-slate-600"
              >
                <option value="全部送样车间">全部送样车间</option>
                {existingWorkshops.map(workshop => (
                  <option key={workshop} value={workshop}>{workshop}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Picker (Mocked Input) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">收样日期</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="YYYY-MM-DD" 
                value={dateQuery}
                onChange={(e) => setDateQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-primary/10 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品编号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品名称</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品类型</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">样品批次</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">送样车间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">制样时间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">收样时间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">状态</th>
                <th className="py-4 px-8 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTasks.length > 0 ? filteredTasks.map((task) => (
                <tr key={task.id} className="group hover:bg-slate-50/70 transition-all duration-200">
                  <td className="py-5 px-8">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black text-primary bg-primary/5 px-2 py-0.5 rounded tracking-tighter">#{task.id}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <p className="text-sm font-bold text-slate-800 tracking-tight group-hover:text-primary transition-colors">{task.name}</p>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-extrabold text-slate-500">{task.productModel || '--'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-mono font-bold text-slate-500">{task.batchNumber || '--'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-bold text-slate-600">{task.workshop || '--'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs text-slate-400 font-medium">{task.time || '--'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-bold text-slate-400 italic">{(task as any).receivedAt}</span>
                  </td>
                  <td className="py-5 px-6">
                    {task.status === 'analyzing' ? (
                      task.rejectionRemark ? (
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-[10px] font-black px-2.5 py-0.5 rounded bg-rose-50 text-rose-500 uppercase tracking-widest">
                            已退回/重测
                          </span>
                          <span className="text-[9px] text-rose-400 font-bold truncate max-w-[130px] inline-block" title={task.rejectionRemark}>
                            原因: {task.rejectionRemark}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-50 text-amber-500 uppercase tracking-widest">
                          待分析
                        </span>
                      )
                    ) : task.status === 'submitted' ? (
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blue-50 text-blue-500 uppercase tracking-widest">
                        待审核
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-500 uppercase tracking-widest">
                        已审核完成
                      </span>
                    )}
                  </td>
                  <td className="py-5 px-8 text-right">
                    {task.status === 'analyzing' ? (
                      <button 
                        onClick={() => handleOpenEntry(task as any)}
                        className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:shadow-lg transition-all active:scale-95 ml-auto"
                      >
                        结果录入
                        <FileUp className="w-4 h-4" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleOpenDetail(task as any)}
                        className="px-5 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-200 transition-all active:scale-95 ml-auto"
                      >
                        样品详情
                        <Search className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={9} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center">
                       <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                          <ClipboardList className="w-10 h-10 text-slate-200" />
                       </div>
                       <p className="text-lg font-black text-slate-300 uppercase tracking-widest mb-2">
                         {statusFilter === 'rejected' ? '暂无退回重测任务' : '暂无匹配任务'}
                       </p>
                       <p className="text-sm text-slate-400 font-medium max-w-xs">
                         {statusFilter === 'rejected' 
                           ? '审核流程运转顺畅，当前没有任何样品被退回重测。' 
                           : '在此查询条件或搜索关键词下没有匹配的任务。'}
                       </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Result Entry Modal */}
      {isEntryModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsEntryModalOpen(false)} />
          
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[14px] shadow-2xl relative flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center border border-primary/10">
                    <FileUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-800 tracking-tight">分析结果录入</h2>
                    <p className="text-xs font-bold text-slate-400">正在录入样品: <span className="text-slate-600">{selectedTask.name} ({selectedTask.id})</span></p>
                  </div>
               </div>
               <button 
                 onClick={() => setIsEntryModalOpen(false)}
                 className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
               >
                 <X className="w-5 h-5 text-slate-400" />
               </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Task Info Wrap */}
                <div className="lg:col-span-1 space-y-4">
                   <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">样品详情</h4>
                      <div className="space-y-4">
                         <div>
                            <p className="text-[10px] font-black text-slate-300 uppercase">批次号</p>
                            <p className="text-xs font-bold text-slate-700">{selectedTask.batchNumber || '--'}</p>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-300 uppercase">样品类型</p>
                            <p className="text-xs font-bold text-slate-700">{selectedTask.productModel || '--'}</p>
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-300 uppercase">送样车间</p>
                            <p className="text-xs font-bold text-slate-700">{selectedTask.workshop}</p>
                         </div>
                         <div className="hidden">
                            
                            
                         </div>
                      </div>
                   </div>

                   {/* Attachment Upload Zone */}
                   <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">上传附件 (图片/原始记录)</h4>
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-8 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group"
                      >
                         <input 
                           type="file" 
                           ref={fileInputRef} 
                           className="hidden" 
                           multiple 
                           onChange={handleFileUpload}
                           accept="image/*, .csv, .xlsx, .pdf"
                         />
                         <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Upload className="w-6 h-6 text-slate-400 group-hover:text-primary" />
                         </div>
                         <div className="text-center">
                            <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest">点击或拖拽上传</p>
                            <p className="text-[9px] font-medium text-slate-400 mt-1">支持 JPG, PNG, PDF, XLSX</p>
                         </div>
                      </div>
                      
                      {attachments.length > 0 && (
                        <div className="space-y-2 mt-4">
                          {attachments.map((file, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                              <div className="flex items-center gap-3">
                                {file.type.includes('image') ? <ImageIcon className="w-4 h-4 text-primary" /> : <FileText className="w-4 h-4 text-blue-500" />}
                                <div className="min-w-0">
                                   <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{file.name}</p>
                                   <p className="text-[9px] font-medium text-slate-400">{file.size}</p>
                                </div>
                              </div>
                              <button 
                                onClick={() => removeAttachment(idx)}
                                className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                   </div>
                </div>

                {/* Right: Items Data Entry */}
                <div className="lg:col-span-2 space-y-6">
                   <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden">
                      <div className="p-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                         <h4 className="text-sm font-black text-slate-800 tracking-tight uppercase">检测项目结果</h4>
                         <span className="text-[10px] font-bold text-slate-400">共 {selectedTask.items?.length || 0} 个项目</span>
                      </div>
                      
                      <div className="divide-y divide-slate-100">
                        {selectedTask.items?.map((item, idx) => {
                          const isEditable = item.status !== 'approved';
                          return (
                            <div key={idx} className="p-5 hover:bg-slate-50 transition-colors">
                               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                 <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                       <h5 className="font-black text-slate-800 tracking-tight">{item.name}</h5>
                                       <span className="text-[10px] font-black px-1.5 py-0.5 bg-slate-100 text-slate-400 rounded uppercase tracking-tighter">{item.method}</span>
                                       {item.status === 'approved' && (
                                         <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded">已审核通过 [锁定]</span>
                                       )}
                                       {item.status === 'rejected' && (
                                         <span className="text-[10px] font-black px-2 py-0.5 bg-rose-50 text-rose-500 rounded animate-pulse">退回不合格 [请重测]</span>
                                       )}
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400">判定基准: <span className="font-black text-primary font-mono">{item.standard}</span> {item.unit}</p>
                                    {item.status === 'rejected' && item.remark && (
                                       <div className="pt-1 select-text">
                                         <span className="text-[10px] inline-flex items-center gap-1.5 px-2 py-0.5 bg-rose-50 text-rose-600 rounded font-black border border-rose-100">
                                           退审原因: {item.remark}
                                         </span>
                                       </div>
                                    )}
                                 </div>

                                 <div className="flex items-center gap-4">
                                    <div className="relative">
                                       <input 
                                         type="text" 
                                         value={results[idx.toString()] || ''}
                                         onChange={(e) => setResults({...results, [idx.toString()]: e.target.value})}
                                         placeholder={isEditable ? "输入数值" : "已锁定"}
                                         disabled={!isEditable}
                                         className="w-32 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-right pr-12 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
                                       />
                                       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase">{item.unit}</span>
                                    </div>
                                    <div className={cn(
                                      "p-1.5 rounded-lg border flex items-center justify-center transition-colors",
                                      results[idx.toString()] ? "bg-emerald-50 border-emerald-100 text-emerald-500" : "bg-slate-50 border-slate-100 text-slate-300"
                                    )}>
                                       <Check className="w-4 h-4 stroke-[3]" />
                                    </div>
                                 </div>
                               </div>
                            </div>
                          );
                        })}
                      </div>
                   </div>
                </div>
              </div>
            </div>

            {/* Fixed Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
               <div className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-medium text-slate-400 hidden sm:block">录入结果将不可更改，请核对后提交至复核员。</p>
               </div>
               <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsEntryModalOpen(false)}
                    className="px-6 py-2.5 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600 transition-colors"
                  >
                    取消
                  </button>
                  <button 
                    onClick={handleSubmitResults}
                    className="px-8 py-3 bg-primary text-white rounded-xl font-bold uppercase text-xs tracking-widest flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95"
                  >
                    提交分析结果
                    <Save className="w-4 h-4" />
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}
      {/* Sample Traceability Detail Modal */}
      {isDetailModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsDetailModalOpen(false)} />
          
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
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {selectedTask.id}</span>
                    </div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">{selectedTask.name}</h2>
                  </div>
               </div>
               <button 
                 onClick={() => setIsDetailModalOpen(false)}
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
                        <p className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{selectedTask.id}</p>
                      </div>
                      <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                         <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500 uppercase">样名: {selectedTask.name}</div>
                         <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500 uppercase">批次: {selectedTask.batchNumber || '20240502'}</div>
                      </div>
                   </div>
                   <div className="bg-white p-4 rounded-2xl shadow-xl ring-8 ring-slate-100/50 border border-slate-100">
                      <div className="text-center mb-2">
                        <p className="text-[8px] font-black tracking-widest uppercase opacity-40">GEM INDUSTRY LABEL</p>
                      </div>
                      <Barcode className="h-16 w-40 text-slate-900" />
                      <div className="mt-2 text-center">
                        <p className="text-[10px] font-mono font-black text-slate-400">{selectedTask.id}</p>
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
                           <p className="text-[10px] font-bold text-slate-400 uppercase">{selectedTask.time}</p>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">制样人</p>
                                <p className="text-xs font-bold text-slate-800">{selectedTask.creator}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">送样车间</p>
                                <p className="text-xs font-bold text-slate-800">{selectedTask.workshop}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品名称</p>
                                <p className="text-xs font-bold text-slate-800 font-mono tracking-tighter">{selectedTask.name}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品类型</p>
                                <p className="text-xs font-bold text-slate-800">{selectedTask.productModel || '--'}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">样品批次</p>
                                <p className="text-xs font-bold text-slate-800">{selectedTask.batchNumber || '--'}</p>
                             </div>
                             <div className="space-y-1">
                                <p className="text-[9px] font-black text-slate-400 uppercase">送样人</p>
                                <p className="text-xs font-bold text-primary">{selectedTask.creator}</p>
                             </div>
                          </div>
                          
                          <div className="p-5 bg-indigo-50/30 border border-indigo-100/50 rounded-2xl flex flex-wrap gap-2">
                             <div className="w-full mb-1">
                                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">需检测项目</p>
                             </div>
                             {selectedTask.items?.map((item, i) => (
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
                           <p className="text-[10px] font-bold text-slate-400 uppercase">{(selectedTask as any).receivedAt}</p>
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
                           <p className="text-[10px] font-bold text-emerald-500 uppercase font-black">2024-05-22 14:30</p>
                        </div>
                        
                        {Object.entries(
                          (selectedTask.items || []).reduce((acc, item) => {
                             const standard = MOCK_DETECTION_STANDARDS.find(s => s.name === item.name);
                             const center = standard?.analysisCenter || '其他分析中心';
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
                        })}
                     </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex items-center justify-end shrink-0">
               <button 
                 onClick={() => setIsDetailModalOpen(false)}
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
