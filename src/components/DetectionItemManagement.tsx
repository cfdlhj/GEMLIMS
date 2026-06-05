import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  X, 
  CheckCircle2,
  ListOrdered
} from 'lucide-react';
import { MOCK_DETECTION_STANDARDS } from '../constants';
import { DetectionStandard } from '../types';
import { cn } from '../lib/utils';

const getCategoryBadgeClass = (category: string) => {
  switch (category) {
    case '化学指标':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200/50';
    case '物理指标':
      return 'bg-amber-50 text-amber-700 border border-amber-200/50';
    case '磁异':
      return 'bg-rose-50 text-rose-700 border border-rose-200/50';
    default:
      return 'bg-slate-50 text-slate-700 border border-slate-200/50';
  }
};

export const DetectionItemManagement = () => {
  // Initialize with expanded mock fields for high fidelity
  const [items, setItems] = useState<DetectionStandard[]>(() => {
    return MOCK_DETECTION_STANDARDS.map((std, idx) => ({
      ...std,
      resultType: (std.id === 'DS-001' || std.id === 'DS-002') ? 'number' : (std.id === 'DS-005' ? 'enum' : 'number'),
      enumOptions: std.id === 'DS-005' ? '符合,异常,高纯超标' : '合格,不合格',
      sortOrder: (idx + 1) * 10,
      status: std.id === 'DS-006' ? 'disabled' : 'active',
      instrument: std.id === 'DS-001' ? 'ICP-OES 5100光谱仪' :
                  std.id === 'DS-002' ? '全自动多通道电位滴定仪' :
                  std.id === 'DS-003' ? '电感耦合等离子体发射光谱仪' :
                  std.id === 'DS-004' ? 'KF卡尔费休库仑法水分仪' :
                  std.id === 'DS-005' ? 'ICP-MS 7800 质谱仪' :
                  '可见紫外分光光度计仪器',
    }));
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<DetectionStandard> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('所有类别');

  const handleCreate = () => {
    setEditingItem({
      name: '',
      standard: '',
      unit: '',
      category: '化学指标',
      resultType: 'number',
      enumOptions: '合格,不合格',
      instrument: '',
      sortOrder: (items.length + 1) * 10,
      status: 'active',
      method: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: DetectionStandard) => {
    setEditingItem({ 
      ...item,
      resultType: item.resultType || 'number',
      status: item.status || 'active',
      sortOrder: item.sortOrder !== undefined ? item.sortOrder : 100,
      enumOptions: item.enumOptions || '合格,不合格',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除该检测项目标准吗？')) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const saveItem = () => {
    if (!editingItem?.name) return alert('请输入项目名称');
    if (!editingItem?.category) return alert('请选择项目类别');
    
    const finalItem: DetectionStandard = {
      ...(editingItem as DetectionStandard),
      resultType: editingItem.resultType || 'number',
      status: editingItem.status || 'active',
      sortOrder: editingItem.sortOrder !== undefined ? Number(editingItem.sortOrder) : 100,
      method: editingItem.method || '',
      instrument: editingItem.instrument || '',
      unit: editingItem.unit || '',
    } as DetectionStandard;

    if (editingItem.id) {
      setItems(items.map(i => i.id === editingItem.id ? finalItem : i));
    } else {
      const newItem: DetectionStandard = {
        ...finalItem,
        id: `DS-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setItems([newItem, ...items]);
    }
    setIsModalOpen(false);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === '所有类别' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort items by sortOrder ascending, falling back to name/ID
  const sortedItems = [...filteredItems].sort((a, b) => {
    const orderA = a.sortOrder !== undefined ? Number(a.sortOrder) : 100;
    const orderB = b.sortOrder !== undefined ? Number(b.sortOrder) : 100;
    if (orderA !== orderB) return orderA - orderB;
    return a.id.localeCompare(b.id);
  });

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-3">检测项目管理</h1>
          <p className="text-sm font-medium text-slate-400">配置全厂通用的化验分析项目、结果类型规范及判定基准。</p>
        </div>
        <button 
          onClick={handleCreate}
          className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-800 transition-all shadow-lg active:scale-95"
        >
          <Plus className="h-5 w-5" />
          <span>新增检测项目</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索项目名称..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 font-medium"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">项目类别:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-black text-slate-700 outline-none hover:border-slate-300 focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer min-w-[120px]"
            >
              <option value="所有类别">所有类别</option>
              <option value="化学指标">化学指标</option>
              <option value="物理指标">物理指标</option>
              <option value="磁异">磁异</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2.5 py-1 border border-slate-150 rounded-lg uppercase tracking-widest">常用项目库: {sortedItems.length} 组</span>
        </div>
      </div>

      {/* Standard Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-4 text-[10px] font-black text-slate-300 uppercase tracking-widest text-center w-16">排序</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">项目编号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">检测项名称</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">项目类别</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">结果类型</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">判定基准 & 单位</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">检测方法</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">仪器设备</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">状态</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest text-right pr-8">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedItems.map((item) => (
                <tr key={item.id} className="group hover:bg-slate-50/70 transition-all duration-200">
                  <td className="py-5 px-4 text-center">
                    <span className="text-xs font-mono font-black text-slate-400 bg-slate-100 rounded px-1.5 py-0.5">
                      {item.sortOrder !== undefined ? item.sortOrder : 100}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-[10px] font-mono font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{item.id}</span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary/20 group-hover:bg-primary transition-colors animate-pulse" />
                      <p className="text-sm font-black text-slate-800">{item.name}</p>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${getCategoryBadgeClass(item.category || '')}`}>
                      {item.category || '未指定'}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <span className={cn(
                      "text-[10px] font-black px-2 py-1 rounded-md border uppercase tracking-tight",
                      item.resultType === 'text' && "bg-blue-50 text-blue-700 border-blue-100",
                      item.resultType === 'enum' && "bg-purple-50 text-purple-700 border-purple-100",
                      (item.resultType === 'number' || !item.resultType) && "bg-slate-100 text-slate-700 border-slate-200"
                    )}>
                      {item.resultType === 'text' ? '文本' : item.resultType === 'enum' ? '枚举' : '数字'}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black font-mono text-primary bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100/40">
                        {item.standard}
                      </span>
                      {item.unit && (
                        <span className="text-[10px] font-bold text-slate-400 font-mono bg-slate-50 px-1 py-0.2 rounded border border-slate-200/60">
                          {item.unit}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    {item.method ? (
                      <span className="text-xs font-bold text-slate-800 truncate block max-w-[150px]" title={item.method}>
                        {item.method}
                      </span>
                    ) : (
                      <span className="text-slate-300 font-bold text-xs">--</span>
                    )}
                  </td>
                  <td className="py-5 px-6">
                    {item.instrument ? (
                      <span className="text-xs font-medium text-slate-500 truncate block max-w-[150px]" title={item.instrument}>
                        {item.instrument}
                      </span>
                    ) : (
                      <span className="text-slate-300 font-bold text-xs">--</span>
                    )}
                  </td>
                  <td className="py-5 px-6">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase border",
                      (item.status || 'active') === 'active' 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    )}>
                      {(item.status || 'active') === 'active' && <div className="h-1 w-1 bg-emerald-600 rounded-full animate-pulse" />}
                      {(item.status || 'active') === 'active' ? '启用' : '禁用'}
                    </span>
                  </td>
                  <td className="py-5 px-6 pr-8 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(item)}
                        className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline hover:opacity-80"
                      >
                        配置
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:underline hover:opacity-80"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white rounded-[14px] w-full max-w-xl shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden my-auto">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tighter">检测项目标准配置</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">设定化验室通用的分析判定准则与类型规范</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Item Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">检测项名称</label>
                <input 
                  value={editingItem.name || ''}
                  onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                  placeholder="如: 铁含量 (Fe)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                />
              </div>

              {/* Item Category */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">项目类别</label>
                <select
                  value={editingItem.category || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer text-slate-800"
                >
                  <option value="" disabled>请选择项目类别</option>
                  <option value="化学指标">化学指标</option>
                  <option value="物理指标">物理指标</option>
                  <option value="磁异">磁异</option>
                </select>
              </div>

              {/* Result Type & Sort Order */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">结果类型</label>
                  <select
                    value={editingItem.resultType || 'number'}
                    onChange={(e) => {
                      const type = e.target.value as 'number' | 'text' | 'enum';
                      setEditingItem({
                        ...editingItem,
                        resultType: type,
                        unit: type === 'number' ? (editingItem.unit || '%') : '',
                        standard: '', // Clear to link cleanly
                        enumOptions: type === 'enum' ? '合格,不合格' : '',
                      });
                    }}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer"
                  >
                    <option value="number">数字 (Number)</option>
                    <option value="text">文本 (Text)</option>
                    <option value="enum">枚举 (Enum)</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">排序权重</label>
                  <input 
                    type="number"
                    value={editingItem.sortOrder !== undefined ? editingItem.sortOrder : 100}
                    onChange={(e) => setEditingItem({...editingItem, sortOrder: parseInt(e.target.value) || 0})}
                    placeholder="如: 10"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                  />
                </div>
              </div>

              {/* Enum options linkage */}
              {editingItem.resultType === 'enum' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200 p-4 bg-purple-50/50 rounded-xl border border-purple-100">
                  <label className="text-[10px] font-black text-purple-700 uppercase tracking-widest">配置枚举选项列表 (逗号隔开)</label>
                  <input 
                    value={editingItem.enumOptions || ''}
                    onChange={(e) => {
                      setEditingItem({...editingItem, enumOptions: e.target.value});
                    }}
                    placeholder="如: 合格,不合格 或是 符合,异常,未检"
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                  />
                  <p className="text-[9px] font-medium text-slate-400 pt-1 leading-normal">
                    修改选项后，下方的判定基准下拉框会自动联动并刷新候选列表。
                  </p>
                </div>
              )}

              {/* Dynamic criterion base linkage */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    判定基准 
                    {editingItem.resultType === 'enum' && ' (联动枚举)'}
                  </label>
                  
                  {editingItem.resultType === 'enum' ? (
                    <select
                      value={editingItem.standard || ''}
                      onChange={(e) => setEditingItem({...editingItem, standard: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer"
                    >
                      <option value="">请选择作为判定标准的选项</option>
                      {(editingItem.enumOptions || '').split(/[,，]/).map(opt => opt.trim()).filter(Boolean).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input 
                      value={editingItem.standard || ''}
                      onChange={(e) => setEditingItem({...editingItem, standard: e.target.value})}
                      placeholder={
                        editingItem.resultType === 'text' 
                          ? "例如: 合格 或 符合工艺标准" 
                          : "例如: > 20.5 或 50.0 - 55.0"
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:ring-2 focus:ring-primary/10 outline-none font-mono"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">单位 {editingItem.resultType !== 'number' && '(非必填)'}</label>
                  <input 
                    value={editingItem.unit || ''}
                    onChange={(e) => setEditingItem({...editingItem, unit: e.target.value})}
                    placeholder={editingItem.resultType === 'number' ? "%" : "例: ppb 或无"}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                  />
                </div>
              </div>

              {/* Method & Equipment (Optional) */}
              <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">检测方法 (非必填)</label>
                  <input 
                    value={editingItem.method || ''}
                    onChange={(e) => setEditingItem({...editingItem, method: e.target.value})}
                    placeholder="如: ICP-OES 或是 滴定法"
                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">仪器设备 (非必填)</label>
                  <input 
                    value={editingItem.instrument || ''}
                    onChange={(e) => setEditingItem({...editingItem, instrument: e.target.value})}
                    placeholder="如: 电感耦合质谱分析仪"
                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary/10 outline-none"
                  />
                </div>
              </div>

              {/* Active / Disabled Status field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">启用状态</label>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, status: 'active' })}
                    className={cn(
                      "flex-1 py-3 px-4 rounded-xl border text-xs font-bold transition-all duration-200",
                      (editingItem.status || 'active') === 'active'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-600/10 font-bold'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                    )}
                  >
                    启用 (Active)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, status: 'disabled' })}
                    className={cn(
                      "flex-1 py-3 px-4 rounded-xl border text-xs font-bold transition-all duration-200",
                      editingItem.status === 'disabled'
                        ? 'border-rose-600 bg-rose-50 text-rose-700 ring-2 ring-rose-600/10 font-bold'
                        : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
                    )}
                  >
                    禁用 (Disabled)
                  </button>
                </div>
              </div>
            </div>

            <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 text-slate-400 font-bold text-sm uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={saveItem}
                className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-800 shadow-lg shadow-primary/20 transition-all duration-200"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>保存标准</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
