import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Settings2, 
  ChevronRight, 
  PlusCircle, 
  X,
  CheckCircle2,
  AlertCircle,
  Check
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MOCK_TEMPLATES, MOCK_DETECTION_STANDARDS } from '../constants';
import { SampleTemplate, DetectionItem, DetectionStandard } from '../types';

const getSampleTypeBadgeClass = (type: string) => {
  switch (type) {
    case '成品':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-250/50';
    case '半成品':
      return 'bg-amber-50 text-amber-700 border border-amber-250/50';
    case '原材料':
      return 'bg-blue-50 text-blue-700 border border-blue-250/50';
    case '中控样':
      return 'bg-purple-50 text-purple-700 border border-purple-250/50';
    case '环保/废水样':
      return 'bg-rose-50 text-rose-700 border border-rose-250/50';
    default:
      return 'bg-slate-50 text-slate-700 border border-slate-200/50';
  }
};

const getItemId = (item: DetectionItem) => {
  if (item.id) return item.id;
  const std = MOCK_DETECTION_STANDARDS.find(s => s.name === item.name);
  return std?.id || '--';
};

const getItemResultType = (item: DetectionItem) => {
  if (item.resultType) return item.resultType;
  const std = MOCK_DETECTION_STANDARDS.find(s => s.name === item.name);
  return std?.resultType || 'number';
};

