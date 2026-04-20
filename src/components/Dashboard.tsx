import { motion } from 'motion/react';
import { 
  IndianRupee, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  Plus,
  ArrowUpRight,
  Sparkles,
  ClipboardList,
  Users
} from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';

export function Dashboard() {
  const stats = [
    { label: 'Today\'s Revenue', value: 12450, change: '+12%', icon: IndianRupee },
    { label: 'Total Orders', value: 48, change: '+5%', icon: TrendingUp },
    { label: 'Avg Ticket Size', value: 259, change: '+2%', icon: Clock },
    { label: 'Inventory Alerts', value: 3, change: 'Critical', icon: AlertCircle, variant: 'danger' },
  ];

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-[1.1] font-[800] text-zinc-100">Welcome back, Rahul</h1>
          <p className="text-[16px] text-zinc-400 mt-2">Here's what's happening at your cafe today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary flex items-center gap-2">
            View Reports
          </button>
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Quick Order
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card group hover:border-amber-500/30 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-zinc-800 rounded-lg group-hover:bg-amber-500/10 transition-colors">
                <stat.icon className="w-5 h-5 text-zinc-400 group-hover:text-amber-500" />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-[11px] font-[700] px-2 py-1 rounded-full border",
                stat.variant === 'danger' ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              )}>
                {stat.change}
                {stat.variant !== 'danger' && <ArrowUpRight className="w-3 h-3" />}
              </div>
            </div>
            <p className="card-label">{stat.label}</p>
            <h3 className="card-value text-[24px]">
              {typeof stat.value === 'number' && stat.label.includes('Revenue') ? formatCurrency(stat.value) : stat.value}
            </h3>
          </motion.div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[18px] font-[700] text-zinc-100">Live Orders</h3>
            <button className="text-amber-500 text-[13px] font-[600] hover:underline">View All</button>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-4 flex items-center justify-between hover:border-amber-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center font-[700] text-zinc-300">
                    #{1024 + i}
                  </div>
                  <div>
                    <h4 className="font-[600] text-zinc-100 text-[15px]">Table {i + 2}</h4>
                    <p className="text-[12px] text-zinc-500 mt-0.5">2 Items · {i * 5}m ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="text-right">
                    <p className="font-[600] text-zinc-100 text-[15px]">{formatCurrency(450)}</p>
                    <p className="text-[10px] text-emerald-400 font-[700] uppercase tracking-widest mt-0.5">Paid</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 cursor-pointer hover:bg-amber-500 hover:text-zinc-950 transition-colors border border-white/5 hover:border-amber-500">
                    <Plus className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[18px] font-[700] text-zinc-100">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Menu OCR', icon: Sparkles },
              { label: 'Print QRs', icon: ClipboardList },
              { label: 'Staff Log', icon: Users },
              { label: 'Store Closed', icon: Clock },
            ].map((action, i) => (
              <button 
                key={i}
                className="flex flex-col items-center justify-center gap-3 p-6 card hover:border-amber-500/50 hover:bg-amber-500/5 transition-all group"
              >
                <action.icon className="w-6 h-6 text-zinc-500 group-hover:text-amber-500 transition-colors" />
                <span className="text-[11px] font-[700] text-zinc-400 group-hover:text-amber-500 uppercase tracking-widest">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
