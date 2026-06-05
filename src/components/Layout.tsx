import React from 'react';
import { 
  BarChart3, 
  Beaker, 
  ClipboardList, 
  Factory, 
  LayoutDashboard, 
  LogOut, 
  HelpCircle, 
  Network, 
  Settings, 
  Bell, 
  Search,
  FlaskConical,
  Barcode,
  User,
  Smartphone,
  Users,
  ShieldCheck,
  LineChart
} from 'lucide-react';
import { cn } from '../lib/utils';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  collapsed?: boolean;
}

const NavItem = ({ icon, label, active, onClick, collapsed }: NavItemProps) => (
  <div
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 px-4 py-3 cursor-pointer transition-all duration-200 group relative",
      active 
        ? "bg-primary/10 text-primary border-r-4 border-primary font-semibold" 
        : "text-slate-500 hover:text-primary hover:bg-slate-50"
    )}
  >
    <div className={cn("shrink-0", active ? "text-primary font-bold" : "text-slate-400 group-hover:text-primary")}>
      {icon}
    </div>
    {!collapsed && <span className="text-sm tracking-tight">{label}</span>}
    {collapsed && active && (
      <div className="absolute right-0 h-full w-1.5 bg-primary" />
    )}
  </div>
);

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

export const Layout = ({ children, activePage, setActivePage }: LayoutProps) => {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <nav className={cn(
        "bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-50",
        collapsed ? "w-20" : "w-60"
      )}>
        <div className="h-16 flex items-center px-4 border-b border-slate-100 shrink-0 overflow-hidden">
          <div className="flex items-center gap-2 w-full justify-start pl-1">
            <img 
              src="/src/assets/images/gem_logo_1779673817252.png" 
              alt="GEM Logo" 
              referrerPolicy="no-referrer"
              className={cn("h-7 object-contain bg-white rounded transition-all", collapsed ? "w-10 mx-auto" : "w-auto max-w-[120px]")}
            />
            {!collapsed && (
              <div className="border-l border-slate-200 pl-2.5">
                <span className="text-slate-800 font-extrabold uppercase text-xs tracking-wider block leading-none">样品管理系统</span>
                <span className="text-[9px] text-slate-400 font-medium">GEM v2.4.1</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 py-4 overflow-y-auto space-y-1">
          <NavItem 
            icon={<LayoutDashboard className="h-5 w-5" />} 
            label="统计报表" 
            active={activePage === 'dashboard'} 
            onClick={() => setActivePage('dashboard')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<Beaker className="h-5 w-5" />} 
            label="制样管理" 
            active={activePage === 'sample-entry'} 
            onClick={() => setActivePage('sample-entry')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<Barcode className="h-5 w-5" />} 
            label="收样管理" 
            active={activePage === 'receipt'} 
            onClick={() => setActivePage('receipt')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<ClipboardList className="h-5 w-5" />} 
            label="分析任务" 
            active={activePage === 'analysis-tasks'} 
            onClick={() => setActivePage('analysis-tasks')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<ShieldCheck className="h-5 w-5" />} 
            label="结果审核" 
            active={activePage === 'analysis-audit'} 
            onClick={() => setActivePage('analysis-audit')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<LineChart className="h-5 w-5" />} 
            label="检测结果分析" 
            active={activePage === 'sample-analysis'} 
            onClick={() => setActivePage('sample-analysis')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<Network className="h-5 w-5" />} 
            label="样品模板管理" 
            active={activePage === 'templates'} 
            onClick={() => setActivePage('templates')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<FlaskConical className="h-5 w-5" />} 
            label="检测项目管理" 
            active={activePage === 'detection-items'} 
            onClick={() => setActivePage('detection-items')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<Users className="h-5 w-5" />} 
            label="送样人管理" 
            active={activePage === 'senders'} 
            onClick={() => setActivePage('senders')}
            collapsed={collapsed}
          />
          <NavItem 
            icon={<Settings className="h-5 w-5" />} 
            label="系统管理" 
            active={activePage === 'settings'} 
            onClick={() => setActivePage('settings')}
            collapsed={collapsed}
          />
        </div>

        <div className="px-2 pb-6 border-t border-slate-100 pt-4">
           <NavItem 
            icon={<LogOut className="h-5 w-5" />} 
            label="退出登录" 
            onClick={() => setActivePage('login')}
            collapsed={collapsed}
          />
        </div>
      </nav>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-40 shrink-0">
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-3">
                <img 
                  src="/src/assets/images/gem_logo_1779673817252.png" 
                  alt="GEM Logo" 
                  referrerPolicy="no-referrer"
                  className="h-8 object-contain"
                />
                <h2 className="text-base font-black text-slate-800 tracking-tight border-l border-slate-200 pl-3">样品管理系统</h2>
             </div>
             
             <div className="relative hidden md:block group">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary" />
               <input 
                 type="text" 
                 placeholder="快速查询样品批次..." 
                 className="pl-10 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all text-slate-700"
               />
             </div>
          </div>

          <div className="flex items-center gap-5">
            <button 
              onClick={() => setActivePage('mobile-terminal')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest transition-all"
            >
              <Smartphone className="h-3 w-3" />
              <span>切换至移动终端</span>
            </button>
            <div className="flex items-center gap-3">
              <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-full transition-all relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white shadow-sm" />
              </button>
              <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-full transition-all">
                <Settings className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800 leading-none mb-1">操作员-0924</p>
                <p className="text-[10px] text-slate-400 font-bold tracking-tight">A区实验室 | 审核人员（分析中心）</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-slate-100 overflow-hidden border border-slate-200 shadow-sm cursor-pointer hover:opacity-80 transition-opacity ring-2 ring-transparent hover:ring-primary/20">
                <img 
                  src="https://lh3.googleusercontent.com/a/ACg8ocIS0GZ5a6f2R0C2s9-gP6P0f9Yf4=s96-c" 
                  alt="Avatar" 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50 relative flex flex-col">
          <div className="max-w-[1600px] w-full mx-auto p-8 flex-1">
            {children}
          </div>

        </main>
      </div>
    </div>
  );
};
