import React, { useState, useEffect } from "react";
import { 
  Users, 
  Mail, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  RefreshCcw,
  Check,
  ChevronRight,
  Loader2,
  Trash2
} from "lucide-react";
import api from "../../../config/axios_config";
import toast from "react-hot-toast";

const Marketing = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubscribers, setSelectedSubscribers] = useState([]);
  
  // Email Form State
  const [emailData, setEmailData] = useState({
    subject: "",
    body: ""
  });

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/marketing/subscribers");
      if (res.data.success) {
        setSubscribers(res.data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch subscribers");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedSubscribers.length === filteredSubscribers.length) {
      setSelectedSubscribers([]);
    } else {
      setSelectedSubscribers(filteredSubscribers.map(s => s.email));
    }
  };

  const toggleSelectSubscriber = (email) => {
    setSelectedSubscribers(prev => 
      prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
    );
  };

  const handleSendBulk = async (e) => {
    e.preventDefault();
    if (selectedSubscribers.length === 0) return toast.error("Please select at least one subscriber.");
    if (!emailData.subject || !emailData.body) return toast.error("Subject and Body are required.");

    setSending(true);
    try {
      const res = await api.post("/api/marketing/send_bulk", {
        subscriber_emails: selectedSubscribers,
        subject: emailData.subject,
        body: emailData.body
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setEmailData({ subject: "", body: "" });
        setSelectedSubscribers([]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send emails");
    } finally {
      setSending(false);
    }
  };

  const filteredSubscribers = subscribers.filter(s => 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <Mail className="w-6 h-6 text-primary" />
              Marketing & Newsletter
            </h1>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Broadcast updates and manage your audience communication.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
             onClick={fetchSubscribers}
             className="p-3 bg-white dark:bg-slate-800 text-muted rounded-xl border border-slate-100 dark:border-slate-800 hover:text-primary transition-all active:scale-95 shadow-sm"
           >
             {loading ? <Loader2 size={18} className="animate-spin" /> : <RefreshCcw size={18} />}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Subscriber List Section */}
        <div className="xl:col-span-1 space-y-6">
           <div className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark overflow-hidden flex flex-col h-[700px]">
              <div className="p-6 border-b border-slate-100 dark:border-border-dark bg-slate-50/50 dark:bg-slate-900/50">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-black text-secondary dark:text-white uppercase tracking-tight">Active Subscribers</h3>
                    <span className="bg-primary/10 text-primary text-[9px] font-black px-2.5 py-1 rounded-full">{subscribers.length} Total</span>
                 </div>
                 
                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                    <input 
                      type="text" 
                      placeholder="Search email..."
                      className="w-full pl-11 pr-5 py-3 rounded-xl bg-white dark:bg-gray-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-primary transition-all text-xs font-medium"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                 </div>
              </div>

              <div className="p-4 border-b border-slate-100 dark:border-border-dark flex items-center gap-3 bg-white dark:bg-slate-900 justify-between">
                 <button 
                   onClick={toggleSelectAll}
                   className="flex items-center gap-2 text-[9px] font-bold text-muted uppercase tracking-widest hover:text-primary transition-colors"
                 >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selectedSubscribers.length === filteredSubscribers.length && filteredSubscribers.length > 0 ? "bg-primary border-primary text-white" : "border-slate-300 dark:border-slate-600"}`}>
                       {selectedSubscribers.length === filteredSubscribers.length && filteredSubscribers.length > 0 && <Check size={10} />}
                    </div>
                    Select All
                 </button>
                 <span className="text-[9px] font-black text-primary px-2 py-0.5 bg-primary/5 rounded-full">{selectedSubscribers.length} Selected</span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
                 {loading ? (
                   <div className="py-20 flex flex-col items-center justify-center text-muted gap-4">
                      <Loader2 size={32} className="animate-spin text-primary opacity-20" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Loading Audience...</span>
                   </div>
                 ) : filteredSubscribers.length === 0 ? (
                   <div className="py-20 text-center space-y-3">
                      <Users className="w-10 h-10 text-slate-100 dark:text-slate-800 mx-auto" />
                      <p className="text-[11px] font-bold text-muted uppercase tracking-widest leading-loose">No matches found.</p>
                   </div>
                 ) : filteredSubscribers.map((sub, idx) => (
                   <div 
                     key={idx}
                     onClick={() => toggleSelectSubscriber(sub.email)}
                     className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${selectedSubscribers.includes(sub.email) ? 'bg-primary/5 border-primary/20 ring-1 ring-primary/5' : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                   >
                     <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all shrink-0 ${selectedSubscribers.includes(sub.email) ? 'bg-primary border-primary text-white' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'}`}>
                        {selectedSubscribers.includes(sub.email) && <Check size={12} />}
                     </div>
                     <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate">{sub.email}</p>
                        <p className="text-[9px] text-muted font-medium mt-0.5">{new Date(sub.subscribed_at).toLocaleDateString()}</p>
                     </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Email Editor Section */}
        <div className="xl:col-span-2 space-y-8">
           <div className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark overflow-hidden flex flex-col h-[700px]">
              <div className="p-6 border-b border-slate-100 dark:border-border-dark flex items-center gap-4 bg-slate-50/50 dark:bg-slate-900/50">
                 <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <Send size={20} />
                 </div>
                 <div>
                    <h3 className="text-sm font-black text-secondary dark:text-white uppercase tracking-tight">Campaign Composer</h3>
                    <p className="text-[9px] text-muted font-bold uppercase tracking-widest">Compose and broadcast to selected audience segments.</p>
                 </div>
              </div>

              <form onSubmit={handleSendBulk} className="flex-1 flex flex-col p-6 sm:p-8 space-y-6">
                 <div className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
                       <span className="text-[10px] font-black text-muted uppercase tracking-widest w-16">Receivers</span>
                       <div className="flex-1 text-xs font-bold text-gray-600 dark:text-gray-400">
                          {selectedSubscribers.length === 0 ? "No subscribers selected" : `${selectedSubscribers.length} Selected Addresses`}
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Subject Line</label>
                       <input 
                         type="text" 
                         required
                         placeholder="e.g. Weekly Top Affiliate Strategies"
                         className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-bold placeholder:text-gray-300"
                         value={emailData.subject}
                         onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="flex-1 flex flex-col space-y-2 min-h-0">
                    <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Message Body</label>
                    <textarea 
                      required
                      placeholder="Markdown and HTML supported..."
                      className="flex-1 w-full px-5 py-6 rounded-3xl bg-slate-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium resize-none placeholder:text-gray-300 leading-relaxed scrollbar-hide"
                      value={emailData.body}
                      onChange={(e) => setEmailData({...emailData, body: e.target.value})}
                    ></textarea>
                 </div>

                 <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-slate-50 dark:border-slate-800">
                    <div className="flex items-center gap-4 text-muted">
                        <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Auto-Formatting</div>
                        <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Tracking Pixel</div>
                    </div>
                    <button 
                      type="submit" 
                      disabled={sending || selectedSubscribers.length === 0}
                      className="px-10 py-5 bg-primary text-white font-black rounded-3xl shadow-xl shadow-primary/30 hover:scale-[1.03] active:scale-95 transition-all text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100"
                    >
                      {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      {sending ? "Transmitting..." : "Execute Campaign"}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Marketing;