export const TemplateManagement = () => {
  const [templates, setTemplates] = useState<SampleTemplate[]>(MOCK_TEMPLATES);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Partial<SampleTemplate> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('所有类型');

  // Item selector state
  const [isItemSelectorOpen, setIsItemSelectorOpen] = useState(false);
  const [itemSearchQuery, setItemSearchQuery] = useState('');

  const handleCreate = () => {
    setEditingTemplate({
      name: '',
      productModels: [],
      sampleType: '中控样',
      requireAudit: true, // 默认需要审核
      sortOrder: 10,      // 默认排序字段
      items: [],          // Starting empty so users can select from list
      status: 'active',
    });
    setIsEditorOpen(true);
  };

  const handleEdit = (template: SampleTemplate) => {
    setEditingTemplate({ ...template });
    setIsEditorOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除该预设模板吗？此操作不可撤销。')) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  const toggleItemSelection = (std: DetectionStandard) => {
    if (!editingTemplate) return;
    const items = editingTemplate.items || [];
    const exists = items.some(i => i.name === std.name);
    if (exists) {
      setEditingTemplate({
        ...editingTemplate,
        items: items.filter(i => i.name !== std.name)
      });
    } else {
      setEditingTemplate({
        ...editingTemplate,
        items: [...items, {
          name: std.name,
          standard: std.standard,
          unit: std.unit,
          method: std.method,
          content: std.category || ''
        }]
      });
    }
  };

  const removeItem = (index: number) => {
    if (editingTemplate && editingTemplate.items) {
      const newItems = [...editingTemplate.items];
      newItems.splice(index, 1);
      setEditingTemplate({ ...editingTemplate, items: newItems });
    }
  };

  const saveTemplate = () => {
    if (!editingTemplate?.name) return alert('请输入模板名称');
    
    if (editingTemplate.id) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? (editingTemplate as SampleTemplate) : t));
    } else {
      const newTpl: SampleTemplate = {
        ...(editingTemplate as SampleTemplate),
        id: `TPL-${Math.floor(Math.random() * 1000)}`,
        createdAt: new Date().toLocaleString(),
      };
      setTemplates([newTpl, ...templates]);
    }
    setIsEditorOpen(false);
  };

  const filteredTemplates = templates
    .filter(tpl => {
      const matchesSearch = tpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            tpl.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === '所有类型' || tpl.sampleType === selectedType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-3">样品模板管理</h1>
          <p className="text-sm font-medium text-slate-400">预定义各工艺环节的检测业务标准，确保全量样本分析的同质化与合规性。</p>
        </div>
        <button 
          onClick={handleCreate}
          className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-850 transition-all shadow-lg active:scale-95"
        >
          <Plus className="h-5 w-5" />
          <span>新增模版</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索模板名称..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 font-medium"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">样品类型:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-black text-slate-700 outline-none hover:border-slate-300 focus:ring-2 focus:ring-primary/15 transition-all cursor-pointer min-w-[120px]"
            >
              <option value="所有类型">所有类型</option>
              <option value="中控样">中控样</option>
              <option value="成品">成品</option>
              <option value="半成品">半成品</option>
              <option value="原材料">原材料</option>
              <option value="环保/废水样">环保/废水样</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2.5 py-1 border border-slate-150 rounded-lg uppercase tracking-widest">
            共 {filteredTemplates.length} 条预设
          </span>
        </div>
      </div>

      {/* Template Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest pl-8">排序</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">模板编号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">模板名称</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">样品类型</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">审核配置</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">检测项目数量</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">创建时间</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">状态</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-300 uppercase tracking-widest text-right pr-8">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTemplates.map((tpl) => (
                <tr key={tpl.id} className="group hover:bg-slate-50/70 transition-all duration-200">
                  <td className="py-5 px-6 pl-8">
                    <span className="text-xs font-mono font-black text-slate-500 bg-slate-100/80 px-2.5 py-1 border border-slate-200/50 rounded-lg">
                      {tpl.sortOrder ?? 10}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-xs font-mono font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{tpl.id}</span>
                  </td>
                  <td className="py-5 px-6">
                    <p className="text-sm font-bold text-slate-800 leading-tight group-hover:text-primary transition-colors">{tpl.name}</p>
                  </td>
                  <td className="py-5 px-6">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider",
                      getSampleTypeBadgeClass(tpl.sampleType || '')
                    )}>
                      {tpl.sampleType || '未指定'}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider",
                      tpl.requireAudit !== false 
                        ? "bg-amber-50 text-amber-700 border-amber-200" 
                        : "bg-slate-50 text-slate-500 border-slate-200"
                    )}>
                      {tpl.requireAudit !== false ? '需要审核' : '即时归档'}
                    </span>
                  </td>

                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-black text-slate-700">{tpl.items.length} 组</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <p className="text-[10px] font-medium text-slate-400">{tpl.createdAt}</p>
                  </td>
                  <td className="py-5 px-6">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                      tpl.status === 'active' 
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    )}>
                      {tpl.status === 'active' && <div className="h-1 w-1 bg-emerald-600 rounded-full animate-pulse" />}
                      {tpl.status === 'active' ? '启用' : '禁用'}
                    </span>
                  </td>
                  <td className="py-5 px-6 pr-8 text-right">
                    <div className="flex items-center justify-end gap-4">
                       <button 
                         onClick={() => handleEdit(tpl)}
                         className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                       >
                         编辑配置
                       </button>
                       <button 
                         onClick={() => handleDelete(tpl.id)}
                         className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:underline"
                       >
                         删除模板
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        

      </div>

      {/* Template Editor Modal */}
      {isEditorOpen && editingTemplate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsEditorOpen(false)} />
          <div className="bg-white rounded-[14px] w-full max-w-4xl max-h-full flex flex-col shadow-2xl relative z-10 animate-in zoom-in-95 duration-200">
             {/* Modal Header */}
             <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between shrink-0">
               <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
                    {editingTemplate.id ? '编辑已存模板' : '创建业务模板'}
                  </h2>
                  <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">配置标准化 analysis 流程与质量边界</p>
               </div>
               <button onClick={() => setIsEditorOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                 <X className="h-6 w-6" />
               </button>
             </div>

             {/* Modal Content */}
             <div className="flex-1 overflow-y-auto px-10 py-8 space-y-10 custom-scrollbar">
                {/* Basic Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-50 pb-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">基础业务属性</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">模板显示名称</label>
                        <input 
                           value={editingTemplate.name}
                           onChange={(e) => setEditingTemplate({...editingTemplate, name: e.target.value})}
                           placeholder="例如: 三元前驱体中控 analysis 模板"
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">样品类型</label>
                        <select
                          value={editingTemplate.sampleType || ''}
                          onChange={(e) => setEditingTemplate({...editingTemplate, sampleType: e.target.value})}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer text-slate-800"
                        >
                          <option value="" disabled>请选择样品类型</option>
                          <option value="中控样">中控样</option>
                          <option value="成品">成品</option>
                          <option value="半成品">半成品</option>
                          <option value="原材料">原材料</option>
                          <option value="环保/废水样">环保/废水样</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">检测结果审核配置</label>
                        <select
                          value={editingTemplate.requireAudit !== false ? 'true' : 'false'}
                          onChange={(e) => setEditingTemplate({...editingTemplate, requireAudit: e.target.value === 'true'})}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none cursor-pointer text-slate-800"
                        >
                          <option value="true">需要审核（默认）</option>
                          <option value="false">无需审核（录入后直接归档）</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">排序序号 (升序)</label>
                        <input 
                           type="number"
                           value={editingTemplate.sortOrder ?? ''}
                           onChange={(e) => setEditingTemplate({...editingTemplate, sortOrder: e.target.value === '' ? undefined : Number(e.target.value)})}
                           placeholder="输入顺序数值，如 10, 20"
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                        />
                     </div>
                  </div>
                </div>

                {/* Items Section */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">检测项目 & 判定标准</h4>
                    </div>
                    <div className="flex items-center gap-4">
                      <button 
                        type="button"
                        onClick={() => setIsItemSelectorOpen(true)}
                        className="text-[10px] font-black text-white bg-primary hover:bg-emerald-850 px-3 py-1.5 rounded-lg uppercase tracking-widest flex items-center gap-1.5 active:scale-95 transition-all text-xs shadow-md"
                      >
                        <PlusCircle className="h-4 w-4" /> 选择检测项目
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {!editingTemplate.items || editingTemplate.items.length === 0 ? (
                      <div className="py-12 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 bg-slate-50/40">
                        <div className="p-3 bg-slate-100 rounded-full text-slate-400">
                          <Settings2 className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-600">未选择任何检测项目</p>
                          <p className="text-xs text-slate-400 mt-1">请点击上方“选择检测项目”从标准库中勾选导入</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsItemSelectorOpen(true)}
                          className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-emerald-800 transition-all active:scale-95 shadow"
                        >
                          立即勾选导入
                        </button>
                      </div>
                    ) : (
                      editingTemplate.items.map((item, idx) => (
                        <div key={idx} className="p-5 bg-slate-50/50 rounded-2xl border border-dashed border-slate-250 group relative animate-in fade-in slide-in-from-top-1 duration-200">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                             <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <p className="text-[9px] font-black text-slate-400 uppercase">检测项目</p>
                                  <span className="text-[9px] font-mono font-black text-slate-500 bg-slate-105/80 px-1.5 py-0.5 rounded-md border border-slate-200/50">
                                    编号: {getItemId(item)}
                                  </span>
                                </div>
                                <div className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-800 flex items-center justify-between h-[38px] shadow-sm">
                                  <span className="truncate mr-2">{item.name}</span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {item.content && (
                                      <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase border border-slate-150">
                                        {item.content}
                                      </span>
                                    )}
                                    <span className="text-[8px] bg-teal-50 text-teal-700 border border-teal-200/60 px-1.5 py-0.5 rounded font-bold uppercase">
                                      {getItemResultType(item) === 'number' ? '数值型' : getItemResultType(item) === 'text' ? '文本型' : '选择型'}
                                    </span>
                                  </div>
                                </div>
                             </div>
                             <div className="space-y-2">
                                <p className="text-[9px] font-black text-slate-400 uppercase">标准范围</p>
                                <input 
                                  value={item.standard}
                                  onChange={(e) => {
                                    const items = [...(editingTemplate.items || [])];
                                    items[idx].standard = e.target.value;
                                    setEditingTemplate({...editingTemplate, items});
                                  }}
                                  className="w-full px-4 py-2 text-xs font-black border border-slate-200 bg-white rounded-lg outline-none font-mono focus:ring-2 focus:ring-primary/10 h-[38px]"
                                  placeholder="例如: > 20.5"
                                />
                             </div>
                             <div className="space-y-2">
                                <p className="text-[9px] font-black text-slate-400 uppercase">单位</p>
                                <input 
                                  value={item.unit}
                                  onChange={(e) => {
                                    const items = [...(editingTemplate.items || [])];
                                    items[idx].unit = e.target.value;
                                    setEditingTemplate({...editingTemplate, items});
                                  }}
                                  className="w-full px-4 py-2 text-xs font-bold border border-slate-200 bg-white rounded-lg outline-none focus:ring-2 focus:ring-primary/10 h-[38px]"
                                  placeholder="%"
                                />
                             </div>
                          </div>
                          
                          <button 
                            type="button"
                            onClick={() => removeItem(idx)}
                            className="absolute -right-2 -top-2 h-6 w-6 bg-white shadow-md border border-slate-150 rounded-full flex items-center justify-center text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
             </div>

             {/* Modal Footer */}
             <div className="px-10 py-6 border-t border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5 text-amber-500">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-tight">修改后将影响后续所有以此模板录入的单据</span>
                </div>
                <div className="flex items-center gap-4">
                   <button 
                    onClick={() => setIsEditorOpen(false)}
                    className="px-6 py-2.5 text-slate-400 font-bold text-sm uppercase tracking-widest hover:text-slate-600"
                   >
                     取消
                   </button>
                   <button 
                    onClick={saveTemplate}
                    className="px-8 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-800 shadow-xl shadow-primary/20"
                   >
                     <CheckCircle2 className="h-5 w-5" />
                     <span>确认保存模板</span>
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Item Selection Popup Modal */}
      {isItemSelectorOpen && editingTemplate && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 sm:p-12 overflow-hidden animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsItemSelectorOpen(false)} />
          <div className="bg-white rounded-[14px] w-full max-w-2xl max-h-[85%] flex flex-col shadow-2xl relative z-10 animate-in zoom-in-95 duration-200">
             {/* Modal Header */}
             <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
               <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">
                    从标准检测项目库勾选
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 tracking-wider">勾选需要包含在本预设模版中的检验指标，支持快速检索</p>
               </div>
               <button onClick={() => setIsItemSelectorOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-900 transition-colors">
                 <X className="h-5 w-5" />
               </button>
             </div>

             {/* Search Area */}
             <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 shrink-0">
               <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="搜索项目名称、分类名称、分析方法等..."
                   value={itemSearchQuery}
                   onChange={(e) => setItemSearchQuery(e.target.value)}
                   className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-black focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                 />
               </div>
             </div>

             {/* List of Standards */}
             <div className="flex-1 overflow-y-auto px-8 py-6 space-y-3 custom-scrollbar">
               {MOCK_DETECTION_STANDARDS.filter(std => {
                 const q = itemSearchQuery.toLowerCase();
                 return std.name.toLowerCase().includes(q) || 
                        std.category.toLowerCase().includes(q) ||
                        std.method.toLowerCase().includes(q);
               }).map(std => {
                 const isChecked = editingTemplate.items?.some(i => i.name === std.name);
                 return (
                   <div 
                     key={std.id}
                     onClick={() => toggleItemSelection(std)}
                     className={cn(
                       "flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer select-none",
                       isChecked 
                         ? "bg-emerald-50/30 border-emerald-250/50 hover:bg-emerald-50/50" 
                         : "bg-slate-50/50 border-slate-200/50 hover:bg-slate-50"
                     )}
                   >
                     {/* Checkbox Icon */}
                     <div className={cn(
                       "h-5 w-5 rounded border flex items-center justify-center transition-all shrink-0",
                       isChecked 
                         ? "bg-primary border-primary text-white" 
                         : "border-slate-300 bg-white hover:border-slate-400"
                     )}>
                       {isChecked && <Check className="h-3.5 w-3.5 stroke-[4.5]" />}
                     </div>

                     {/* Item Info */}
                     <div className="flex-1">
                       <div className="flex items-center gap-2">
                         <span className="text-xs font-black text-slate-800">{std.name}</span>
                         <span className="text-[9px] font-black tracking-wide uppercase px-2 py-0.5 rounded border border-slate-200 text-slate-500 bg-slate-100 bg-opacity-70 font-sans">
                           {std.category}
                         </span>
                       </div>
                       <div className="text-[10px] font-bold text-slate-400 mt-1 flex items-center gap-4">
                         <span>分析方法: <span className="text-slate-650 font-mono font-bold">{std.method}</span></span>
                         <span>出厂判定范围: <span className="text-slate-650 font-mono font-bold">{std.standard} {std.unit}</span></span>
                       </div>
                     </div>
                   </div>
                 );
               })}

               {MOCK_DETECTION_STANDARDS.filter(std => {
                 const q = itemSearchQuery.toLowerCase();
                 return std.name.toLowerCase().includes(q) || 
                        std.category.toLowerCase().includes(q) ||
                        std.method.toLowerCase().includes(q);
               }).length === 0 && (
                 <div className="py-12 text-center text-slate-400 text-xs font-bold bg-slate-50/50 rounded-xl border border-dashed">
                   无匹配的检测标准项目
                 </div>
               )}
             </div>

             {/* Footer */}
             <div className="px-8 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-b-[14px] shrink-0">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                 已挑选指标: <span className="text-primary font-mono text-sm">{(editingTemplate.items || []).length}</span> 个
               </span>
               <button 
                 onClick={() => setIsItemSelectorOpen(false)}
                 className="px-6 py-2 bg-primary text-white rounded-lg text-xs font-black hover:bg-emerald-805 transition-all shadow-md active:scale-95"
               >
                 确定 (完成)
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
