import React from 'react';
import { 
  Factory, 
  ArrowRight, 
  Lock, 
  BadgeCheck, 
  EyeOff, 
  ChevronRight,
  ShieldCheck,
  Building2,
  Users
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export const Login = ({ onLogin }: { onLogin: () => void }) => {
  return (
    <div className="h-screen w-full flex items-stretch overflow-hidden font-sans">
      {/* Left: Decorative Area */}
      <div className="hidden lg:flex relative w-1/2 bg-slate-900 border-r border-slate-800 flex-col justify-between p-12 overflow-hidden">
        {/* Background Visuals */}
        <div className="absolute inset-0 z-0 opacity-40">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-slate-900 mix-blend-multiply" />
           <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAp0A6iZfeNRZYEXqPmz6io9OhI_ikLmEPvLacZFv5eVYBPqvmlWxzGkW-tTJloeveQgvGyOhs8W8fAp6j0YUOJo8LedaLBdQx0Wj61_HeJK85XTommikQPYxLlv08dU2VSe4qq9dmDZYqH5KhmnfR8VW_YbLd8acl6HovsTLJDtd33JNq1HaslPkb5eCBg53jMYrqReMen2tKwkxl7gAc4fI6mgwW9yiNPaQTj78BjA8qiMzow4TfH_k9RIynDDMFl4hW5QN2M14OZ" 
            alt="Factory" 
            className="h-full w-full object-cover grayscale"
           />
        </div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative z-10 flex items-center gap-3.5"
        >
          <div className="bg-white p-1 rounded-xl shadow-xl border border-slate-100 flex items-center justify-center">
             <img 
               src="/src/assets/images/gem_logo_1779673817252.png" 
               alt="GEM Logo" 
               referrerPolicy="no-referrer"
               className="h-9 object-contain"
             />
          </div>
          <div className="border-l border-white/20 pl-3">
            <span className="text-white font-black uppercase text-base tracking-[0.2em] block leading-none">样品管理系统</span>
            <span className="text-[10px] text-slate-300/80 font-bold tracking-widest mt-1 block">GEM LAB SYSTEM</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative z-10 max-w-lg"
        >
          <div className="h-1 w-12 bg-primary mb-8" />
          <h2 className="text-5xl font-black text-white tracking-tighter leading-none mb-6">高效样品管理平台</h2>
          <p className="text-lg font-medium text-slate-400 group">
             连接生产与分析，实现全链路数据追踪与闭环管理，护航绿色工厂标准化运作。
          </p>
          
          <div className="mt-12 flex items-center gap-8 text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">
             <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>数据完整性</span>
             </div>
             <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>全量可追溯</span>
             </div>
             <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>实时预警</span>
             </div>
          </div>
        </motion.div>
        
        {/* Animated grid lines */}
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Right: Login Form Area */}
      <div className="flex-1 bg-white flex flex-col justify-center px-8 md:px-24 xl:px-32 relative">
        <div className="max-w-md w-full mx-auto space-y-12">
          {/* Form Header */}
          <div className="space-y-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="lg:hidden h-12 w-12 bg-primary rounded-xl flex items-center justify-center text-white mb-8"
            >
              <Factory className="h-6 w-6" />
            </motion.div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">欢迎登录</h1>
            <p className="text-sm font-medium text-slate-400">请输入您的认证信息以访问样品管理系统。</p>
          </div>

          <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
            {/* Inputs */}
            <div className="space-y-5">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">员工账号 / 工号</label>
                  <div className="relative group">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                    <input 
                      type="text" 
                      placeholder="输入您的工号 (例如: GEM-0924)" 
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-primary focus:bg-white transition-all text-slate-800 placeholder:text-slate-300"
                    />
                  </div>
               </div>

               <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">登录密码</label>
                    <a href="#" className="text-[10px] font-black text-slate-300 uppercase hover:text-primary">忘记密码?</a>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-primary focus:bg-white transition-all text-slate-800 placeholder:text-slate-300"
                    />
                    <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                      <EyeOff className="h-5 w-5" />
                    </button>
                  </div>
               </div>
            </div>

            {/* Login Button */}
            <button 
              type="submit"
              className="w-full py-4 bg-primary text-white rounded-xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-emerald-800 transition-all shadow-xl shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98]"
            >
              <span>登录系统</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>


        </div>
      </div>
    </div>
  );
};
