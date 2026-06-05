import { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  Beaker, 
  CheckCircle2, 
  Clock, 
  History, 
  PieChart as PieChartIcon, 
  PlusCircle, 
  QrCode, 
  TableProperties, 
  TrendingUp, 
  AlertCircle,
  FlaskConical,
  Calendar
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { MOCK_SAMPLES, TREND_DATA, WORKSHOP_STATS } from '../constants';
import { db_getSamples } from '../lib/db';
import { SampleRecord } from '../types';

interface RollingTaskEvent {
  id: string;
  taskNo: string;
  name: string;
  operator: string;
  timeLabel: string;
  action: string;
  status: 'analyzing' | 'completed' | 'pending';
}

const INITIAL_ROLLING_EVENTS: RollingTaskEvent[] = [
  {
    id: 'evt-1',
    taskNo: 'SMP-2405-008',
    name: 'Co3O4 结晶母液分析模板',
    operator: '张工',
    timeLabel: '刚刚',
    action: '正在卡尔费休水分滴定...',
    status: 'analyzing'
  },
  {
    id: 'evt-2',
    taskNo: 'SMP-2405-007',
    name: 'Co3O4 结晶母液分析模板',
    operator: '李工',
    timeLabel: '1分钟前',
    action: '分析数据上传成功，水分 0.041%',
    status: 'completed'
  },
  {
    id: 'evt-3',
    taskNo: 'SMP-2405-001',
    name: 'NCM811 前驱体',
    operator: '陈工',
    timeLabel: '3分钟前',
    action: '正在利用 ICP-OES 激发测定...',
    status: 'analyzing'
  },
  {
    id: 'evt-4',
    taskNo: 'SMP-2405-004',
    name: '高纯硫酸镍液体',
    operator: '温化验员',
    timeLabel: '5分钟前',
    action: '样本已成功收样，等待分配仪器',
    status: 'pending'
  },
  {
    id: 'evt-5',
    taskNo: 'SMP-2404-099',
    name: '废水氨氮样本',
    operator: '王检测员',
    timeLabel: '12分钟前',
    action: '正在重新校准分光光度计',
    status: 'analyzing'
  },
];

const COLORS_GREEN = ['#006b35', '#008f47', '#00b359', '#33ce8b', '#70e5b1'];
const COLORS_BLUE = ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

const DonutChartWithStats = ({ data, colors, centerLabel }: any) => {
  const sortedData = [...data].sort((a, b) => b.value - a.value);
  const total = data.reduce((acc: number, curr: any) => acc + curr.value, 0);
  const mainItem = sortedData[0];

  return (
    <div className="flex flex-col h-full">
      <div className="h-[180px] relative shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
              animationDuration={1000}
              stroke="none"
            >
              {data.map((_: any, index: number) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} className="outline-none" />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold' }}
              itemStyle={{ color: '#1e293b' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-xl font-black text-slate-800 leading-none">{mainItem.value}%</p>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mt-1">{centerLabel}</p>
        </div>
      </div>
      
      <div className="mt-6 space-y-2 flex-1 overflow-y-auto no-scrollbar pr-1">
        {sortedData.map((item, idx) => {
          const colorIdx = data.findIndex((d: any) => d.name === item.name);
          return (
            <div key={idx} className="flex justify-between items-center group">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: colors[colorIdx % colors.length] }} />
                <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${(item.value / total) * 100}%`, backgroundColor: colors[colorIdx % colors.length] }} 
                  />
                </div>
                <span className="text-[10px] font-black text-slate-400 w-8 text-right font-mono">{item.value}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MetricCard = ({ 
  label, 
  value, 
  unit, 
  trend, 
  icon: Icon, 
  highlight = false,
  cumulativeValue,
  cumulativeUnit
}: any) => (
  <div className={cn(
    "bg-white border rounded-xl p-6 transition-all hover:shadow-md h-full flex flex-col justify-between group overflow-hidden relative",
    highlight ? "border-primary/20 ring-1 ring-primary/5" : "border-slate-200"
  )}>
    <div className="relative z-10 w-full">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2 rounded-lg transition-colors", highlight ? "bg-primary text-white" : "bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary")}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            <TrendingUp className="h-3 w-3" />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black text-slate-800 tracking-tighter">{value}</span>
          {unit && <span className="text-xs font-bold text-slate-400">{unit}</span>}
        </div>
        {cumulativeValue !== undefined && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold w-full">
            <span className="text-slate-400">累计总量:</span>
            <span className="text-slate-700 font-extrabold flex items-baseline gap-0.5">
              <span className="font-mono text-sm text-primary">{cumulativeValue}</span>
              <span className="text-[10px] text-slate-400 font-medium ml-0.5">{cumulativeUnit || unit}</span>
            </span>
          </div>
        )}
      </div>
    </div>
    <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
      <Icon className="h-32 w-32 rotate-12" />
    </div>
  </div>
);

const SAMPLE_WORKSHOP_DATA = [
  { name: '一车间', value: 35 },
  { name: '二车间', value: 25 },
  { name: '三车间', value: 20 },
  { name: '四车间', value: 12 },
  { name: '其他', value: 8 },
];

const SAMPLE_TYPE_DATA = [
  { name: 'NCM前驱体', value: 45 },
  { name: '镍钴锰盐', value: 25 },
  { name: '废旧电池', value: 15 },
  { name: '中间品', value: 10 },
  { name: '其他', value: 5 },
];

const PREP_TREND_DATA = [
  { name: '04-26', value: 32 },
  { name: '04-27', value: 38 },
  { name: '04-28', value: 35 },
  { name: '04-29', value: 45 },
  { name: '04-30', value: 40 },
  { name: '05-01', value: 48 },
  { name: '今日', value: 42 },
];

const CENTER_DIST_DATA = [
  { name: '无机分析', value: 40 },
  { name: '化学滴定', value: 30 },
  { name: '物性检测', value: 15 },
  { name: '环境检测', value: 10 },
  { name: '其他', value: 5 },
];

const PRODUCT_TYPE_DATA = [
  { name: '锂电材料', value: 50 },
  { name: '循环利用', value: 30 },
  { name: '环保样', value: 10 },
  { name: '辅材', value: 10 },
];

const TASK_TREND_DATA = [
  { name: '04-26', value: 20 },
  { name: '04-27', value: 25 },
  { name: '04-28', value: 22 },
  { name: '04-29', value: 30 },
  { name: '04-30', value: 28 },
  { name: '05-01', value: 35 },
  { name: '今日', value: 28 },
];

const ChartCard = ({ title, subtitle, children, className }: any) => (
  <div className={cn("bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col", className)}>
    <div className="mb-6">
      <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase mb-0.5">{title}</h3>
      <p className="text-[10px] font-bold text-slate-400">{subtitle}</p>
    </div>
    <div className="flex-1 min-h-[200px]">
      {children}
    </div>
  </div>
);

export const Dashboard = () => {
  const [samples, setSamples] = useState<SampleRecord[]>([]);
  const [startDate, setStartDate] = useState('2026-05-27');
  const [endDate, setEndDate] = useState('2026-05-27');
  const [events, setEvents] = useState<RollingTaskEvent[]>(INITIAL_ROLLING_EVENTS);

  useEffect(() => {
    setSamples(db_getSamples());
  }, []);

  // Set up live rolling task feed timer
  useEffect(() => {
    const operators = ["张工", "李工", "陈工", "温化验员", "王检测员", "刘化验员", "赵主检"];
    const names = ["NCM811 前驱体", "Co3O4 结晶母液", "三元前驱体", "高纯硫酸镍液体", "废水氨氮样本", "镍钴锰盐滤液", "废旧电池酸浸液"];
    const actionsAnalyzing = [
      "正在进行ICP-OES重金属元素测定",
      "正在进行高精度电位滴定",
      "样品正在烘箱干燥中",
      "正在对物理指标比表面积(BET)进行脱气测定",
      "正在利用激光粒度仪测定 D50 粒径",
      "正在进行振实密度仪震荡压实"
    ];
    const actionsCompleted = [
      "微量水分检测完成，结果 450ppm",
      "金属主成分Ni/Co/Mn配比核对无误",
      "酸碱滴定完成，结果已录入",
      "COD指标测定完毕，符合排放标准"
    ];
    const actionsPending = [
      "送样车间通过系统提交了新制样单",
      "样品条码标签打印完成",
      "收样中心正在进行实物数量核实"
    ];

    const generateNewEvent = () => {
      const statuses: Array<'analyzing' | 'completed' | 'pending'> = ['analyzing', 'completed', 'pending'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      let action = '';
      if (status === 'analyzing') {
        action = actionsAnalyzing[Math.floor(Math.random() * actionsAnalyzing.length)];
      } else if (status === 'completed') {
        action = actionsCompleted[Math.floor(Math.random() * actionsCompleted.length)];
      } else {
        action = actionsPending[Math.floor(Math.random() * actionsPending.length)];
      }

      const operator = operators[Math.floor(Math.random() * operators.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const randNum = Math.floor(Math.random() * 20) + 10;
      const taskNo = `SMP-2605-0${randNum}`;

      return {
        id: `evt-${Date.now()}`,
        taskNo,
        name,
        operator,
        timeLabel: '刚刚',
        action,
        status
      };
    };

    const interval = setInterval(() => {
      setEvents(prev => {
        const updatedPrev = prev.map(evt => {
          if (evt.timeLabel === '刚刚') {
            return { ...evt, timeLabel: '1分钟前' };
          }
          if (evt.timeLabel === '1分钟前') {
            return { ...evt, timeLabel: '2分钟前' };
          }
          if (evt.timeLabel.includes('分钟前')) {
            const mins = parseInt(evt.timeLabel);
            return { ...evt, timeLabel: `${mins + 1}分钟前` };
          }
          return evt;
        });

        const newEvt = generateNewEvent();
        return [newEvt, ...updatedPrev].slice(0, 5); // Keep newest 5 items
      });
    }, 3800);

    return () => clearInterval(interval);
  }, []);

  // Cumulative sums overall (all time)
  const totalPrepared = 2477 + samples.length;
  const totalReceived = 1820 + samples.filter(s => s.status !== 'pending').length;
  const totalAnalyzed = 1248 + samples.filter(s => s.status === 'completed').length;

  // Generate daily tracking data between [startDate, endDate]
  const getDynamicTrendData = () => {
    let sDate = new Date(startDate);
    let eDate = new Date(endDate);
    
    // If user selected a single day, let's show the past 7 days to make the charts beautiful!
    if (startDate === endDate) {
      sDate = new Date(sDate);
      sDate.setDate(sDate.getDate() - 6);
    }

    const days: string[] = [];
    let current = new Date(sDate);
    while (current <= eDate) {
      const yr = current.getFullYear();
      const mo = String(current.getMonth() + 1).padStart(2, '0');
      const dy = String(current.getDate()).padStart(2, '0');
      days.push(`${yr}-${mo}-${dy}`);
      current.setDate(current.getDate() + 1);
      if (days.length > 31) break; // safety guard
    }

    return days.map(dStr => {
      const daySamples = samples.filter(s => s.time.slice(0, 10) === dStr);
      
      const dateSum = dStr.split('-').reduce((acc, char) => acc + (parseInt(char) || 0), 0);
      const basePrep = 25 + (dateSum % 20); // range 25 to 44
      const baseComp = 18 + (dateSum % 15); // range 18 to 32

      const actualPrepCount = daySamples.length;
      const actualCompCount = daySamples.filter(s => s.status === 'completed').length;

      const label = dStr.slice(5); // e.g. "05-27"

      return {
        name: label,
        fullDate: dStr,
        prepValue: basePrep + actualPrepCount,
        compValue: baseComp + actualCompCount,
      };
    });
  };

  const dynamicTrend = getDynamicTrendData();

  // Range stats calculator
  const getStatsForRange = () => {
    if (startDate === endDate) {
      // Return single day statistics
      const daySamples = samples.filter(s => s.time.slice(0, 10) === startDate);
      const dateSum = startDate.split('-').reduce((acc, char) => acc + (parseInt(char) || 0), 0);
      const basePrep = 25 + (dateSum % 20);
      const baseComp = 18 + (dateSum % 15);
      const prepared = basePrep + daySamples.length;
      const completed = baseComp + daySamples.filter(s => s.status === 'completed').length;
      const received = Math.round(prepared * 0.85);
      return { prepared, received, completed };
    }
    
    // Sum from dynamic trend data for range
    const trend = getDynamicTrendData();
    const prepared = trend.reduce((sum, item) => sum + item.prepValue, 0);
    const completed = trend.reduce((sum, item) => sum + item.compValue, 0);
    const received = Math.round(prepared * 0.85);
    
    return { prepared, received, completed };
  };

  const rangeStats = getStatsForRange();

  // Conditional Card Title helper
  const getPeriodLabel = (baseLabel: string) => {
    if (startDate === endDate) {
      if (startDate === '2026-05-27') {
        return `今日${baseLabel}`;
      }
      return `${startDate.slice(5).replace('-', '月')}${baseLabel}`;
    }
    return `区间${baseLabel}`;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-3">统计报表</h1>
          <p className="text-sm font-medium text-slate-400">汇聚多维度生产与实验室数据，实时分析制样效力与检测达成度。欢迎回来，管理员。</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">SYSTEM TIME (UTC+8)</p>
          <div className="text-lg font-bold text-slate-700 font-mono tracking-tight">2026-05-27 星期三</div>
        </div>
      </div>

      {/* Date Range Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="text-xs font-black text-slate-700 uppercase tracking-widest">统计时间区间选择</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Pill Controls */}
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {[
              { label: '今日', start: '2026-05-27', end: '2026-05-27' },
              { label: '昨日', start: '2026-05-26', end: '2026-05-26' },
              { label: '最近7天', start: '2026-05-21', end: '2026-05-27' },
              { label: '最近30天', start: '2026-04-28', end: '2026-05-27' },
            ].map((r) => (
              <button
                key={r.label}
                onClick={() => {
                  setStartDate(r.start);
                  setEndDate(r.end);
                }}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-bold transition-all",
                  startDate === r.start && endDate === r.end
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Explicit Custom Selectors */}
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/10 text-slate-700 cursor-pointer font-semibold font-mono"
            />
            <span>至</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/10 text-slate-700 cursor-pointer font-semibold font-mono"
            />
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          icon={Beaker} 
          label={getPeriodLabel("制样数量")} 
          value={rangeStats.prepared} 
          unit="批次" 
          trend="+8%" 
          highlight 
          cumulativeValue={totalPrepared}
          cumulativeUnit="批次"
        />
        <MetricCard 
          icon={QrCode} 
          label={getPeriodLabel("收样数量")} 
          value={rangeStats.received} 
          unit="批次" 
          trend="+15%"
          highlight 
          cumulativeValue={totalReceived}
          cumulativeUnit="批次"
        />
        <MetricCard 
          icon={FlaskConical} 
          label={getPeriodLabel("检测完成数量")} 
          value={rangeStats.completed} 
          unit="项" 
          trend="+10%"
          highlight
          cumulativeValue={totalAnalyzed}
          cumulativeUnit="项"
        />
      </div>

      {/* Section 1: Sample Preparation Analysis */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-4 w-1.5 bg-primary rounded-full" />
          <h2 className="text-xl font-black text-slate-800 tracking-tight">制样管理分析</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ChartCard title="送样车间占比" subtitle="不同车间提报制样申请的份额" className="lg:col-span-3">
            <DonutChartWithStats data={SAMPLE_WORKSHOP_DATA} colors={COLORS_GREEN} centerLabel="最高占比" />
          </ChartCard>

          <ChartCard title="样品类型占比" subtitle="主要送检样品类型的分布情况" className="lg:col-span-3">
            <DonutChartWithStats data={SAMPLE_TYPE_DATA} colors={COLORS_GREEN} centerLabel="主要类型" />
          </ChartCard>

          <ChartCard title="每日累计制样趋势" subtitle="所选周期内每日完成的制样批次历史走势" className="lg:col-span-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicTrend}>
                <defs>
                  <linearGradient id="prepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#006b35" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#006b35" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="prepValue" stroke="#006b35" strokeWidth={3} fill="url(#prepGrad)" name="制样批次" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* Section 2: Detection Task Analysis & Live Monitor */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center gap-3">
          <div className="h-4 w-1.5 bg-blue-600 rounded-full" />
          <h2 className="text-xl font-black text-slate-800 tracking-tight">检测任务分析与实时动态</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ChartCard title="每日检测完成趋势" subtitle="所选周期内化验室每日完成录入或审核的检测数走势" className="lg:col-span-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicTrend}>
                <defs>
                  <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 700}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="compValue" stroke="#2563eb" strokeWidth={3} fill="url(#taskGrad)" name="完成检测 (项)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Laboratory Live Target Rolling Feed Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col lg:col-span-4 h-full min-h-[300px]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase mb-0.5">检测任务实时动态</h3>
                <p className="text-[10px] font-bold text-slate-400">正在化验、待接收及最新完成的任务流</p>
              </div>
              <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 text-rose-500 font-extrabold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full select-none shrink-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
                <span>LIVE</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-hidden relative">
              <div className="space-y-2.5 h-[340px] overflow-y-auto pr-1 select-none no-scrollbar">
                <AnimatePresence initial={false}>
                  {events.map((evt) => (
                    <motion.div
                      key={evt.id}
                      initial={{ opacity: 0, y: -20, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start gap-3 relative overflow-hidden"
                    >
                      <div className="mt-0.5 shrink-0">
                        {evt.status === 'analyzing' ? (
                          <div className="p-1.5 bg-amber-50 text-amber-500 rounded-lg">
                            <Clock className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                          </div>
                        ) : evt.status === 'completed' ? (
                          <div className="p-1.5 bg-emerald-50 text-emerald-500 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="p-1.5 bg-blue-50 text-blue-500 rounded-lg">
                            <Beaker className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-black text-slate-400 font-mono tracking-wider">{evt.taskNo}</span>
                          <span className="text-[9px] font-extrabold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md leading-none font-mono">{evt.timeLabel}</span>
                        </div>
                        <h4 className="text-[11px] font-extrabold text-slate-800 truncate mb-0.5">{evt.name}</h4>
                        <p className="text-[10px] font-bold text-slate-500 leading-normal truncate">{evt.action}</p>
                        <div className="flex items-center justify-between text-[9px] font-extrabold text-slate-400 mt-2 pt-1 border-t border-slate-100/50">
                          <span>化验员: {evt.operator}</span>
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider",
                            evt.status === 'analyzing' ? "bg-amber-100 text-amber-700" :
                            evt.status === 'completed' ? "bg-emerald-100 text-emerald-700" :
                            "bg-blue-100 text-blue-700"
                          )}>
                            {evt.status === 'analyzing' ? "分析中" :
                             evt.status === 'completed' ? "已完成" :
                             "待收样"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

