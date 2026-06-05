import React, { useState } from 'react';
import { 
  Barcode, 
  Search, 
  ClipboardList, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Upload,
  ArrowLeft,
  X,
  Camera,
  History,
  FileText,
  RefreshCcw,
  User,
  FlaskConical,
  Truck,
  FileCheck,
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronLeft,
  Trash2,
  Package,
  MapPin,
  Check
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_DETECTION_STANDARDS } from '../constants';
import { db_getSamples, db_updateSample } from '../lib/db';

type StatusTab = 'analyzing' | 'completed' | 'received';

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'pending': return '待收样';
    case 'analyzing': return '待分析';
    case 'submitted': return '待复核';
    case 'completed': return '已完成';
    default: return status;
  }
};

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

export const MobileTerminal = ({ onExit }: { onExit: () => void }) => {
  const [statusTab, setStatusTab] = useState<StatusTab>('analyzing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [currentAction, setCurrentAction] = useState<null | 'scan' | 'analysis'>(null);
  
  const [localSamples, setLocalSamples] = useState(() => db_getSamples());
  const [scanResult, setScanResult] = useState<any>(null);
  const [analysisResults, setAnalysisResults] = useState<Record<string, string>>({});

  const checkBenchmark = (value: string, standard: string): 'pass' | 'fail' | 'pending' => {
    if (!value) return 'pending';
    const num = parseFloat(value);
    if (isNaN(num)) return 'pending';

    if (standard.includes('-')) {
      const [min, max] = standard.split('-').map(s => parseFloat(s.trim()));
      return (num >= min && num <= max) ? 'pass' : 'fail';
    }
    if (standard.startsWith('<')) {
      const threshold = parseFloat(standard.replace('<', '').trim());
      return num < threshold ? 'pass' : 'fail';
    }
    if (standard.startsWith('>')) {
      const threshold = parseFloat(standard.replace('>', '').trim());
      return num > threshold ? 'pass' : 'fail';
    }
    return 'pending';
  };

  const handleAction = (action: 'scan' | 'analysis', item?: any) => {
    if (item) {
      setSelectedItem(item);
      if (action === 'analysis') {
        const initial: Record<string, string> = {};
        item.items?.forEach((it: any, i: number) => initial[i] = it.content || '');
        setAnalysisResults(initial);
      }
    }
    setCurrentAction(action);
    setScanResult(null);
  };

  const handleReceiveSample = (item: any) => {
    const updated = { ...item, status: 'analyzing' as const, node: '分析室' };
    db_updateSample(updated);
    setLocalSamples(db_getSamples());
    setCurrentAction(null);
    setSelectedItem(null);
    alert('收样成功！样品已转入分析室。');
  };

  const handleSubmitAnalysis = () => {
    if (selectedItem) {
      const itemUpdates = selectedItem.items?.map((item: any, idx: number) => {
        const isApproved = item.status === 'approved';
        return {
          ...item,
          content: analysisResults[idx.toString()] || '',
          status: isApproved ? ('approved' as const) : undefined
        };
      }) || [];

      const updated = {
        ...selectedItem,
        status: 'submitted' as const,
        items: itemUpdates,
        rejectionRemark: undefined
      };
      db_updateSample(updated);
      setLocalSamples(db_getSamples());
      alert('分析数据保存成功，已提交复核员审核。');
    }
    setCurrentAction(null);
    setSelectedItem(null);
  };

  const renderScanAction = () => (
    <div className="fixed inset-0 z-[110] bg-slate-900 flex flex-col animate-in slide-in-from-bottom duration-300">
      <div className="p-6 flex items-center justify-between shrink-0">
        <button onClick={() => setCurrentAction(null)} className="p-2 bg-white/10 text-white rounded-full">
          <X size={20} />
        </button>
        <div className="flex flex-col items-center">
          <h3 className="font-black text-white">收样确认</h3>
          <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">Scanning complete</p>
        </div>
        <div className="w-10" />
      </div>
      
      {!scanResult ? (
        <div className="flex-1 relative flex items-center justify-center overflow-hidden" onClick={() => setScanResult(selectedItem || localSamples.find(s => s.status === 'pending') || localSamples[0])}>
          <div className="w-64 h-64 border-2 border-primary rounded-3xl relative flex items-center justify-center">
            <div className="absolute inset-0 border-2 border-primary/20 rounded-3xl animate-pulse" />
            <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-primary shadow-[0_0_15px_rgba(34,197,94,0.8)] animate-scan-line" />
          </div>
          <p className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/60 text-xs font-medium text-center w-full">点击屏幕 模拟捕获条码</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-6 pb-24 animate-in zoom-in-95 duration-300">
           <div className="bg-white rounded-3xl p-6 shadow-2xl relative mt-8">
              <div className="h-16 w-16 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center absolute -top-8 left-6 shadow-lg rotate-12">
                 <Barcode size={32} />
              </div>
              <div className="pt-8 space-y-6">
                 <div className="border-b border-slate-50 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black px-2 py-0.5 bg-amber-100 text-amber-600 rounded">待收样</span>
                      <span className="text-[10px] font-bold text-slate-400">ID: {scanResult.id}</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{scanResult.name}</h3>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <Package className="w-2.5 h-2.5" /> 样品类型
                       </p>
                       <p className="text-xs font-bold text-slate-700">{scanResult.productModel || '--'}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <MapPin className="w-2.5 h-2.5" /> 送样车间
                       </p>
                       <p className="text-xs font-bold text-slate-700">{scanResult.workshop}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <Barcode className="w-2.5 h-2.5" /> 批次号
                       </p>
                       <p className="text-xs font-bold text-slate-700">{scanResult.batchNumber || '--'}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <User className="w-2.5 h-2.5" /> 送样人
                       </p>
                       <p className="text-xs font-bold text-slate-700">{scanResult.creator}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <Clock className="w-2.5 h-2.5" /> 收样时间
                       </p>
                       <p className="text-xs font-bold text-slate-700">{scanResult.time}</p>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         
                       </p>
                       
                    </div>
                 </div>

                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                       <ClipboardList className="w-2.5 h-2.5" /> 检测项清单
                    </p>
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden">
                       <table className="w-full text-left text-[10px]">
                          <thead className="bg-slate-100/50">
                             <tr>
                                <th className="py-2 px-4 font-black text-slate-400">项目</th>
                                <th className="py-2 px-4 font-black text-slate-400">标准</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/50">
                             {scanResult.items?.map((item: any, idx: number) => (
                                <tr key={idx}>
                                   <td className="py-2 px-4 font-bold text-slate-600">{item.name}</td>
                                   <td className="py-2 px-4 font-black text-primary font-mono">{item.standard} {item.unit}</td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>

                 <div className="flex gap-3 pt-4">
                    <button onClick={() => setScanResult(null)} className="flex-1 py-4 bg-slate-100 text-slate-400 rounded-xl font-black uppercase text-[10px] tracking-widest">
                       再扫一次
                    </button>
                    <button onClick={() => handleReceiveSample(scanResult)} className="flex-[2] py-4 bg-emerald-500 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-500/20">
                       确认收样
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
      <style>{`
        @keyframes scan-line { 0% { top: 10%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 90%; opacity: 0; } }
        .animate-scan-line { animation: scan-line 2s linear infinite; }
      `}</style>
    </div>
  );

  const renderAnalysisAction = () => (
    <div className="fixed inset-0 z-[110] bg-white flex flex-col animate-in slide-in-from-right duration-300">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0 font-black">
        <button onClick={() => setCurrentAction(null)} className="p-1 px-2 -ml-2 text-slate-400 flex items-center gap-1">
          <ChevronLeft size={20} /> 返回
        </button>
        <h3 className="text-slate-800 font-bold">分析结果上传</h3>
        <div className="w-10" />
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {selectedItem && (
          <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
               <span className="text-[9px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">{selectedItem.id}</span>
               <h4 className="text-base font-black text-slate-800 tracking-tight">{selectedItem.name}</h4>
               <p className="text-[10px] font-bold text-slate-400">类型: {selectedItem.productModel || '--'} | 批次: {selectedItem.batchNumber || '--'}</p>
            </div>
            <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center border border-slate-200">
               <FlaskConical className="w-6 h-6 text-slate-300" />
            </div>
          </div>
        )}

        <div className="space-y-5">
          {selectedItem?.items?.map((item: any, idx: number) => {
            const isEditable = item.status !== 'approved';
            const status = checkBenchmark(analysisResults[idx] || '', item.standard);
            return (
              <div key={idx} className="space-y-2 p-1">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.name}</label>
                    <span className="text-[9px] font-bold text-slate-300 bg-slate-100 px-1.5 rounded">{item.method}</span>
                    {item.status === 'approved' && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded">已审核通过 [锁]</span>
                    )}
                    {item.status === 'rejected' && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 bg-rose-50 text-rose-500 rounded animate-pulse">不合格重测</span>
                    )}
                  </div>
                  <p className="text-[9px] font-bold text-slate-400">标准: <span className="text-primary font-mono">{item.standard}</span></p>
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    value={analysisResults[idx] || ''}
                    onChange={(e) => setAnalysisResults({...analysisResults, [idx]: e.target.value})}
                    disabled={!isEditable}
                    placeholder={isEditable ? "请输入测试结果数值" : "已锁定无法编辑"} 
                    className={cn(
                      "w-full p-4.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none transition-all pr-24 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed",
                      status === 'pass' ? "focus:ring-emerald-500/20 border-emerald-100" : 
                      status === 'fail' ? "focus:ring-rose-500/20 border-rose-100" : "focus:ring-primary/20"
                    )} 
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.unit}</span>
                    {status !== 'pending' && (
                      <div className={cn(
                         "flex items-center gap-1 text-[9px] font-black uppercase px-2 py-1 rounded",
                         status === 'pass' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                      )}>
                         {status === 'pass' ? <Check size={10} className="stroke-[4]" /> : <X size={10} className="stroke-[4]" />}
                         {status === 'pass' ? '合格' : '超标'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          
          <div className="pt-4 space-y-4">
             <div className="flex items-center gap-2 px-1">
                <Camera size={14} className="text-slate-400" />
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">录入备注 & 附件</label>
             </div>
             <textarea rows={3} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium outline-none" placeholder="如有检测偏离或实验现象描述，请在此备注..." />
             <button className="w-full py-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 active:bg-slate-100 transition-colors">
               <Upload size={24} />
               <span className="text-[10px] font-black uppercase tracking-widest">上传实验原始记录图</span>
             </button>
          </div>
        </div>
      </div>
      <div className="p-6 border-t border-slate-100 bg-white">
        <button onClick={handleSubmitAnalysis} className="w-full py-4 bg-primary text-white rounded-2xl font-black uppercase text-sm shadow-xl shadow-primary/20 active:scale-95 transition-all">确认并提交分析结果</button>
      </div>
    </div>
  );

  const renderHome = () => (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="p-5 bg-primary text-white rounded-2xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/70 text-[10px] font-black uppercase tracking-widest mb-1">Work Terminal</p>
          <p className="text-xl font-black tracking-tight">王工 (分析中心)</p>
        </div>
        <Barcode size={80} className="absolute -right-4 -bottom-4 opacity-10 rotate-12" />
      </div>

      <div className="space-y-4">
        {/* Search Bar and Status Pills row */}
        <div className="space-y-3">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="输入样品编号或名称搜索..."
              className="w-full text-xs font-bold pl-10 pr-8 py-3.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 placeholder-slate-400 text-slate-700 transition-all shadow-sm"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Horizontal Scrollable Status Tabs container */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 select-none">
            {[
              { key: 'analyzing', label: '待分析' },
              { key: 'completed', label: '已完成' },
              { key: 'received', label: '已收样' },
            ].map((tab) => {
              const count = localSamples.filter(s => {
                const matchesStatus = 
                  tab.key === 'analyzing' ? s.status === 'analyzing' :
                  tab.key === 'completed' ? s.status === 'completed' :
                  s.status !== 'pending';
                const matchesSearch = searchQuery.trim() === '' || 
                  s.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                  s.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
                return matchesStatus && matchesSearch;
              }).length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setStatusTab(tab.key as any)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border shrink-0 flex items-center gap-1.5 shadow-sm",
                    statusTab === tab.key
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-slate-500 border-slate-200/80 hover:bg-slate-50"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className={cn(
                    "text-[9px] px-1.5 py-0.5 rounded-full font-bold",
                    statusTab === tab.key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* List Content */}
        <div className="space-y-3 pb-8">
           {localSamples
             .filter(item => {
               const matchesStatus = 
                 statusTab === 'analyzing' ? item.status === 'analyzing' :
                 statusTab === 'completed' ? item.status === 'completed' :
                 item.status !== 'pending';
               const matchesSearch = searchQuery.trim() === '' || 
                 item.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                 item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
               return matchesStatus && matchesSearch;
             })
             .map(item => (
             <div 
               key={item.id} 
               onClick={() => {
                 if (item.status === 'pending') handleAction('scan', item);
                 else setSelectedItem(item);
               }}
               className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between active:bg-slate-50 transition-colors"
             >
               <div className="flex items-center gap-3">
                 <div className={cn(
                   "h-10 w-10 rounded-lg flex items-center justify-center",
                   item.status === 'pending' ? "bg-amber-50 text-amber-500" : 
                   item.status === 'analyzing' ? "bg-indigo-50 text-indigo-500" : 
                   item.status === 'submitted' ? "bg-blue-50 text-blue-500" : 
                   "bg-emerald-50 text-emerald-500"
                 )}>
                   {item.status === 'pending' ? <Barcode size={20} /> : 
                    item.status === 'analyzing' ? <FlaskConical size={20} /> : 
                    item.status === 'submitted' ? <Clock size={20} /> :
                    <FileCheck size={20} />}
                 </div>
                 <div>
                   <div className="flex items-center gap-1.5">
                     <p className="text-xs font-black text-slate-800 tracking-tight">{item.id}</p>
                     <span className={cn(
                       "text-[8px] font-black px-1 py-0.5 rounded-md leading-none font-sans",
                       item.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                       item.status === 'analyzing' ? "bg-indigo-100 text-indigo-700" : 
                       item.status === 'submitted' ? "bg-blue-100 text-blue-700" : 
                       "bg-emerald-100 text-emerald-700"
                     )}>
                       {getStatusLabel(item.status)}
                     </span>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 mt-0.5">{item.name}</p>
                 </div>
               </div>
               
               {statusTab === 'analyzing' && item.status === 'analyzing' ? (
                 <button 
                  onClick={(e) => { e.stopPropagation(); handleAction('analysis', item); }}
                  className="px-3 py-1.5 bg-primary/10 text-primary text-[9px] font-black uppercase rounded-lg shrink-0"
                 >
                   结果录入
                 </button>
               ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                    {item.status === 'pending' ? '立即收样' : '查看详情'}
                  </span>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
               )}
             </div>
           ))}
           {localSamples.filter(item => {
             const matchesStatus = 
               statusTab === 'analyzing' ? item.status === 'analyzing' :
               statusTab === 'completed' ? item.status === 'completed' :
               item.status !== 'pending';
             const matchesSearch = searchQuery.trim() === '' || 
               item.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
               item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
             return matchesStatus && matchesSearch;
           }).length === 0 && (
             <div className="py-20 text-center text-slate-400 text-xs font-bold bg-white border border-slate-100 rounded-xl">
               暂无该筛选或搜索条件下的样品
             </div>
           )}
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center">
        <div className="h-24 w-24 rounded-full border-4 border-slate-50 overflow-hidden shadow-xl mb-4 relative">
          <img src="https://lh3.googleusercontent.com/a/ACg8ocIS0GZ5a6f2R0C2s9-gP6P0f9Yf4=s96-c" alt="User" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          <div className="absolute bottom-1 right-1 h-4 w-4 bg-emerald-500 border-2 border-white rounded-full" />
        </div>
        <h3 className="text-lg font-black text-slate-800">王工 (分析工程师)</h3>
        <p className="text-xs font-bold text-slate-400">分析中心 · 中心实验室</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm divide-y divide-slate-50 overflow-hidden">
        <ProfileItem icon={Settings} label="基础设置" />
        <ProfileItem icon={History} label="操作历史" />
        <ProfileItem icon={FileText} label="实验规范" />
        <ProfileItem icon={LogOut} label="退出系统" color="text-rose-500" onClick={onExit} />
      </div>
      
      <div className="text-center">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">GEM LIMS Mobile v2.1.0</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
             <LayoutDashboard className="text-white h-5 w-5" />
          </div>
          <span className="font-black text-slate-800 tracking-tighter">样品管理终端</span>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={onExit} 
             className="px-2 py-1 bg-slate-100 rounded text-[9px] font-black text-slate-500 uppercase tracking-tighter"
           >
             退出
           </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-4 max-w-md mx-auto">
        {renderHome()}
      </main>

      {/* Feature Actions */}
      {currentAction === 'scan' && renderScanAction()}
      {currentAction === 'analysis' && renderAnalysisAction()}

      {/* Fixed Barcode Scanning Floating Action Button in Bottom Right */}
      <div className="fixed bottom-6 right-6 z-[80] flex flex-col items-center gap-1.5 animate-in fade-in slide-in-from-bottom duration-300">
        <button 
          onClick={() => handleAction('scan')}
          className="h-14 w-14 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30 hover:bg-emerald-700 active:scale-95 transition-all ring-4 ring-white"
          title="扫码收样"
        >
          <Barcode size={26} />
        </button>
        <span className="text-[10px] font-black text-primary bg-white/95 backdrop-blur-md shadow-lg border border-slate-100 px-2.5 py-0.5 rounded-full uppercase tracking-widest text-center whitespace-nowrap">
          扫码收样
        </span>
      </div>

      {/* Modal for detail view/edit */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedItem(null)} />
          <div className="relative bg-white w-full max-w-lg rounded-[14px] shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 shrink-0">
               <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100 shadow-sm">
                    <FlaskConical className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[9px] font-black bg-emerald-500 text-white px-1.5 py-0.5 rounded-full uppercase tracking-widest">样品详情</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: {selectedItem.id}</span>
                    </div>
                    <h3 className="text-base font-black text-slate-800 tracking-tight">{selectedItem.name}</h3>
                  </div>
               </div>
               <button onClick={() => setSelectedItem(null)} className="p-2 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-full transition-colors">
                 <X size={20} />
               </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {/* Barcode Tag Header Display (Mobile Version) - Synchronized with Desktop */}
              <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-slate-100 shadow-inner space-y-4">
                 <div className="text-center space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">样品物理身份标识</p>
                    <p className="text-xl font-black text-slate-900 tracking-tighter uppercase">{selectedItem.id}</p>
                 </div>
                 
                 <div className="bg-white p-5 rounded-2xl shadow-xl ring-8 ring-slate-100/50 border border-slate-200 w-full max-w-[280px]">
                    <div className="text-center border-b border-dashed border-slate-300 pb-2 mb-3">
                      <p className="text-[12px] font-black tracking-widest text-slate-800">格林美样品标签</p>
                    </div>
                    <div className="flex flex-col items-center justify-center py-1">
                      <Barcode className="h-10 w-40 text-slate-900" />
                    </div>
                    <div className="space-y-1.5 text-[9px] font-medium border-t border-slate-200 pt-2.5 mt-2">
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">样品编号：</span>
                         <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1 rounded">{selectedItem.id}</span>
                      </div>
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">车间名称：</span>
                         <span className="font-bold text-slate-800 break-all">{selectedItem.workshop}</span>
                      </div>
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">样品名称：</span>
                         <span className="font-bold text-slate-800 break-all">{selectedItem.name}</span>
                      </div>
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">批　　号：</span>
                         <span className="font-mono font-bold text-slate-800 break-all">{selectedItem.batchNumber || '--'}</span>
                      </div>
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">制样时间：</span>
                         <span className="font-mono text-slate-800 break-all">{selectedItem.time}</span>
                      </div>
                      <div className="flex items-start gap-1">
                         <span className="font-bold text-slate-400 shrink-0 select-none">送 样 人：</span>
                         <span className="font-bold text-slate-800">{selectedItem.creator || '--'}</span>
                      </div>
                      <div className="flex items-start gap-1 pt-1.5 border-t border-dashed border-slate-200">
                         <span className="font-bold text-slate-400 shrink-0 select-none">检测项目：</span>
                         <div className="flex flex-wrap gap-1">
                            {selectedItem.items && selectedItem.items.length > 0 ? (
                               selectedItem.items.map((it: any, idx: number) => (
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

              {/* Lifecycle Traceability */}
              <div className="space-y-8 relative px-1">
                <div className="absolute left-4 top-6 bottom-6 w-0.5 bg-slate-100 rounded-full" />
                
                {/* Step 1: Registration */}
                <div className="relative pl-12">
                   <div className="absolute left-0 top-0 h-8 w-8 bg-white border-2 border-slate-50 rounded-xl flex items-center justify-center shadow-sm z-10">
                      <Plus className="w-4 h-4 text-indigo-500" />
                   </div>
                   <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">制样记录</h4>
                         <p className="text-[9px] font-bold text-slate-400 uppercase">{selectedItem.time}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-y-4 gap-x-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                         <div className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase">送样车间</p>
                            <p className="text-xs font-bold text-slate-800">{selectedItem.workshop}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase">样品名称</p>
                            <p className="text-xs font-bold text-slate-800 font-mono tracking-tighter break-all">{selectedItem.name}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase">样品类型</p>
                            <p className="text-xs font-bold text-slate-800">{selectedItem.productModel || '--'}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase">样品批次</p>
                            <p className="text-xs font-bold text-slate-800">{selectedItem.batchNumber || '--'}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase">送样人</p>
                            <p className="text-xs font-bold text-primary">{selectedItem.creator || '--'}</p>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Step 2: Receipt */}
                <div className="relative pl-12">
                   <div className="absolute left-0 top-0 h-8 w-8 bg-white border-2 border-slate-50 rounded-xl flex items-center justify-center shadow-sm z-10">
                      <Check className="w-4 h-4 text-amber-500" />
                   </div>
                   <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">收样记录</h4>
                         <p className="text-[9px] font-bold text-slate-400 uppercase">2024-05-20</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                         <div className="space-y-1">
                            <p className="text-[8px] font-black text-slate-400 uppercase">收样人</p>
                            <p className="text-[10px] font-black text-amber-600">系统管理员</p>
                         </div>
                         <div className="space-y-1">
                            
                            
                         </div>
                      </div>
                   </div>
                </div>

                {/* Step 3: Analysis Result */}
                <div className="relative pl-12">
                   <div className="absolute left-0 top-0 h-8 w-8 bg-white border-2 border-slate-50 rounded-xl flex items-center justify-center shadow-sm z-10">
                      <FlaskConical className="w-4 h-4 text-emerald-500" />
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">分析结果记录</h4>
                         <p className="text-[9px] font-bold text-emerald-500 uppercase font-black">{selectedItem.status === 'completed' ? '2024-05-22 14:30' : '等待录入'}</p>
                      </div>
                      
                      {selectedItem.status === 'completed' ? (
                        <div className="space-y-6">
                           {Object.entries(
                             (selectedItem.items || []).reduce((acc: any, item: any) => {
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
                                     <div className="h-1 w-2 bg-emerald-500 rounded-full" />
                                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{center}</span>
                                  </div>
                                  <div className="bg-white border-2 border-slate-100 rounded-xl overflow-hidden shadow-sm">
                                     <table className="w-full text-left">
                                        <thead className="bg-slate-50/50">
                                           <tr>
                                              <th className="py-2 px-4 text-[9px] font-black text-slate-400 uppercase">检测项</th>
                                              <th className="py-2 px-4 text-[9px] font-black text-slate-400 uppercase text-right">实测值</th>
                                              <th className="py-2 px-4 text-[9px] font-black text-slate-400 uppercase text-center">结论</th>
                                           </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                           {typedItems.map((item: any, idx: number) => (
                                              <tr key={idx}>
                                                 <td className="py-2 px-4">
                                                    <p className="font-bold text-slate-700 text-[10px]">{item.name}</p>
                                                    <p className="text-[8px] font-bold text-slate-400">{item.method || '仪器法'}</p>
                                                 </td>
                                                 <td className="py-2 px-4 text-right">
                                                    <span className="text-[10px] font-black text-primary italic font-mono">1.25 {item.unit}</span>
                                                 </td>
                                                 <td className="py-2 px-4 text-center">
                                                    <span className="px-1.5 py-0.5 bg-emerald-500 text-white text-[8px] font-black rounded-full uppercase">合格</span>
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
                      ) : (
                        <div className="py-6 bg-slate-50 border border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center text-slate-300">
                           <Clock className="w-6 h-6 mb-1 opacity-20" />
                           <p className="text-[9px] font-bold uppercase tracking-widest text-center px-4 leading-relaxed">任务正在流转中<br/>暂无分析数据</p>
                        </div>
                      )}
                   </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 bg-white shrink-0">
               <button 
                 onClick={() => setSelectedItem(null)}
                 className="w-full py-4 bg-primary text-white rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all text-sm"
               >
                 确认操作
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, icon, label, onClick }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex flex-col items-center gap-1.5 transition-all px-6 py-1",
      active ? "text-primary scale-110" : "text-slate-400 opacity-60"
    )}
  >
    {icon}
    <span className={cn("text-[9px] font-black uppercase tracking-widest", active ? "opacity-100" : "opacity-0")}>{label}</span>
  </button>
);

const ProfileItem = ({ icon: Icon, label, color = "text-slate-600", onClick }: any) => (
  <button 
    onClick={onClick}
    className="w-full px-6 py-5 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors"
  >
    <div className="flex items-center gap-4">
      <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center bg-slate-50", color)}>
        <Icon size={20} />
      </div>
      <span className={cn("text-sm font-black", color)}>{label}</span>
    </div>
    <ChevronRight size={16} className="text-slate-300" />
  </button>
);

