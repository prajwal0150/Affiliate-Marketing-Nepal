import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../config/axios_config";
import LoadingScreen from "../../components/LoadingScreen";
import { ExternalLink, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";

const RedirectPage = () => {
  const { token } = useParams();
  const [error, setError] = useState(null);
  const [linkData, setLinkData] = useState(null);

  useEffect(() => {
    const fetchLink = async () => {
      try {
        const res = await api.get(`/api/public/l/${token}`);
        if (res.data.success) {
          setLinkData(res.data.data);
          // Auto redirect after 2 seconds
          setTimeout(() => {
            window.location.href = res.data.data.original_url;
          }, 2000);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Link validation failed or expired.");
      }
    };
    fetchLink();
  }, [token]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-card-dark p-10 rounded-3xl border border-slate-100 dark:border-border-dark text-center space-y-8 shadow-xl">
          <div className="w-20 h-20 bg-danger/10 text-danger rounded-2xl flex items-center justify-center mx-auto">
             <ShoppingBag className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-secondary dark:text-white capitalize">Security Intercept</h1>
            <p className="text-muted text-xs font-bold capitalize tracking-[0.1em] mt-3 leading-relaxed">
              {error}
            </p>
          </div>
          <a href="/" className="inline-block px-8 py-4 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-xl">
            Return to Core
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Dynamic Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 blur-[120px] rounded-full" />
        </div>

      <div className="max-w-xl w-full bg-white dark:bg-card-dark p-10 sm:p-16 rounded-[2.5rem] border border-slate-100 dark:border-border-dark text-center relative z-10 shadow-2xl">
        <div className="space-y-12">
            {/* Animated Icon Mesh */}
            <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 bg-primary/20 rounded-3xl animate-ping opacity-20" />
                <div className="relative w-full h-full bg-white dark:bg-slate-900 rounded-3xl border border-primary/20 flex items-center justify-center text-primary shadow-lg">
                    <ShieldCheck className="w-10 h-10" />
                </div>
            </div>

            <div className="space-y-4">
                <h1 className="text-2xl font-bold text-secondary dark:text-white tracking-tight">Security Handshake ...</h1>
                <p className="text-muted text-[11px] font-bold uppercase tracking-[0.2em] max-w-xs mx-auto leading-relaxed">
                    Verifying affiliate node and authenticating external request.
                </p>
            </div>

            {/* Visual Redirection Path */}
            <div className="flex items-center justify-between px-4 opacity-50">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-800">
                    <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 flex px-6">
                    <div className="w-full h-[2px] bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                        <div className="absolute top-0 left-0 h-full w-1/2 bg-primary animate-slide-right" />
                    </div>
                </div>
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-800">
                    <ExternalLink className="w-5 h-5 text-primary" />
                </div>
            </div>

            <div className="pt-6">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-800">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Authorized Deployment</span>
                </div>
            </div>

            {linkData && (
                <p className="text-[10px] text-primary/50 font-medium truncate mt-8 animate-fade-in">
                    Destination: {linkData.original_url}
                </p>
            )}
        </div>
      </div>

      <style>{`
        @keyframes slide-right {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-slide-right {
          animation: slide-right 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default RedirectPage;
