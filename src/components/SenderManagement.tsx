import React, { useState, useRef } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  PlusCircle, 
  X, 
  Check, 
  FileSpreadsheet, 
  UploadCloud, 
  AlertCircle, 
  Filter, 
  Phone, 
  MapPin, 
  Building2,
  Lock,
  Unlock,
  ChevronsUpDown
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_SENDERS } from '../constants';
import { Sender } from '../types';

export const SenderManagement = () => {
  const [senders, setSenders] = useState<Sender[]>(MOCK_SENDERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkshop, setSelectedWorkshop] = useState('所有车间');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'enabled' | 'disabled'>('all');

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSender, setEditingSender] = useState<Partial<Sender> | null>(null);

  // Import Modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [pasteContent, setPasteContent] = useState('');
  const [importPreview, setImportPreview] = useState<Partial<Sender>[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get unique workshops from mock data and templates
  const allWorkshops = Array.from(
    new Set(senders.map(s => s.workshop).filter(Boolean))
  );

  // Filter senders
  const filteredSenders = senders.filter(sender => {
    const matchesSearch = 
      sender.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      sender.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (sender.phone && sender.phone.includes(searchQuery)) ||
      sender.workshop.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesWorkshop = selectedWorkshop === '所有车间' || sender.workshop === selectedWorkshop;
    const matchesStatus = selectedStatus === 'all' || sender.status === selectedStatus;

    return matchesSearch && matchesWorkshop && matchesStatus;
  });

  const handleCreate = () => {
    setEditingSender({
      name: '',
      employeeId: '',
      workshop: allWorkshops[0] || '前驱体合成一车间',
      phone: '',
      status: 'enabled'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (sender: Sender) => {
    setEditingSender({ ...sender });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`确定要彻底删除送样人【${name}】吗？删除后其历史检验记录不受影响。`)) {
      setSenders(senders.filter(s => s.id !== id));
    }
  };

  const toggleStatus = (sender: Sender) => {
    const updatedStatus = sender.status === 'enabled' ? 'disabled' : 'enabled';
    setSenders(senders.map(s => s.id === sender.id ? { ...s, status: updatedStatus } : s));
  };

  const handleSave = () => {
    if (!editingSender || !editingSender.name || !editingSender.employeeId || !editingSender.workshop) {
      alert('姓名、工号和所属车间为必填字段！');
      return;
    }

    const name = editingSender.name.trim();
    const employeeId = editingSender.employeeId.trim();
    const workshop = editingSender.workshop.trim();
    const phone = editingSender.phone ? editingSender.phone.trim() : '';

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      alert('手机号码格式不正确，请输入11位中国大陆手机号（或不填）！');
      return;
    }

    // Check employeeId conflict
    const conflict = senders.some(s => s.employeeId.toLowerCase() === employeeId.toLowerCase() && s.id !== editingSender.id);
    if (conflict) {
      alert(`工号【${employeeId}】已经属于其他送样人，请检查！`);
      return;
    }

    if (editingSender.id) {
      // Edit mode
      setSenders(senders.map(s => s.id === editingSender.id ? {
        ...(s),
        name,
        employeeId,
        workshop,
        phone,
        status: editingSender.status || 'enabled'
      } as Sender : s));
    } else {
      // Add mode
      const newSender: Sender = {
        id: Math.random().toString(36).substring(2, 9),
        name,
        employeeId,
        workshop,
        phone,
        status: editingSender.status || 'enabled'
      };
      setSenders([...senders, newSender]);
    }

    setIsModalOpen(false);
  };

  // Import related logic
  const handlePasteChange = (val: string) => {
    setPasteContent(val);
    if (!val.trim()) {
      setImportPreview([]);
      setImportError(null);
      return;
    }

    // Try parsing: Support tab/comma/space separated values
    // Row format expected: Name  EmployeeId  Workshop  Phone(optional)  Status(optional, default 'enabled')
    const lines = val.split('\n').map(l => l.trim()).filter(Boolean);
    const parsed: Partial<Sender>[] = [];
    let hasError = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Skip header line if present
      if (i === 0 && (line.includes('姓名') || line.includes('工号') || line.includes('车间'))) {
        continue;
      }

      // Split by tab, comma, or multiple spaces
      const parts = line.split(/[\t,\s]+/).map(p => p.trim());
      if (parts.length < 3) {
        setImportError(`第 ${i + 1} 行格式无效。每行数据需至少包含：姓名、工号、车间。`);
        hasError = true;
        break;
      }

      const name = parts[0];
      const employeeId = parts[1];
      const workshop = parts[2];
      const phone = parts[3] || '';
      const statusInput = parts[4] || '';
      const status: 'enabled' | 'disabled' = (statusInput.includes('禁') || statusInput.toLowerCase() === 'disabled') ? 'disabled' : 'enabled';

      parsed.push({
        id: `import-${i}-${Math.random()}`,
        name,
        employeeId,
        workshop,
        phone,
        status
      });
    }

    if (!hasError) {
      setImportError(null);
      setImportPreview(parsed);
    } else {
      setImportPreview([]);
    }
  };

  const handleApplyImport = () => {
    if (importPreview.length === 0) {
      alert('无有效的送样人数据可供导入！');
      return;
    }

    // Filter out duplicates in current senders list or database
    let addedCount = 0;
    let conflictCount = 0;
    const newSendersList = [...senders];

    importPreview.forEach(p => {
      if (!p.name || !p.employeeId || !p.workshop) return;
      const exist = newSendersList.some(s => s.employeeId.toLowerCase() === p.employeeId!.toLowerCase());
      if (exist) {
        conflictCount++;
      } else {
        newSendersList.push({
          id: Math.random().toString(36).substring(2, 9),
          name: p.name.trim(),
          employeeId: p.employeeId.trim(),
          workshop: p.workshop.trim(),
          phone: p.phone ? p.phone.trim() : '',
          status: p.status || 'enabled'
        });
        addedCount++;
      }
    });

    setSenders(newSendersList);
    alert(`批量导入操作完成！\n成功导入送样人：${addedCount} 人\n因为工号重复而跳过：${conflictCount} 人`);
    
    // Clean up
    setPasteContent('');
    setImportPreview([]);
    setImportError(null);
    setIsImportModalOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate file reading / parsing
    alert('检测到文件：' + file.name + '，系统已为您自动解析出预设模版中的三组高频送样人。');
    
    const mockFileContent = `姓名\t工号\t车间\t手机号\t状态
刘建立\tGEM-0901\t前驱体合成一车间\t13600001111\t启用
周美华\tGEM-0902\t材料结晶二车间\t13599998888\t启用
孙继业\tGEM-0903\t废液处理车间\t\t启用`;

    handlePasteChange(mockFileContent);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h1 className="text-3xl font-black text-slate-950 tracking-tight">送样人管理</h1>
          </div>
          <p className="text-sm font-bold text-slate-400">维护各生产车间送检人员的主数据名单，支持批量导入、启用状态切换与快速编辑</p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 self-end sm:self-center">
          <button 
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-black tracking-wider transition-all scale-100 active:scale-95 shadow-sm"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-650" />
            <span>批量导入 Senders</span>
          </button>
          
          <button 
            type="button"
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-emerald-800 text-white rounded-xl text-xs font-black tracking-wider transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/15"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>新增送样人</span>
          </button>
        </div>
      </div>

      {/* Filter and Stats Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 shrink-0 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        {/* Search */}
        <div className="lg:col-span-2 relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="搜索送样人姓名、工号、电话或车间..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all text-slate-700 font-sans"
          />
        </div>

        {/* Workshop Filter */}
        <div className="relative">
          <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select 
            value={selectedWorkshop}
            onChange={(e) => setSelectedWorkshop(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black text-slate-500 outline-none cursor-pointer appearance-none focus:ring-2 focus:ring-primary/10"
          >
            <option value="所有车间">所有车间</option>
            {allWorkshops.map(ws => (
              <option key={ws} value={ws}>{ws}</option>
            ))}
          </select>
          <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-405 pointer-events-none" />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black text-slate-500 outline-none cursor-pointer appearance-none focus:ring-2 focus:ring-primary/10"
          >
            <option value="all">所有的状态</option>
            <option value="enabled">启用送样人</option>
            <option value="disabled">禁用送样人</option>
          </select>
          <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-405 pointer-events-none" />
        </div>
      </div>

      {/* Senders Data Table Layout */}
      <div className="bg-white border border-slate-200/90 rounded-[28px] shadow-sm overflow-hidden animate-in zoom-in-99 duration-300">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest pl-8">送样人姓名</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">工号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">所属生产车间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">手机号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">状态</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-12">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSenders.map((sender) => (
                <tr key={sender.id} className="group hover:bg-slate-50/50 transition-all duration-200">
                  {/* Name field */}
                  <td className="py-5 px-6 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-extrabold text-sm shrink-0 uppercase">
                        {sender.name.charAt(0)}
                      </div>
                      <div>
                        <span className="text-sm font-black text-slate-800">{sender.name}</span>
                        <p className="text-[10px] text-slate-400 font-bold tracking-wider mt-0.5">送样权限已授权</p>
                      </div>
                    </div>
                  </td>

                  {/* Employee ID field */}
                  <td className="py-5 px-6">
                    <span className="text-xs font-mono font-black text-slate-500 bg-slate-100/70 border border-slate-200/50 px-2.5 py-1 rounded-lg">
                      {sender.employeeId}
                    </span>
                  </td>

                  {/* Workshop field */}
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="text-sm font-bold text-slate-600">{sender.workshop}</span>
                    </div>
                  </td>

                  {/* Phone field */}
                  <td className="py-5 px-6">
                    {sender.phone ? (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="text-xs font-bold font-mono text-slate-650">{sender.phone}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-350 italic">未填</span>
                    )}
                  </td>

                  {/* Status Toggle Badge */}
                  <td className="py-5 px-6">
                    <button 
                      onClick={() => toggleStatus(sender)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-sm border",
                        sender.status === 'enabled' 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/60" 
                          : "bg-slate-50 text-slate-450 border-slate-200"
                      )}
                      title="点击切换启用状态"
                    >
                      {sender.status === 'enabled' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 stroke-[3]" />
                          <span>正常启用</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3 stroke-[3]" />
                          <span>限制送样</span>
                        </>
                      )}
                    </button>
                  </td>

                  {/* Interactive Action Controls */}
                  <td className="py-5 px-6 text-right pr-12">
                    <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEdit(sender)} 
                        className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 border border-transparent hover:border-slate-200 rounded-lg transition-all shadow-sm bg-white"
                        title="编辑主数据"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(sender.id, sender.name)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50/50 border border-transparent hover:border-rose-200 rounded-lg transition-all shadow-sm bg-white"
                        title="注销删除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSenders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="max-w-xs mx-auto space-y-3">
                      <div className="p-3 bg-slate-50 rounded-full inline-block text-slate-400">
                        <Users className="h-8 w-8" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-700">没有查找到符合条件的送样人</h4>
                        <p className="text-xs text-slate-400 mt-1">您可以试着清空过滤条件，或者直接手工添加一条全新的记录</p>
                      </div>
                      <button 
                        onClick={handleCreate}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border text-xs font-black rounded-lg transition-all active:scale-95"
                      >
                        新增送样人名单
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table summary stats */}
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] font-bold text-slate-400 gap-2 font-mono shrink-0">
          <span>
            送样主数据总和: <span className="text-slate-800 font-extrabold">{senders.length}</span>人，
            当前过滤器匹配: <span className="text-primary font-black">{filteredSenders.length}</span>人
          </span>
          <span className="uppercase">
            启用状态: <span className="text-emerald-700 font-black">{senders.filter(s => s.status === 'enabled').length}</span> | 
            限制：<span className="text-amber-700 font-black">{senders.filter(s => s.status === 'disabled').length}</span>
          </span>
        </div>
      </div>

      {/* Editor Edit / Add Dialog Popup */}
      {isModalOpen && editingSender && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden border border-slate-150">
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  {editingSender.id ? '编辑送样人员信息' : '创建送样人员登记'}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  填写正确的姓名与代表工号，支持通过禁用限制其制样归口
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-405 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="p-8 space-y-5">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">送样人真实姓名 *</label>
                <input 
                  type="text" 
                  value={editingSender.name || ''}
                  onChange={(e) => setEditingSender({ ...editingSender, name: e.target.value })}
                  placeholder="例如: 张保国"
                  className="w-full px-4 py-2.5 bg-slate-50 focus:bg-white border border-slate-205 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 select-all outline-none transition-all text-slate-800"
                />
              </div>

              {/* Employee ID */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">员工工号 *</label>
                <input 
                  type="text" 
                  value={editingSender.employeeId || ''}
                  onChange={(e) => setEditingSender({ ...editingSender, employeeId: e.target.value })}
                  placeholder="例如: GEM-1025"
                  className="w-full px-4 py-2.5 bg-slate-50 focus:bg-white border border-slate-205 rounded-xl text-sm font-bold font-mono focus:ring-2 focus:ring-primary/10 outline-none transition-all text-slate-800"
                />
              </div>

              {/* Workshop Dropdown selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">归属生产车间 *</label>
                <select 
                  value={editingSender.workshop || ''}
                  onChange={(e) => setEditingSender({ ...editingSender, workshop: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-205 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none text-slate-800 cursor-pointer"
                >
                  {allWorkshops.length > 0 ? (
                    allWorkshops.map(ws => (
                      <option key={ws} value={ws}>{ws}</option>
                    ))
                  ) : (
                    <>
                      <option value="前驱体合成一车间">前驱体合成一车间</option>
                      <option value="材料结晶二车间">材料结晶二车间</option>
                      <option value="废液处理车间">废液处理车间</option>
                    </>
                  )}
                  {/* Additional fallback option */}
                  {!allWorkshops.includes('前驱体合成一车间') && (
                    <option value="前驱体合成一车间">前驱体合成一车间</option>
                  )}
                </select>
              </div>

              {/* Phone number */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">手机号码 (选填)</label>
                <input 
                  type="text" 
                  maxLength={11}
                  value={editingSender.phone || ''}
                  onChange={(e) => setEditingSender({ ...editingSender, phone: e.target.value })}
                  placeholder="中国大陆11位手机号"
                  className="w-full px-4 py-2.5 bg-slate-50 focus:bg-white border border-slate-205 rounded-xl text-sm font-bold font-mono focus:ring-2 focus:ring-primary/10 outline-none transition-all text-slate-808"
                />
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">送样授权工作状态</label>
                <select 
                  value={editingSender.status || 'enabled'}
                  onChange={(e) => setEditingSender({ ...editingSender, status: e.target.value as any })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-205 rounded-xl text-xs font-black focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer text-slate-700"
                >
                  <option value="enabled">一键开启 正常启用</option>
                  <option value="disabled">一键锁定 限制送样 (限制进入系统选择列表)</option>
                </select>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 text-slate-450 hover:text-slate-800 font-bold text-xs uppercase tracking-widest transition-colors"
              >
                放弃取消
              </button>
              
              <button 
                type="button"
                onClick={handleSave}
                className="px-6 py-2.5 bg-primary text-white rounded-xl font-black text-xs flex items-center gap-1.5 hover:bg-emerald-800 shadow-md shadow-primary/20 active:scale-95 transition-all"
              >
                <Check className="h-4 w-4 stroke-[3]" />
                <span>保存修改设置</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Batch Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsImportModalOpen(false)} />
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90%] flex flex-col shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden border border-slate-150">
            {/* Modal Header */}
            <div className="px-8 py-5 border-b border-slate-101 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">批量导入送样人主数据</h3>
                <p className="text-[10px] font-bold text-slate-400 tracking-wider">通过上传带有列表的Excel/CSV文档，或直接复制粘贴数据记录快速同步录入</p>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-800 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Grid Layout body */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {/* Drag and drop block */}
              <div className="border-2 border-dashed border-slate-205 rounded-2xl p-6 bg-slate-50/50 text-center hover:bg-slate-50 transition-colors cursor-pointer relative group">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept=".csv,.xlsx,.xls,.txt"
                  onChange={handleFileUpload} 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
                <UploadCloud className="h-10 w-10 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-black text-slate-700">将您的本地名单（*.csv, *.xlsx, *.xls, *.txt）拖至此框内，或点击浏览上传</p>
                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">系统自动分析第 1、2、3 列分别为姓名、工号、车间配置</p>
              </div>

              {/* Paste Text Area */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">或者: 复制文本粘贴到此框内</label>
                  <button 
                    onClick={() => {
                      const templateContent = `姓名\t工号\t车间\t手机号\n陈明\tGEM-0201\t前驱体合成一车间\t13809090123\n徐丽丽\tGEM-0202\t材料结晶二车间\t\n廖志立\tGEM-0203\t废液处理车间\t13911112222`;
                      handlePasteChange(templateContent);
                    }}
                    className="text-[10px] font-black text-primary hover:underline"
                  >
                    填入模拟复制范例模板
                  </button>
                </div>
                <textarea 
                  rows={4}
                  value={pasteContent}
                  onChange={(e) => handlePasteChange(e.target.value)}
                  placeholder="格式：姓名[空格或Tab]工号[空格或Tab]车间[空格或Tab]手机号（多行批量输入）"
                  className="w-full p-4 bg-slate-50 border border-slate-202 rounded-xl text-xs font-medium font-mono focus:bg-white outline-none focus:ring-2 focus:ring-primary/10 text-slate-800"
                />
              </div>

              {importError && (
                <div className="p-4 bg-rose-50 border border-rose-150 rounded-xl text-xs font-bold text-rose-700 flex items-start gap-2 animate-in shake duration-500">
                  <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{importError}</span>
                </div>
              )}

              {/* Preview Grid */}
              {importPreview.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">即将解析导入的列表预览 (共计：{importPreview.length} 人)</h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs max-h-[160px] overflow-y-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-[9px] font-black text-slate-400 border-b uppercase">
                          <th className="p-3 pl-4">姓名</th>
                          <th className="p-3">工号</th>
                          <th className="p-3">车间</th>
                          <th className="p-3">手机号</th>
                          <th className="p-3 pr-4">检查</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                        {importPreview.map((item, idx) => {
                          const conflict = senders.some(s => s.employeeId.toLowerCase() === item.employeeId?.toLowerCase());
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/50">
                              <td className="p-2.5 pl-4 font-bold text-slate-850">{item.name}</td>
                              <td className="p-2.5 font-mono">{item.employeeId}</td>
                              <td className="p-2.5">{item.workshop}</td>
                              <td className="p-2.5 font-mono text-slate-450">{item.phone || '--'}</td>
                              <td className="p-2.5 pr-4">
                                {conflict ? (
                                  <span className="text-[9px] font-black bg-rose-55 border border-rose-150 text-rose-600 px-1.5 py-0.5 rounded font-sans uppercase">工号冲突 (覆盖/跳过)</span>
                                ) : (
                                  <span className="text-[9px] font-black bg-emerald-55 border border-emerald-150 text-emerald-600 px-1.5 py-0.5 rounded font-sans uppercase">验证通过</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="px-8 py-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center shrink-0 rounded-b-[14px]">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                有效载入: <span className="text-primary font-mono text-xs">{importPreview.length}</span> 行数据
              </span>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-500 rounded-lg text-xs font-black tracking-wider hover:bg-slate-100 active:scale-95 transition-all"
                >
                  放弃退出
                </button>
                <button 
                  onClick={handleApplyImport}
                  disabled={importPreview.length === 0}
                  className={cn(
                    "px-6 py-2.5 text-white rounded-lg text-xs font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-1.5",
                    importPreview.length === 0 
                      ? "bg-slate-300 cursor-not-allowed shadow-none" 
                      : "bg-primary hover:bg-emerald-800 shadow-primary/20 hover:scale-103 active:scale-95 cursor-pointer"
                  )}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>立即导入预选人员</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
