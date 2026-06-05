import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  X, 
  UserCheck, 
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Building2,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Department {
  id: string;
  name: string;
  manager: string;
  status: 'active' | 'inactive';
}

const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'DEPT-01',
    name: '产品1生产车间1',
    manager: '张建国',
    status: 'active',
  },
  {
    id: 'DEPT-02',
    name: '产品2生产车间',
    manager: '李德明',
    status: 'active',
  },
  {
    id: 'DEPT-03',
    name: '分析中心',
    manager: '王晓枫',
    status: 'active',
  }
];

export const DepartmentManagement = () => {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Partial<Department> | null>(null);

  const handleCreate = () => {
    setEditingDept({
      name: '',
      manager: '',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (dept: Department) => {
    setEditingDept({ ...dept });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`确定要彻底删除部门【${name}】吗？`)) {
      setDepartments(prev => prev.filter(d => d.id !== id));
    }
  };

  const toggleDeptStatus = (id: string) => {
    setDepartments(prev => prev.map(d => {
      if (d.id === id) {
        return {
          ...d,
          status: d.status === 'active' ? 'inactive' : 'active'
        };
      }
      return d;
    }));
  };

  const saveDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept?.name) {
      alert('请输入部门名称');
      return;
    }
    if (!editingDept?.manager) {
      alert('请输入负责人姓名');
      return;
    }

    if (editingDept.id) {
      // Editing
      setDepartments(prev => prev.map(d => d.id === editingDept.id ? (editingDept as Department) : d));
    } else {
      // Creating
      const newIdNum = Math.max(...departments.map(d => {
        const parsed = parseInt(d.id.split('-')[1]);
        return isNaN(parsed) ? 0 : parsed;
      }), 0) + 1;
      const newId = `DEPT-${newIdNum.toString().padStart(2, '0')}`;
      const newObj: Department = {
        name: editingDept.name || '',
        manager: editingDept.manager || '',
        status: editingDept.status || 'active',
        id: newId
      };
      setDepartments(prev => [newObj, ...prev]);
    }
    setIsModalOpen(false);
  };

  // Filter root array
  const filteredDepartments = departments.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          d.manager.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-2">部门管理</h1>
          <p className="text-xs font-bold text-slate-400">配置高精智能样品质控工厂的一级生产车间与中枢化验分析中心。</p>
        </div>
        <button 
          onClick={handleCreate}
          className="px-5 py-2.5 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-800 transition-all shadow active:scale-95 shrink-0 self-start md:self-end text-xs"
        >
          <Plus className="h-4 w-4" />
          <span>添加部门</span>
        </button>
      </div>

      {/* Filter and Query bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="relative flex-1 w-full md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="搜索部门名称、负责人..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/10 font-bold text-slate-700"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-black text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer outline-none w-full md:w-auto"
          >
            <option value="all">所有状态</option>
            <option value="active">启用中</option>
            <option value="inactive">已停用</option>
          </select>

          {(searchTerm || statusFilter !== 'all') && (
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
              className="text-xs font-black text-primary hover:underline px-2 shrink-0"
            >
              重置
            </button>
          )}
        </div>

        <div className="ml-auto hidden md:block">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100/70 px-2.5 py-1 rounded-lg">
            检索结果: {filteredDepartments.length}
          </span>
        </div>
      </div>

      {/* Table-Structured List View */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest w-1/4">部门编码</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest w-1/3">部门名称</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">负责人</th>
              <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">业务状态</th>
              <th className="py-4 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredDepartments.map((dept) => (
              <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="py-5 px-8">
                  <span className="text-xs font-bold text-slate-400 font-mono bg-slate-50 border border-slate-200/50 px-2 py-1 rounded">
                    {dept.id}
                  </span>
                </td>
                <td className="py-5 px-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-black text-slate-800">
                      {dept.name}
                    </span>
                  </div>
                </td>
                <td className="py-5 px-6">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500">
                      {dept.manager.charAt(0)}
                    </div>
                    <span className="text-xs font-bold text-slate-600">
                      {dept.manager}
                    </span>
                  </div>
                </td>
                <td className="py-5 px-6">
                  <button 
                    onClick={() => toggleDeptStatus(dept.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-sm",
                      dept.status === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                    )}
                  >
                    {dept.status === 'active' ? <CheckCircle2 className="h-3 w-3" /> : <ToggleLeft className="h-3 w-3" />}
                    {dept.status === 'active' ? '启用中' : '已禁用'}
                  </button>
                </td>
                <td className="py-5 px-8 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleEdit(dept)}
                      className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all"
                      title="编辑"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(dept.id, dept.name)}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      title="删除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredDepartments.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center">
                    <AlertCircle className="h-8 w-8 text-slate-350 mb-2" />
                    <p className="text-xs font-bold">没有匹配的部门或车间</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Editing / Creating Modal */}
      {isModalOpen && editingDept && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-150 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h2 className="text-sm font-black text-slate-800 tracking-tight">
                  {editingDept.id ? '编辑部门' : '新增部门'}
                </h2>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">请填写必要的架构节点细节。</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors"
                type="button"
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={saveDept} className="p-6 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">部门名称 *</label>
                  <input 
                    type="text" 
                    required
                    value={editingDept.name || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })}
                    placeholder="请输入部门名称 (如: 产品1生产车间1)"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-primary focus:bg-white focus:outline-none rounded-lg text-xs font-semibold text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">主负责人 *</label>
                  <input 
                    type="text" 
                    required
                    value={editingDept.manager || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, manager: e.target.value })}
                    placeholder="请输入主负责人姓名"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-primary focus:bg-white focus:outline-none rounded-lg text-xs font-semibold text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">业务状态</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-700">
                      <input 
                        type="radio" 
                        name="status"
                        checked={editingDept.status === 'active'}
                        onChange={() => setEditingDept({ ...editingDept, status: 'active' })}
                        className="text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span>正常启用</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-700">
                      <input 
                        type="radio" 
                        name="status"
                        checked={editingDept.status === 'inactive'}
                        onChange={() => setEditingDept({ ...editingDept, status: 'inactive' })}
                        className="text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span>停用</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-lg font-bold transition-all text-xs"
                >
                  取消
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-emerald-800 text-white rounded-lg font-bold transition-all shadow-sm active:scale-95 text-xs"
                >
                  确认保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
