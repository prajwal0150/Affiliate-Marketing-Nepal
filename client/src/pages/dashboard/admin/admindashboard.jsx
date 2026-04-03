import React, { useState, useEffect } from "react";
import api from "../../../config/axios_config";
import { 
  Users, 
  DollarSign, 
  TrendingUp,
  BarChart3,
  CheckCircle2,
  Settings,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import LoadingScreen from "../../../components/LoadingScreen";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      const res = await api.get("/api/auth/admin/dashboard/stats");
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error("Admin stats fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const maxRevenue = stats?.revenueHistory?.length
    ? Math.max(...stats.revenueHistory.map((h) => Number(h.revenue) || 0), 1)
    : 1;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in px-4 md:px-0 pb-12">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-primary" />
              Platform Intelligence
            </h1>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Comprehensive overview of subscription revenue and affiliate growth.
          </p>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Affiliates Card */}
        <div className="bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center border border-blue-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Active Affiliates</p>
              <h3 className="text-2xl font-black text-secondary dark:text-white">
                {stats?.totalAffiliates?.toLocaleString() || 0}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 w-fit px-3 py-1 rounded-full border border-emerald-500/20">
            <TrendingUp className="w-3 h-3" />
            +8% Scale Pulse
          </div>
        </div>

        {/* Subscription Revenue Card */}
        <div className="bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Subscription Revenue</p>
              <h3 className="text-2xl font-black text-secondary dark:text-white">
                Rs. {stats?.totalSubscriptionRevenue?.toLocaleString() || 0}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 w-fit px-3 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3" />
            Verified Transactions
          </div>
        </div>

        {/* Total Users Card */}
        <div className="bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-purple-500/10 text-purple-500 rounded-xl flex items-center justify-center border border-purple-500/20">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Network Users</p>
              <h3 className="text-2xl font-black text-secondary dark:text-white">
                {stats?.totalUsers?.toLocaleString() || 0}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-primary bg-primary/10 w-fit px-3 py-1 rounded-full border border-primary/20">
             Operational Status: Active
          </div>
        </div>
      </div>

      {/* Revenue Graph Section */}
      <div className="bg-white dark:bg-card-dark p-8 rounded-3xl border border-slate-100 dark:border-border-dark shadow-sm">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h3 className="text-sm font-black text-secondary dark:text-white uppercase tracking-wider">Revenue Growth Trajectory</h3>
            <p className="text-[10px] text-muted font-bold tracking-[0.2em] uppercase opacity-60">Monthly Subscription Yield Analysis</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
        </div>

        {stats?.revenueHistory?.length > 0 ? (
          <div className="relative h-80 w-full group/graph">
            {/* SVG Line Graph */}
            <svg 
              className="w-full h-full overflow-visible" 
              viewBox="0 0 1000 300" 
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>

              {/* Grid Lines (Horizontal) */}
              {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
                <line 
                  key={i}
                  x1="0" y1={300 - (p * 300)} 
                  x2="1000" y2={300 - (p * 300)} 
                  stroke="currentColor" 
                  strokeOpacity="0.05" 
                  strokeWidth="1"
                />
              ))}

              {/* Area Under Line */}
              <path
                d={`
                  M 0 300
                  ${stats.revenueHistory.map((h, i) => {
                    const x = (i / Math.max(stats.revenueHistory.length - 1, 1)) * 1000;
                    const y = 300 - ((Number(h.revenue) / maxRevenue) * 260 + 20);
                    return `L ${x} ${y}`;
                  }).join(' ')}
                  L 1000 300 Z
                `}
                fill="url(#areaGradient)"
                className="animate-in fade-in duration-1000"
              />

              {/* The Line */}
              <path
                d={`
                  M 0 ${300 - ((Number(stats.revenueHistory[0].revenue) / maxRevenue) * 260 + 20)}
                  ${stats.revenueHistory.map((h, i) => {
                    const x = (i / Math.max(stats.revenueHistory.length - 1, 1)) * 1000;
                    const y = 300 - ((Number(h.revenue) / maxRevenue) * 260 + 20);
                    return `L ${x} ${y}`;
                  }).join(' ')}
                `}
                fill="none"
                stroke="url(#lineGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="drop-shadow-[0_4px_8px_rgba(var(--primary-rgb),0.3)] animate-in slide-in-from-left-4 duration-700"
              />

              {/* Interactive Points */}
              {stats.revenueHistory.map((h, i) => {
                const x = (i / Math.max(stats.revenueHistory.length - 1, 1)) * 1000;
                const y = 300 - ((Number(h.revenue) / maxRevenue) * 260 + 20);
                return (
                  <g key={i} className="group/point cursor-pointer">
                    <circle 
                      cx={x} cy={y} r="12" 
                      fill="transparent" 
                    />
                    <circle 
                      cx={x} cy={y} r="5" 
                      className="fill-white dark:fill-gray-900 stroke-primary stroke-[3px] transition-all duration-300 group-hover/point:r-7 group-hover/point:stroke-[4px]" 
                    />
                  </g>
                );
              })}
            </svg>

            {/* Labels Overlay */}
            <div className="absolute inset-0 flex justify-between pointer-events-none pr-2">
              {stats.revenueHistory.map((h, i) => (
                <div key={i} className="flex flex-col items-center justify-end h-full">
                   <div className="absolute top-0 transform -translate-y-8 bg-secondary text-white text-[9px] font-black px-3 py-1.5 rounded-lg opacity-0 group-hover/graph:opacity-100 transition-opacity whitespace-nowrap hidden md:block" style={{ left: `${(i / Math.max(stats.revenueHistory.length - 1, 1)) * 100}%`, transform: `translateX(-50%) translateY(-10px)` }}>
                      Rs. {Number(h.revenue).toLocaleString()}
                   </div>
                   <p className="translate-y-10 text-[9px] font-black text-muted uppercase tracking-tighter">
                    {h.month}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center opacity-30">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
               <DollarSign className="w-8 h-8" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Data stream currently empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
