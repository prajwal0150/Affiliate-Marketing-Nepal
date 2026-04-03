import React, { useState, useEffect } from "react";
import api from "../../../config/axios_config";
import {
  TrendingUp,
  MousePointer2,
  ShoppingBag,
  DollarSign,
  ArrowUpRight,
  Package,
  BarChart3,
  Link2,
} from "lucide-react";
import LoadingScreen from "../../../components/LoadingScreen";

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/api/auth/affiliate/analytics");
        if (res.data.success) setData(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <LoadingScreen />;

  const maxRevenue = data?.revenue_history?.length
    ? Math.max(...data.revenue_history.map((h) => Number(h.revenue) || 0), 1)
    : 1;

  const statCards = [
    {
      label: "Total Orders",
      value: data?.stats?.total_orders ?? 0,
      icon: <ShoppingBag className="w-6 h-6" />,
      color: "bg-purple-500",
      glow: "shadow-purple-500/20",
    },
    {
      label: "Total Revenue",
      value: `NPR ${Number(data?.stats?.total_revenue || 0).toLocaleString()}`,
      icon: <DollarSign className="w-6 h-6" />,
      color: "bg-emerald-500",
      glow: "shadow-emerald-500/20",
    },
    {
      label: "Total Clicks",
      value: Number(data?.stats?.total_clicks || 0).toLocaleString(),
      icon: <MousePointer2 className="w-6 h-6" />,
      color: "bg-blue-500",
      glow: "shadow-blue-500/20",
    },
    {
      label: "Affiliate Links",
      value: Number(data?.stats?.total_affiliate_links || 0).toLocaleString(),
      icon: <Link2 className="w-6 h-6" />,
      color: "bg-indigo-500",
      glow: "shadow-indigo-500/20",
    },
    {
      label: "Conversion Rate",
      value:
        data?.stats?.total_clicks > 0
          ? `${((data.stats.total_orders / data.stats.total_clicks) * 100).toFixed(1)}%`
          : "0%",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "bg-orange-500",
      glow: "shadow-orange-500/20",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in px-4 md:px-0 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-primary" />
              Performance Analytics
            </h1>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Your affiliate empire's full performance breakdown.
          </p>
        </div>
      </div>

      {/* Stat Cards - Normalized to Dashboard style */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-100 dark:border-border-dark shadow-sm"
          >
            <div
              className={`w-10 h-10 ${card.color} text-white rounded-lg flex items-center justify-center mb-4`}
            >
              {React.cloneElement(card.icon, { className: "w-5 h-5" })}
            </div>
            <p className="text-[10px] font-bold text-muted capitalize tracking-[0.1em] mb-1">
              {card.label}
            </p>
            <p className="text-xl font-bold text-secondary dark:text-white font-display">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart - Redesigned as a Premium Line Graph */}
        <div className="lg:col-span-2 bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
                <BarChart3 className="w-5 h-5 transition-transform group-hover:scale-110" />
              </div>
              <div>
                <h3 className="text-sm font-black text-secondary dark:text-white uppercase tracking-wider">
                  Revenue Trajectory
                </h3>
                <p className="text-[10px] text-muted font-bold tracking-widest opacity-60 uppercase">
                   Dynamic Monthly Growth Pulse
                </p>
              </div>
            </div>
            {data?.revenue_history?.length > 0 && (
               <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20 shadow-sm">
                  <TrendingUp className="w-3.5 h-3.5" /> Performance Peak
               </div>
            )}
          </div>

          {data?.revenue_history?.length > 0 ? (
            <div className="relative pt-6 h-72">
              {/* Simplified Grid Lines */}
              <div className="absolute inset-0 top-6 bottom-10 flex flex-col justify-between pointer-events-none px-2 z-0 opacity-40">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="border-t border-slate-100 dark:border-slate-800/50 w-full h-0"></div>
                ))}
              </div>

              {/* Custom SVG Line Graph */}
              <div className="relative h-full flex items-end">
                <svg
                  viewBox="0 0 1000 300"
                  className="w-full h-full overflow-visible z-10"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                    </linearGradient>
                    <filter id="glow">
                       <feGaussianBlur stdDeviation="4" result="blur" />
                       <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Render Area Fill */}
                  <path
                    d={`
                      M 0,300
                      ${data.revenue_history.slice().reverse().map((h, i) => {
                        const rev = Number(h.revenue) || 0;
                        const x = (i / (data.revenue_history.length - 1)) * 1000;
                        const y = 300 - (maxRevenue > 0 ? (rev / maxRevenue) * 240 : 0);
                        return `L ${x},${y}`;
                      }).join(' ')}
                      L 1000,300
                      Z
                    `}
                    fill="url(#lineFill)"
                    className="transition-all duration-1000 ease-out"
                  />

                  {/* Render Connecting Line */}
                  <path
                    d={`
                      M 0,${300 - (maxRevenue > 0 ? (Number(data.revenue_history[data.revenue_history.length-1].revenue) / maxRevenue) * 240 : 0)}
                      ${data.revenue_history.slice().reverse().map((h, i) => {
                        const rev = Number(h.revenue) || 0;
                        const x = (i / (data.revenue_history.length - 1)) * 1000;
                        const y = 300 - (maxRevenue > 0 ? (rev / maxRevenue) * 240 : 0);
                        return `L ${x},${y}`;
                      }).join(' ')}
                    `}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-lg transition-all duration-1000 ease-out"
                    filter="url(#glow)"
                  />
                </svg>

                {/* Interactive Points Over the SVG */}
                <div className="absolute inset-x-0 bottom-0 pointer-events-none top-0 h-full flex justify-between px-[0px] z-20">
                    {data.revenue_history.slice().reverse().map((h, i) => {
                       const rev = Number(h.revenue) || 0;
                       const heightPct = maxRevenue > 0 ? (rev / maxRevenue) * 80 : 0; // matching svg 240/300
                       return (
                        <div key={i} className="relative flex-1 group pointer-events-auto h-full flex flex-col items-center justify-end">
                           <div className="w-full h-full absolute inset-0 flex flex-col items-center group-hover:bg-primary/5 transition-colors duration-300">
                             {/* Data Point (Floating) */}
                             <div 
                               className="absolute w-3 h-3 bg-white dark:bg-slate-900 border-2 border-primary rounded-full shadow-lg group-hover:scale-150 group-hover:bg-primary transition-all duration-300 transform -translate-y-[50%]" 
                               style={{ bottom: `calc(${heightPct}% + 40px)` }}
                             />
                             
                             {/* Vertical Hover Line */}
                             <div className="absolute inset-y-10 group-hover:bg-primary/20 w-px transition-all duration-300 opacity-0 group-hover:opacity-100" />
                           </div>

                           {/* Tooltip (Dynamic) */}
                           <div 
                             className="absolute opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none translate-y-4 group-hover:translate-y-[-10px] z-30"
                             style={{ bottom: `calc(${heightPct}% + 65px)` }}
                           >
                              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 shadow-2xl min-w-[120px] text-center">
                                 <p className="text-[10px] font-black text-secondary dark:text-white uppercase leading-none mb-1 tracking-widest whitespace-nowrap">
                                    रू {rev.toLocaleString()}
                                 </p>
                                 <div className="h-px w-full bg-slate-100 dark:bg-slate-800 my-1.5" />
                                 <p className="text-[8px] font-black text-muted uppercase tracking-[0.2em]">{h.month}</p>
                              </div>
                              <div className="w-3 h-3 bg-white dark:bg-slate-900 border-r border-b border-slate-100 dark:border-slate-800 rotate-45 mx-auto -mt-1.5 shadow-xl" />
                           </div>

                           {/* X-Axis Labels */}
                           <div className="pb-2 text-center select-none bg-white dark:bg-card-dark py-4 w-full border-t border-slate-50 dark:border-slate-800/50">
                              <p className="text-[9px] font-black text-secondary dark:text-white uppercase tracking-widest group-hover:text-primary transition-colors">
                                 {h.month.split('-')[1]}
                              </p>
                              <p className="text-[7px] font-bold text-muted uppercase tracking-tighter opacity-70 group-hover:opacity-100">
                                 {h.month.split('-')[0]}
                              </p>
                           </div>
                        </div>
                       )
                    })}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center opacity-40">
              <Package className="w-12 h-12 text-muted mb-4" />
              <p className="text-[10px] text-muted font-black uppercase tracking-widest">
                Dynamic Matrix Empty
              </p>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500 border border-orange-500/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
              Transaction Feed
            </h3>
          </div>
          {data?.recent_orders?.length > 0 ? (
            <div className="space-y-4">
              {data.recent_orders.map((order, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                >
                  <div>
                    <p className="text-sm font-black text-gray-900 dark:text-white">
                      #{order.order_id}
                    </p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                      {order.status}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-primary">
                      NPR {Number(order.total_amount).toLocaleString()}
                    </p>
                    <p className="text-[9px] font-bold text-gray-400">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Package className="w-12 h-12 text-gray-200 dark:text-gray-700 mb-4" />
              <p className="text-gray-400 font-black text-xs capitalize tracking-[0.1em]">
                No orders received yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
