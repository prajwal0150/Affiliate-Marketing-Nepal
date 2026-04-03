import { useState, useEffect } from "react";
import {
  CreditCard,
  Calendar,
  Clock,
  CheckCircle,
  Zap,
  ArrowRight,
  ShieldCheck,
  History,
} from "lucide-react";
import api from "../../../config/axios_config";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";

const MySubscription = () => {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSub = async () => {
    try {
      const res = await api.get("/api/auth/subscriptions/me");
      if (res.data.success) {
        setSub(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSub();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getRemainingDays = (expiry) => {
    const diffTime = new Date(expiry) - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-[10px] font-bold text-muted uppercase tracking-widest">
          Verifying Authority...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-10 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-secondary dark:text-white capitalize tracking-tight mb-1">
          Membership Intelligence
        </h1>
        <p className="text-[10px] font-bold text-muted uppercase tracking-[0.2em]">
          Manage your active subscription and service limits.
        </p>
      </div>

      {!sub ? (
        <div className="bg-white dark:bg-card-dark rounded-3xl p-12 border border-slate-100 dark:border-border-dark text-center space-y-8">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto border border-slate-100 dark:border-slate-800">
            <CreditCard className="w-8 h-8 text-slate-300" />
          </div>
          <div className="max-w-sm mx-auto">
            <h3 className="text-lg font-bold text-secondary dark:text-white mb-2">
              No Active Pipeline
            </h3>
            <p className="text-xs text-muted font-medium leading-relaxed">
              You currently do not have an active subscription model. Upgrade to
              unlock advanced affiliate tools and higher product limits.
            </p>
          </div>
          <Link
            to="/payment"
            className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-xl shadow-primary/20"
          >
            Explore Architectures <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Plan Card */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-card-dark rounded-3xl overflow-hidden border border-slate-100 dark:border-border-dark shadow-sm">
              <div className="p-10 bg-gradient-to-br from-primary/5 via-transparent to-transparent">
                <div className="flex items-start justify-between mb-10">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center">
                      <Zap className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-secondary dark:text-white tracking-tight">
                        {sub.plan_name}
                      </h2>
                      <span className="inline-flex items-center gap-2 mt-1 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-bold uppercase tracking-widest rounded-full border border-emerald-500/20">
                        <ShieldCheck className="w-3 h-3" /> Active Protocol
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
                      Time Remaining
                    </p>
                    <p className="text-3xl font-black text-secondary dark:text-white tracking-tighter">
                      {getRemainingDays(sub.expiry_date)}{" "}
                      <span className="text-sm font-bold text-muted uppercase ml-1">
                        Days
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-muted uppercase tracking-widest">
                      Deployment Date
                    </p>
                    <p className="text-xs font-bold text-secondary dark:text-white flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-primary opacity-50" />{" "}
                      {formatDate(sub.start_date)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-muted uppercase tracking-widest">
                      Protocol Expiry
                    </p>
                    <p className="text-xs font-bold text-secondary dark:text-white flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-danger opacity-50" />{" "}
                      {formatDate(sub.expiry_date)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-10 border-t border-slate-50 dark:border-border-dark space-y-6">
                <h4 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-3">
                  Included Nodes
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(() => {
                    try {
                      const features =
                        typeof sub.features === "string"
                          ? JSON.parse(sub.features)
                          : sub.features || [];
                      return features.map((f, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-3 text-xs font-bold text-secondary dark:text-white/80"
                        >
                          <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                          {f}
                        </li>
                      ));
                    } catch (e) {
                      return (
                        <p className="text-xs text-muted font-medium">
                          Standard baseline active.
                        </p>
                      );
                    }
                  })()}
                </ul>
              </div>
            </div>
          </div>

          {/* Sidebar / Info */}
          <div className="space-y-8">
            <div className="p-8 bg-blue-600 rounded-3xl text-white space-y-6 shadow-xl shadow-blue-600/20">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
                Infrastructure Alert
              </h4>
              <p className="text-sm font-medium leading-relaxed">
                Your current subscription will expire in{" "}
                {getRemainingDays(sub.expiry_date)} days. Renew before expiry to
                ensure uninterrupted service of your affiliate storefront.
              </p>
              <div className="pt-4 border-t border-white/10">
                <button className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:translate-x-1 transition-transform">
                  Architecture Specs <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="p-8 bg-white dark:bg-card-dark rounded-3xl border border-slate-100 dark:border-border-dark space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h4 className="text-[10px] font-bold text-secondary dark:text-white uppercase tracking-widest">
                  Network Status
                </h4>
              </div>
              <p className="text-[10px] text-muted font-medium leading-relaxed">
                All nodes operational. Your account currently has premium
                clearance for automated product optimization and advanced link
                matrices.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySubscription;
