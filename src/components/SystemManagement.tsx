import React, { useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  Binary, 
  Search, 
  Plus, 
  MoreHorizontal, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  XCircle,
  ChevronRight,
  Shield,
  Layers,
  Check,
  ChevronDown,
  Key
} from 'lucide-react';
import { cn } from '../lib/utils';

type SystemTab = 'users' | 'roles' | 'departments';

interface User {
  id: string;
  account: string;
  name: string;
  department: string;
  role: string;
  phone: string;
  status: 'enabled' | 'disabled';
}

interface Role {
  id: string;
  name: string;
  permissions: string[];
}

interface Department {
  id: string;
  name: string;
  parent?: string;
  children?: Department[];
}

const MENU_PERMISSIONS = [
  { id: 'dashboard', label: '统计报表' },
  { id: 'sample-entry', label: '制样管理' },
  { id: 'receipt', label: '收样管理' },
  { id: 'analysis-tasks', label: '分析任务' },
  { id: 'analysis-audit', label: '结果审核' },
  { id: 'templates', label: '样品模板管理' },
  { id: 'detection-items', label: '检测项目管理' },
  { id: 'senders', label: '送样人管理' },
  { id: 'settings', label: '系统管理' },
];

export const SystemManagement = () => {
  const [activeTab, setActiveTab] = useState<SystemTab>('users');
  const [selectedRoleId, setSelectedRoleId] = useState<string>('admin');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('所有部门');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  
  // Mock Data
  const [users, setUsers] = useState<User[]>([
    { id: '1', account: 'admin', name: '系统管理员', department: '分析中心', role: '系统管理员', phone: '13800000000', status: 'enabled' },
    { id: '2', account: 'wang.gong', name: '王工', department: '产品2生产车间', role: '制样人员（车间）', phone: '13912345678', status: 'enabled' },
    { id: '3', account: 'li.fen', name: '李芬', department: '分析中心', role: '分析人员（分析中心）', phone: '13788889999', status: 'enabled' },
    { id: '4', account: 'zhao.he', name: '赵核', department: '分析中心', role: '审核人员（分析中心）', phone: '15066667777', status: 'enabled' },
  ]);

  const [roles, setRoles] = useState<Role[]>([
    { id: 'admin', name: '系统管理员', permissions: MENU_PERMISSIONS.map(p => p.id) },
    { id: 'sampler', name: '制样人员（车间）', permissions: ['dashboard', 'sample-entry', 'receipt'] },
    { id: 'analyst', name: '分析人员（分析中心）', permissions: ['dashboard', 'analysis-tasks'] },
    { id: 'auditor', name: '审核人员（分析中心）', permissions: ['dashboard', 'analysis-audit'] },
  ]);

  // Role Modals state
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);

  const handleCreateRole = () => {
    setEditingRole({
      id: '',
      name: '',
      permissions: []
    });
    setIsRoleModalOpen(true);
  };

  const handleEditRole = (role: Role) => {
    setEditingRole({ ...role });
    setIsRoleModalOpen(true);
  };

  const handleDeleteRole = (role: Role) => {
    // Check if roles are assigned to any current user
    const isUsed = users.some(u => u.role === role.name || u.role === role.id);
    if (isUsed) {
      alert(`删除校验未通过：该角色【${role.name}】已被赋予系统用户，无法删除！`);
      return;
    }
    if (confirm(`确定要彻底删除系统角色【${role.name}】(编号: ${role.id}) 吗？`)) {
      const updatedRoles = roles.filter(r => r.id !== role.id);
      setRoles(updatedRoles);
      if (selectedRoleId === role.id) {
        setSelectedRoleId(updatedRoles[0]?.id || '');
      }
    }
  };

  const saveRole = () => {
    if (!editingRole?.id || !editingRole?.name) {
      alert('请填写完整的角色编号和角色名称！');
      return;
    }

    const idCode = editingRole.id.trim();
    const nameCode = editingRole.name.trim();

    const idPattern = /^[a-zA-Z0-9\-_]+$/;
    if (!idPattern.test(idCode)) {
      alert('角色编号只能包含英文、数字、中划线或下划线！');
      return;
    }

    const isEdit = roles.some(r => r.id === idCode);
    const nameCollision = roles.some(r => r.name === nameCode && r.id !== idCode);
    if (nameCollision) {
      alert('具有该名称的角色配置已存在！');
      return;
    }

    if (isEdit) {
      setRoles(roles.map(r => r.id === idCode ? { ...r, name: nameCode } : r));
    } else {
      const newRole: Role = {
        id: idCode,
        name: nameCode,
        permissions: editingRole.permissions || []
      };
      setRoles([...roles, newRole]);
      setSelectedRoleId(idCode);
    }
    setIsRoleModalOpen(false);
  };

  const togglePermission = (permissionId: string) => {
    setRoles(prev => prev.map(role => {
      if (role.id === selectedRoleId) {
        const exists = role.permissions.includes(permissionId);
        const updatedPermissions = exists 
          ? role.permissions.filter(p => p !== permissionId)
          : [...role.permissions, permissionId];
        return { ...role, permissions: updatedPermissions };
      }
      return role;
    }));
  };

  const saveUser = () => {
    if (!editingUser?.account || !editingUser?.name || !editingUser?.phone) {
      alert('请填写完整的用户账号、姓名及手机号码！');
      return;
    }

    const phonePattern = /^1[3-9]\d{9}$/;
    if (!phonePattern.test(editingUser.phone)) {
      alert('请输入正确的 11 位手机号码！');
      return;
    }

    if (editingUser.id) {
      setUsers(users.map(u => u.id === editingUser.id ? (editingUser as User) : u));
    } else {
      const newUser: User = {
        ...(editingUser as User),
        id: Math.random().toString(36).substr(2, 9),
      } as User;
      setUsers([...users, newUser]);
    }
    setIsUserModalOpen(false);
  };

  const [departments, setDepartments] = useState<Department[]>([
    { id: '1', name: '产品1生产车间1' },
    { id: '2', name: '产品2生产车间' },
    { id: '3', name: '分析中心' },
  ]);

  // Tab - Users
  const renderUserManagement = () => {
    const filteredUsers = users.filter(user => {
      const matchesSearch = user.account.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                            user.name.toLowerCase().includes(userSearchQuery.toLowerCase());
      const matchesDept = selectedDeptFilter === '所有部门' || 
                          user.department.includes(selectedDeptFilter) || 
                          (selectedDeptFilter === '生产中心' && (user.department.includes('制样') || user.department.includes('生产')));
      return matchesSearch && matchesDept;
    });

    const handleCreateUser = () => {
      setEditingUser({
        account: '',
        name: '',
        department: '分析中心',
        role: '分析人员（分析中心）',
        phone: '',
        status: 'enabled'
      });
      setIsUserModalOpen(true);
    };

    const handleEditUser = (user: User) => {
      setEditingUser({ ...user });
      setIsUserModalOpen(true);
    };

    const handleDeleteUser = (id: string) => {
      if (confirm('是否确定删除该用户账号？')) {
        setUsers(users.filter(u => u.id !== id));
      }
    };

    const handleResetPassword = (user: User) => {
      if (confirm(`确定要重置用户【${user.name}】（账号: ${user.account}）的登录密码吗？`)) {
        alert(`密码重置完成！\n用户【${user.name}】的登录密码已被重置为：Gclm@2026\n已通过短信同步提示手机号为：${user.phone || '未设置'}`);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-md group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="搜索账号、姓名或手机号..." 
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
              />
            </div>
            <select 
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-500 outline-none cursor-pointer"
            >
              <option value="所有部门">所有部门</option>
              {departments.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={handleCreateUser}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-xs"
          >
            <Plus className="h-4 w-4" />
            <span>创建用户</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">用户账号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">姓名</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">所属部门</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">手机号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">赋予角色</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">账号状态</th>
                <th className="py-4 px-6 text-right pr-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-slate-700">{user.account}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-bold text-slate-700">{user.name}</span>
                  </td>
                  <td className="py-4 px-6">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        <span className="text-xs font-bold text-slate-500">{user.department}</span>
                     </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-xs font-semibold text-slate-600 font-mono">{user.phone || '--'}</span>
                  </td>
                  <td className="py-4 px-6">
                     <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-1 rounded-md uppercase tracking-tighter">
                        {user.role}
                     </span>
                  </td>
                  <td className="py-4 px-6">
                    <button 
                      onClick={() => {
                        setUsers(users.map(u => u.id === user.id ? { ...u, status: u.status === 'enabled' ? 'disabled' : 'enabled' } : u));
                      }}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-sm",
                        user.status === 'enabled' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                      )}
                    >
                      {user.status === 'enabled' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {user.status === 'enabled' ? '正常启用' : '禁用中'}
                    </button>
                  </td>
                  <td className="py-4 px-6 text-right pr-6">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleResetPassword(user)}
                        className="px-2.5 py-1 text-[10px] font-black text-amber-600 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200/45 transition-all flex items-center gap-1 shrink-0"
                        title="密码重置"
                      >
                        <Key className="h-3 w-3" />
                        <span>重置密码</span>
                      </button>
                      <button 
                        onClick={() => handleEditUser(user)}
                        className="p-1.5 text-slate-400 hover:text-primary hover:bg-white rounded-lg transition-all shadow-sm"
                        title="编辑"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-white rounded-lg transition-all shadow-sm"
                        title="删除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm font-bold text-slate-400">
                    未找到相关的用户账号
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Tab - Roles
  const renderRoleManagement = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
      {/* Role List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">角色清单</h3>
           <button 
             onClick={handleCreateRole}
             className="h-7 w-7 bg-white border border-slate-200 rounded flex items-center justify-center text-primary hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
             title="新增角色配置"
           >
              <Plus className="h-4 w-4" />
           </button>
        </div>
        <div className="space-y-2">
          {roles.map(role => (
            <div 
              key={role.id}
              onClick={() => setSelectedRoleId(role.id)}
              className={cn(
                "p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group",
                role.id === selectedRoleId ? "bg-white border-primary shadow-lg shadow-primary/5" : "bg-white border-slate-100 hover:border-primary/30"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center",
                  role.id === selectedRoleId ? "bg-primary text-white" : "bg-slate-50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                )}>
                   <Shield className="h-5 w-5" />
                </div>
                <div>
                   <div className="flex items-center gap-1.5">
                      <p className="text-sm font-black text-slate-800">{role.name}</p>
                      <span className="text-[9px] font-black bg-slate-100 border border-slate-200/60 px-1.5 py-0.2 rounded font-mono text-slate-400 uppercase">
                        {role.id}
                      </span>
                   </div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">{role.permissions.length} 项菜单权限</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                 <button 
                   onClick={() => handleEditRole(role)}
                   className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded"
                   title="编辑"
                 >
                   <Edit3 size={14} />
                 </button>
                 <button 
                   onClick={() => handleDeleteRole(role)}
                   className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded"
                   title="删除"
                 >
                   <Trash2 size={14} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm">
           <div className="flex items-center gap-4 mb-8">
              <div className="h-12 w-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                 <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                 <h2 className="text-xl font-black text-slate-800 tracking-tight">角色菜单配置</h2>
                 <p className="text-xs font-bold text-slate-400">正在配置: <span className="text-primary font-black">{roles.find(r => r.id === selectedRoleId)?.name || '未选择'}</span> 的功能访问菜单权限</p>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              {MENU_PERMISSIONS.map(permission => {
                const isChecked = roles.find(r => r.id === selectedRoleId)?.permissions.includes(permission.id);
                return (
                  <div 
                    key={permission.id}
                    onClick={() => togglePermission(permission.id)}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl bg-slate-50 border transition-all cursor-pointer group",
                      isChecked ? "border-primary/40 bg-primary/5" : "border-slate-100 hover:border-primary/20"
                    )}
                  >
                     <div className="flex items-center gap-3">
                        <div className={cn(
                          "h-5 w-5 rounded bg-white border-2 flex items-center justify-center transition-all group-hover:border-primary",
                          isChecked ? "border-primary" : "border-slate-200"
                        )}>
                           {isChecked && <div className="h-2.5 w-2.5 bg-primary rounded-sm" />}
                        </div>
                        <span className="text-xs font-bold text-slate-700">{permission.label}</span>
                     </div>
                     <div className={cn(
                        "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded",
                        permission.id === 'settings' ? "bg-amber-100 text-amber-600" : "bg-slate-200 text-slate-500"
                      )}>
                        {permission.id === 'settings' ? '关键管理' : '标准菜单'}
                     </div>
                  </div>
                );
              })}
           </div>

           <div className="mt-12 flex items-center justify-between pt-6 border-t border-slate-100">
              <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded border-2 border-primary flex items-center justify-center">
                       <Check size={10} className="text-primary stroke-[4]" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase">已选择菜单</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded border-2 border-slate-200" />
                    <span className="text-[10px] font-black text-slate-400 uppercase">无权限</span>
                 </div>
              </div>
              <button 
                onClick={() => alert(`该角色的菜单配置权限方案已成功应用并同步！`)}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all animate-in fade-in"
              >
                保存菜单权限配置
              </button>
           </div>
        </div>
      </div>
    </div>
  );

  // Tab - Departments
  const renderDeptManagement = () => {
    const handleCreateDept = () => {
      const name = prompt('请输入新部门名称:');
      if (!name) return;
      if (departments.some(d => d.name === name)) {
        alert('部门已存在！');
        return;
      }
      const newId = (Math.max(...departments.map(d => {
        const p = parseInt(d.id);
        return isNaN(p) ? 0 : p;
      }), 0) + 1).toString();
      setDepartments([...departments, { id: newId, name }]);
    };

    const handleEditDept = (dept: Department) => {
      const newName = prompt('修改部门名称:', dept.name);
      if (!newName || newName === dept.name) return;
      if (departments.some(d => d.name === newName && d.id !== dept.id)) {
        alert('部门已存在！');
        return;
      }
      setDepartments(departments.map(d => d.id === dept.id ? { ...d, name: newName } : d));
    };

    const handleDeleteDept = (id: string) => {
      if (confirm('确定要删除该系统部门吗？')) {
        setDepartments(departments.filter(d => d.id !== id));
      }
    };

    return (
      <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h2 className="text-xl font-black text-slate-850">组织部门管理</h2>
              <p className="text-xs font-bold text-slate-400">配置并维护全厂的一级组织部门架构形态</p>
           </div>
           <button 
             onClick={handleCreateDept}
             className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black shadow active:scale-95 transition-all"
           >
              <Plus size={14} />
              创建部门
           </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm mt-4">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">部门编号</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">部门名称</th>
                <th className="py-4 px-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-8">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <span className="text-xs font-bold text-slate-400 font-mono bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
                      {dept.id}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-semibold text-slate-700">
                      {dept.name}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleEditDept(dept)}
                        className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteDept(dept.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">系统管理</h1>
          <p className="text-sm font-bold text-slate-400">配置用户权限、角色模型及组织架构</p>
        </div>
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-100 flex gap-1">
          <button 
            onClick={() => setActiveTab('users')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all transition-all",
              activeTab === 'users' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:bg-slate-50"
            )}
          >
            用户管理
          </button>
          <button 
            onClick={() => setActiveTab('roles')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'roles' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:bg-slate-50"
            )}
          >
            角色权限
          </button>
          <button 
            onClick={() => setActiveTab('departments')}
            className={cn(
              "px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'departments' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-400 hover:bg-slate-50"
            )}
          >
            组织部门
          </button>
        </div>
      </div>

      <div className="min-h-[600px]">
        {activeTab === 'users' && renderUserManagement()}
        {activeTab === 'roles' && renderRoleManagement()}
        {activeTab === 'departments' && renderDeptManagement()}
      </div>

      {/* User Modal */}
      {isUserModalOpen && editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden border border-slate-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  {editingUser.id ? '编辑系统用户' : '新增系统用户'}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  设定系统用户账号、姓名及对应的系统访问权限
                </p>
              </div>
              <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">用户账号 (登录账号) *</label>
                <input 
                  type="text" 
                  value={editingUser.account || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, account: e.target.value })}
                  placeholder="如: li.fen"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">真实姓名 *</label>
                <input 
                  type="text" 
                  value={editingUser.name || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  placeholder="如: 李芬"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">手机号 *</label>
                <input 
                  type="text" 
                  maxLength={11}
                  value={editingUser.phone || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  placeholder="如: 13788889999"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">所属一级部门 *</label>
                <select 
                  value={editingUser.department || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none text-slate-800 cursor-pointer"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                  <option value="信息中心">信息中心</option> {/* Fallback */}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">赋予系统角色 *</label>
                <select 
                  value={editingUser.role || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-extrabold focus:ring-2 focus:ring-primary/10 outline-none text-primary cursor-pointer"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsUserModalOpen(false)}
                className="px-4 py-2 text-slate-400 font-bold text-xs uppercase tracking-widest"
              >
                取消
              </button>
              <button 
                onClick={saveUser}
                className="px-6 py-2.5 bg-primary text-white rounded-lg font-black text-xs flex items-center gap-1.5 hover:bg-emerald-800 shadow-lg shadow-primary/20"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>保存配置</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Creation/Editing Modal */}
      {isRoleModalOpen && editingRole && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden border border-slate-150">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  {roles.some(r => r.id === editingRole.id) ? '编辑系统角色' : '新增系统角色'}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  填写角色名称与英文唯一代号
                </p>
              </div>
              <button onClick={() => setIsRoleModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">角色代号/编号 *</label>
                <input 
                  type="text" 
                  value={editingRole.id || ''}
                  disabled={roles.some(r => r.id === editingRole.id)}
                  onChange={(e) => setEditingRole({ ...editingRole, id: e.target.value })}
                  placeholder="输入字母编号, 如 sampler"
                  className={cn(
                    "w-full px-4 py-2.5 border rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary/10 outline-none",
                    roles.some(r => r.id === editingRole.id)
                      ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed font-mono"
                      : "bg-slate-50 border-slate-200 text-slate-800 focus:bg-white font-mono"
                  )}
                />
                {!roles.some(r => r.id === editingRole.id) && (
                  <p className="text-[9px] text-slate-400 font-bold leading-normal">字符格式限定为英文字母、数字、短下划线或连字符</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">角色名称 *</label>
                <input 
                  type="text" 
                  value={editingRole.name || ''}
                  onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                  placeholder="请输入直观角色名称, 如 车间制样专员"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:bg-white focus:ring-2 focus:ring-primary/10 outline-none text-slate-800"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsRoleModalOpen(false)}
                className="px-4 py-2 text-slate-400 font-bold text-xs uppercase tracking-widest"
              >
                取消
              </button>
              <button 
                onClick={saveRole}
                className="px-6 py-2.5 bg-primary text-white rounded-lg font-black text-xs flex items-center gap-1.5 hover:bg-emerald-800 shadow-lg shadow-primary/20"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>保存并应用</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
