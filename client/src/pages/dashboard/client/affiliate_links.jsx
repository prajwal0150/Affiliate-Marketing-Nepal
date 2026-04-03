import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import api from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import { 
  Link2, 
  Copy, 
  Plus, 
  Trash2, 
  MousePointer2,
  ExternalLink,
  Check,
  Scissors
} from "lucide-react";
import LoadingScreen from "../../../components/LoadingScreen";
import Modal from "../../../components/Modal";

const AffiliateLinks = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [url, setUrl] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const fetchLinks = async () => {
    try {
      const res = await api.get("/api/auth/links/my-links");
      if (res.data.success) setLinks(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLinks(); }, []);

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setSaving(true);
    try {
      const res = await api.post("/api/auth/links/shorten", { original_url: url.trim() });
      if (res.data.success) {
        toast.success("Link shortened!");
        setUrl("");
        fetchLinks();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to shorten URL");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await api.delete(`/api/auth/links/${deleteId}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setDeleteId(null);
        fetchLinks();
      }
    } catch (e) {
      toast.error("Failed to delete link");
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (shortUrl, id) => {
    navigator.clipboard.writeText(shortUrl).then(() => {
      setCopiedId(id);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in px-4 md:px-0 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <Scissors className="w-6 h-6 text-primary" />
              Link Optimizer
            </h1>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Shorten, track and supercharge your affiliate links.
          </p>
        </div>
      </div>

      {/* Shorten Form */}
      <div className="bg-white dark:bg-card-dark p-6 sm:p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
        <h3 className="text-xs font-bold text-secondary dark:text-white capitalize tracking-[0.1em] mb-6 flex items-center gap-3">
          <Link2 className="w-5 h-5 text-primary" /> Shorten a URL
        </h3>
        <form onSubmit={handleShorten} className="flex flex-col sm:flex-row gap-4">
          <input
            type="url"
            required
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://your-affiliate-link.com/very-long-url..."
            className="flex-1 px-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border-none outline-none focus:ring-2 focus:ring-primary/10 text-xs font-medium transition-all"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/10 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3 text-[10px] capitalize tracking-[0.1em] whitespace-nowrap"
          >
            <Scissors className="w-4 h-4" />
            {saving ? "Shortening..." : "Shorten Link"}
          </button>
        </form>
      </div>

      {/* Links List */}
      {links.length === 0 ? (
        <div className="py-24 text-center bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <Link2 className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
          <p className="text-muted font-bold text-[10px] capitalize tracking-[0.1em]">No shortened links yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {links.map(link => {
            const shortUrl = `${window.location.origin}/l/${link.short_token}`;
            return (
              <div key={link.id} className="bg-white dark:bg-card-dark p-6 md:p-8 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm hover:shadow-lg transition-all group flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-center text-primary flex-shrink-0">
                  <Link2 className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-secondary dark:text-white text-lg tracking-tight capitalize">/{link.short_token}</p>
                    <span className="w-1.5 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full" />
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                      <MousePointer2 className="w-3.5 h-3.5 opacity-50" /> {link.clicks} clicks
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-medium truncate max-w-xl">{link.original_url}</p>
                  <p className="text-[9px] text-gray-300 dark:text-gray-600 font-bold capitalize tracking-[0.1em]">
                    Created {new Date(link.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => copyToClipboard(shortUrl, link.id)}
                    className={`flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-[10px] capitalize tracking-[0.1em] transition-all ${
                      copiedId === link.id
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    {copiedId === link.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === link.id ? "Copied" : "Copy"}
                  </button>
                  <a
                    href={link.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-400 hover:text-primary hover:bg-primary/10 transition-all"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                  <button
                    onClick={() => setDeleteId(link.id)}
                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-400 hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Link">
        <div className="text-center space-y-8">
          <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto text-red-600">
            <Trash2 className="w-12 h-12" />
          </div>
          <p className="text-sm text-gray-500 font-medium">This short link and all its click tracking data will be permanently deleted.</p>
          <div className="flex flex-col gap-3">
            <button onClick={handleDelete} disabled={saving} className="w-full py-5 bg-red-600 text-white font-black rounded-[2rem] shadow-xl shadow-red-200 dark:shadow-none hover:bg-red-700 transition-all text-xs uppercase tracking-widest">Delete Link</button>
            <button onClick={() => setDeleteId(null)} className="w-full py-5 bg-gray-100 dark:bg-gray-800 text-gray-500 font-black rounded-[2rem] text-xs uppercase tracking-widest">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AffiliateLinks;
