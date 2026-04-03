import React, { useEffect, useState } from "react";
import { AlertTriangle, Clock, ShieldAlert, Mail, ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AccountStatus = () => {
  const [statusInfo, setStatusInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = sessionStorage.getItem("account_status_info");
    if (saved) {
      try {
        setStatusInfo(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing account status info:", e);
      }
    }
    setLoading(false);
  }, []);

  const handleBackToSafety = () => {
    // sessionStorage.removeItem("account_status_info");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // If no info, maybe the user shouldn't be here
  if (!statusInfo) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-slate-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Restricted</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">Your account status prevents access to this resource.</p>
        <button 
          onClick={() => navigate("/")}
          className="mt-8 px-6 py-2.5 bg-primary text-white rounded-xl font-bold text-sm transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-primary/20"
        >
          Return Home
        </button>
      </div>
    );
  }

  const isBanned = statusInfo.status === "banned";
  const statusColor = isBanned ? "text-danger" : "text-amber-500";
  const bgGlow = isBanned ? "from-danger/20 to-transparent" : "from-amber-500/20 to-transparent";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center p-4 sm:p-6 overflow-hidden relative">
      {/* Background Orbs */}
      <div className={`absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-radial ${bgGlow} blur-3xl opacity-30 animate-pulse pointer-events-none`}></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gradient-radial from-primary/10 to-transparent blur-3xl opacity-20 pointer-events-none"></div>

      <div className="w-full max-w-xl relative z-10">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-2xl shadow-black/5 overflow-hidden">
          {/* Header Graphic */}
          <div className="h-2 bg-gradient-to-r from-primary via-danger to-primary"></div>
          
          <div className="p-8 sm:p-12">
            <div className="flex flex-col items-center text-center">
              <div className={`w-24 h-24 rounded-3xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center mb-8 border border-slate-100 dark:border-slate-700 shadow-inner group overflow-hidden relative`}>
                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 {isBanned ? (
                   <ShieldAlert className="w-12 h-12 text-danger animate-bounce-slow" />
                 ) : (
                   <AlertTriangle className="w-12 h-12 text-amber-500 animate-pulse" />
                 )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
                Account <span className={statusColor}>{statusInfo.status.charAt(0).toUpperCase() + statusInfo.status.slice(1)}</span>
              </h1>
              
              <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base leading-relaxed mb-10 max-w-sm">
                Safety protocols have restricted your access to the platform. Review the details below to understand why this action was taken.
              </p>

              {/* Status Details Card */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-100 dark:border-slate-700/50 p-6 sm:p-8 space-y-6 text-left mb-10">
                <div className="flex gap-4">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 shrink-0">
                    <ShieldAlert size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Restriction Reason</h3>
                    <p className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200 leading-tight">
                      {statusInfo.lock_reason || "Violation of platform security protocols or terms of service."}
                    </p>
                  </div>
                </div>

                {statusInfo.status_until && (
                  <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 shrink-0">
                      <Clock size={20} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Restoration Window</h3>
                      <p className="text-sm sm:text-base font-bold text-slate-700 dark:text-slate-200">
                        Access estimated to recover by: <span className="text-primary">{new Date(statusInfo.status_until).toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <button 
                  onClick={() => window.location.href = "mailto:support@affiliatenepal.com"}
                  className="flex-1 px-8 py-4 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest transition-all hover:brightness-110 active:scale-95 shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  <Mail size={16} />
                  Contact Support
                </button>
                <button 
                  onClick={handleBackToSafety}
                  className="flex-1 px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 flex items-center justify-center gap-2 border border-slate-200/50 dark:border-slate-700/50"
                >
                  <ArrowLeft size={16} />
                  Return Home
                </button>
              </div>
            </div>
          </div>
          
          <div className="px-12 py-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
              Security Node: BAN-SEC-AUTO-FLUSH
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountStatus;
