import React, { useState, useEffect } from "react";
import api, { API_URL } from "../../../config/axios_config";
import {
  BarChart3,
  MousePointer2,
  ShoppingBag,
  DollarSign,
  Gift,
  Plus,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Award,
  Link2,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import LoadingScreen from "../../../components/LoadingScreen";

const ClientDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/api/auth/client/dashboard/stats");
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching client stats:", error);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Award className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-secondary dark:text-white mb-2 capitalize tracking-[0.1em]">
          Initialization Error
        </h2>
        <p className="text-muted text-sm mb-8">{error}</p>
        <button
          onClick={fetchStats}
          className="px-6 py-2.5 bg-primary text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg transition-all hover:shadow-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in px-4 md:px-0 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white">
              Executive Overview
            </h1>
            {stats?.isPro && (
              <span className="text-[9px] bg-primary text-white px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em]">
                Pro
              </span>
            )}
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Performance monitoring for the current session.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/dashboard/products"
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Section - Reduced rounding and shadows */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Traffic",
            val: stats?.totalClicks || 0,
            icon: <MousePointer2 />,
            color: "text-blue-500",
            bg: "bg-blue-50 dark:bg-blue-500/10",
          },
          {
            label: "Normal Products",
            val: stats?.activeNormalProducts || 0,
            icon: <ShoppingBag />,
            color: "text-purple-500",
            bg: "bg-purple-50 dark:bg-purple-500/10",
          },
          {
            label: "Affiliate Products",
            val: stats?.activeAffiliateProducts || 0,
            icon: <Link2 />,
            color: "text-emerald-500",
            bg: "bg-emerald-50 dark:bg-emerald-500/10",
          },
        ].map((kpi, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-100 dark:border-border-dark shadow-sm"
          >
            <div
              className={`w-10 h-10 ${kpi.bg} ${kpi.color} rounded-lg flex items-center justify-center mb-4`}
            >
              {React.cloneElement(kpi.icon, { className: "w-5 h-5" })}
            </div>
            <p className="text-[10px] font-bold text-muted capitalize tracking-[0.1em] mb-1">
              {kpi.label}
            </p>
            <p className="text-xl font-bold text-secondary dark:text-white font-display">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart Area - Reduced rounding */}
        <div className="lg:col-span-2 bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-bold text-secondary dark:text-white capitalize tracking-[0.1em] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Traffic Activity
            </h3>
          </div>

          {stats?.trafficData?.length > 0 ? (
            <div className="h-56 flex items-end gap-2 md:gap-4 px-2">
              {stats.trafficData.map((height, i) => (
                <div
                  key={i}
                  className="flex-1 h-full flex flex-col justify-end gap-4 group cursor-help"
                >
                  <div className="relative flex-1 flex flex-col justify-end">
                    {/* Background track */}
                    <div className="absolute inset-0 bg-slate-50 dark:bg-slate-800/50 rounded-lg -z-0" />
                    
                    {/* Active Bar */}
                    <div
                      className="w-full bg-primary/40 dark:bg-primary/30 rounded-t-lg group-hover:bg-primary transition-all duration-500 relative z-10"
                      style={{ height: `${height}%` }}
                    >
                       {/* Subtle highlight */}
                       <div className="absolute inset-x-0 top-0 h-1 bg-white/20 rounded-t-lg" />
                    </div>

                    {/* Simple Tooltip */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20 translate-y-2 group-hover:translate-y-0">
                      <div className="bg-secondary text-white text-[9px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap">
                        {height}% Traffic
                      </div>
                      <div className="w-2 h-2 bg-secondary rotate-45 mx-auto -mt-1" />
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-muted text-center capitalize tracking-tighter italic shrink-0">
                    Day {i + 1}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-56 flex flex-col items-center justify-center border-2 border-dashed border-slate-50 dark:border-slate-800 rounded-xl">
              <BarChart3 className="w-8 h-8 text-slate-200 dark:text-slate-700 mb-3" />
              <p className="text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                No Data available right now
              </p>
            </div>
          )}
        </div>

        {/* Top Links - Reduced rounding */}
        <div className="bg-white dark:bg-card-dark p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <h3 className="text-xs font-bold text-secondary dark:text-white capitalize tracking-[0.1em] mb-6">
            High Velocity Links
          </h3>
          <div className="space-y-4">
            {stats?.topProducts?.length > 0 ? (
              stats.topProducts.map((product, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-xl transition-all"
                >
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 overflow-hidden font-bold shrink-0 border border-slate-100 dark:border-border-dark">
                    {product.image ? (
                      <img
                        src={
                          product.image.startsWith("http")
                            ? product.image
                            : `${API_URL}${product.image.startsWith('/') ? product.image : '/' + product.image}`
                        }
                        className="w-full h-full object-cover"
                        alt={product.name}
                      />
                    ) : (
                      <Link2 className="w-4 h-4 opacity-30" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-secondary dark:text-gray-200 truncate">
                      {product.name || "Untitled Link"}
                    </h4>
                    <p className="text-[9px] text-muted font-bold capitalize tracking-[0.1em] mt-1">
                      {product.clicks || 0} Clicks
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-transform group-hover:translate-x-1" />
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-slate-50 dark:border-slate-800 rounded-xl">
                <Link2 className="w-8 h-8 text-slate-200 dark:text-slate-700 mb-3" />
                <p className="text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                  No Link Data recorded
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Upgrade Callout - Reduced rounding */}
      {!stats?.isPro && (
        <div className="p-6 sm:p-10 rounded-2xl bg-secondary text-white border border-white/5 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl text-center lg:text-left">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight mb-2 capitalize">
                Maximize Your Revenue
              </h2>
              <p className="text-white/60 text-[10px] sm:text-xs leading-relaxed font-medium">
                Connect custom domains, remove platform branding, and unlock
                advanced deep-tracking analytics to scale your affiliate
                presence.
              </p>
            </div>
            <Link
              to="/payment"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white text-[10px] sm:text-[11px] font-black uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all  whitespace-nowrap w-full lg:w-auto"
            >
              Upgrade to Pro
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {/* Abstract Subtle Circle */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
