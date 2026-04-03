import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import api, { API_URL } from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import Modal from "../../../components/Modal";
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Image as ImageIcon,
  Link as LinkIcon,
  Layout,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Type,
  AlignLeft,
  MousePointer2,
} from "lucide-react";

const EMPTY_BANNER = {
  title: "",
  text_content: "",
  button_text: "",
  button_link: "",
  display_order: 0,
  status: "active",
};

const BannerForm = ({ data, onChange, onSubmit, onCancel, saving, title, currentImage }) => {
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onChange((prev) => ({ ...prev, banner_image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 p-2">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Basic Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Banner Title</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                <Type className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.title}
                placeholder="e.g. Summer Collection 2026"
                className="w-full pl-12 pr-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:border-primary font-bold transition-all text-sm"
                onChange={(e) => onChange({ ...data, title: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Highlight Text</label>
            <div className="relative group">
              <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-primary transition-colors">
                <AlignLeft className="w-4 h-4" />
              </div>
              <textarea
                rows="4"
                value={data.text_content}
                placeholder="Brief but catchy description..."
                className="w-full pl-12 pr-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:border-primary font-medium resize-none transition-all text-sm"
                onChange={(e) => onChange({ ...data, text_content: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Button Text</label>
              <input
                type="text"
                value={data.button_text}
                placeholder="Shop Now"
                className="w-full px-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:border-primary font-bold transition-all text-sm"
                onChange={(e) => onChange({ ...data, button_text: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Sequence Priority</label>
              <input
                type="number"
                value={data.display_order}
                className="w-full px-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:border-primary font-bold transition-all text-sm"
                onChange={(e) => onChange({ ...data, display_order: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Media & Action */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Redirection Link</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                <LinkIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.button_link}
                placeholder="https://example.com/promo"
                className="w-full pl-12 pr-6 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:border-primary font-bold transition-all text-sm"
                onChange={(e) => onChange({ ...data, button_link: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Visual Asset</label>
            <div className="relative group aspect-video rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden flex flex-col items-center justify-center transition-all hover:border-primary/50">
              {imagePreview || currentImage ? (
                <img src={imagePreview || currentImage} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <>
                  <ImageIcon className="w-10 h-10 text-slate-300 mb-2" />
                  <p className="text-[10px] font-bold text-muted uppercase">Click to upload 1920x600</p>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleImageChange}
              />
              {(imagePreview || currentImage) && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <p className="text-[10px] font-black text-white uppercase tracking-widest">Change Asset</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Status</label>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => onChange({ ...data, status: "active" })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${data.status === 'active' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-muted'}`}
              >
                <Eye className="w-3.5 h-3.5" /> Active
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...data, status: "inactive" })}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${data.status === 'inactive' ? 'bg-white dark:bg-slate-700 text-danger shadow-sm' : 'text-muted'}`}
              >
                <EyeOff className="w-3.5 h-3.5" /> Paused
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-muted font-black rounded-xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={saving}
          className="flex-[2] py-4 bg-primary text-white font-black rounded-xl hover:brightness-110 active:scale-95 shadow-lg shadow-primary/25 transition-all text-xs uppercase tracking-widest"
        >
          {saving ? "Deploying..." : title}
        </button>
      </div>
    </div>
  );
};

const BannerControl = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editBanner, setEditBanner] = useState(null);
  const [deleteBannerId, setDeleteBannerId] = useState(null);
  const [newBanner, setNewBanner] = useState(EMPTY_BANNER);
  const [editData, setEditData] = useState(EMPTY_BANNER);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/banners?status=all");
      if (res.data.success) setBanners(res.data.data);
    } catch (e) {
      toast.error("Network disruption: Banner retrieval failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleCreate = async () => {
    if (!newBanner.title || !newBanner.banner_image) {
      return toast.error("Asset matrix incomplete: Title and Image required");
    }

    const formData = new FormData();
    Object.keys(newBanner).forEach((key) => {
      if (key !== "banner_image") formData.append(key, newBanner[key]);
    });
    formData.append("banner_image", newBanner.banner_image);

    setSaving(true);
    try {
      const res = await api.post("/api/auth/admin/banners", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setIsCreateOpen(false);
        setNewBanner(EMPTY_BANNER);
        fetchBanners();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Deployment failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (banner) => {
    setEditBanner(banner.banner_id);
    setEditData({
      title: banner.title || "",
      text_content: banner.text_content || "",
      button_text: banner.button_text || "",
      button_link: banner.button_link || "",
      display_order: banner.display_order || 0,
      status: banner.status || "active",
    });
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    Object.keys(editData).forEach((key) => {
      if (key !== "banner_image") formData.append(key, editData[key]);
    });
    if (editData.banner_image) {
      formData.append("banner_image", editData.banner_image);
    }

    setSaving(true);
    try {
      const res = await api.put(`/api/auth/admin/banners/${editBanner}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setEditBanner(null);
        fetchBanners();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Update sync failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await api.delete(`/api/auth/admin/banners/${deleteBannerId}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setDeleteBannerId(null);
        fetchBanners();
      }
    } catch (e) {
      toast.error("Purge aborted: Central registry error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in px-4 md:px-0 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-black tracking-tight text-secondary dark:text-white uppercase">Visual Campaigns</h1>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-black uppercase tracking-widest border border-primary/20">Active Media</span>
          </div>
          <p className="text-muted text-[10px] font-bold uppercase tracking-widest">Manage high-impact advertisement nodes across targeting zones.</p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center justify-center gap-2 bg-primary text-white px-8 py-3 rounded-xl font-black hover:brightness-110 active:scale-95 shadow-lg shadow-primary/25 transition-all text-[10px] uppercase tracking-widest"
        >
          <Plus className="w-3.5 h-3.5" /> Deploy New Asset
        </button>
      </div>

      {/* Stats/Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: "Active Nodes", val: banners.filter(b => b.status === 'active').length, icon: Eye, color: "text-emerald-500" },
           { label: "Paused Buffer", val: banners.filter(b => b.status === 'inactive').length, icon: EyeOff, color: "text-slate-400" },
           { label: "Total Asset Load", val: banners.length, icon: Layout, color: "text-blue-500" },
           { label: "Next Order ID", val: banners.length > 0 ? Math.max(...banners.map(b => b.display_order)) + 1 : 1, icon: MousePointer2, color: "text-amber-500" }
         ].map((stat, i) => (
           <div key={i} className="bg-white dark:bg-card-dark p-6 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
             <div className="flex items-center justify-between mb-2">
                <p className="text-[9px] font-black text-muted uppercase tracking-widest">{stat.label}</p>
                <stat.icon className={`w-4 h-4 ${stat.color} opacity-50`} />
             </div>
             <p className="text-2xl font-black text-secondary dark:text-white">{stat.val}</p>
           </div>
         ))}
      </div>

      {/* Banner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {loading ? (
          <div className="col-span-full py-32 text-center">
            <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6" />
            <p className="text-[10px] text-muted font-black uppercase tracking-widest">Hydrating Media Mesh...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="col-span-full py-24 text-center bg-white dark:bg-card-dark rounded-2xl border-2 border-dashed border-slate-100 dark:border-border-dark">
            <Layout className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
            <p className="text-secondary dark:text-white font-black uppercase tracking-[0.2em] text-xs">No active nodes in grid.</p>
            <button onClick={() => setIsCreateOpen(true)} className="mt-8 px-10 py-3 bg-primary text-white font-black rounded-xl text-[10px] uppercase tracking-widest hover:brightness-110 transition-all">Initialize Mesh</button>
          </div>
        ) : (
          banners.map((banner) => (
            <div key={banner.banner_id} className="group bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark overflow-hidden hover:border-primary/30 transition-all duration-500 shadow-sm hover:shadow-xl">
               <div className="aspect-[21/9] relative overflow-hidden bg-slate-900">
                  <img src={API_URL + banner.image_url} alt={banner.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                     <span className={`w-fit mb-3 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 ${banner.status === 'active' ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'}`}>
                        {banner.status === 'active' ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />} {banner.status}
                     </span>
                     <h3 className="text-white text-xl font-black uppercase tracking-tight mb-2 drop-shadow-md">{banner.title}</h3>
                     <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest truncate max-w-sm">{banner.text_content}</p>
                  </div>
                  <div className="absolute top-6 right-6 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <button onClick={() => startEdit(banner)} className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md text-white hover:bg-white hover:text-primary flex items-center justify-center transition-all border border-white/20">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteBannerId(banner.banner_id)} className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md text-white hover:bg-danger hover:text-white flex items-center justify-center transition-all border border-white/20">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute top-6 left-6 w-8 h-8 rounded-lg bg-black/50 backdrop-blur-md text-white flex items-center justify-center border border-white/10 shadow-lg">
                     <span className="text-xs font-black">{banner.display_order}</span>
                  </div>
               </div>
               <div className="p-6 flex items-center justify-between bg-slate-50/10 dark:bg-white/5">
                  <div className="flex items-center gap-6">
                     <div>
                        <p className="text-[9px] font-black text-muted uppercase tracking-widest mb-1">Target Action</p>
                        <div className="flex items-center gap-2">
                           <span className="text-[11px] font-black text-secondary dark:text-white">{banner.button_text}</span>
                           <ExternalLink className="w-3 h-3 text-primary" />
                        </div>
                     </div>
                     <div className="h-8 w-px bg-slate-100 dark:bg-slate-800" />
                     <div>
                        <p className="text-[9px] font-black text-muted uppercase tracking-widest mb-1">Created Date</p>
                        <p className="text-[11px] font-black text-secondary dark:text-white">{new Date(banner.created_at).toLocaleDateString()}</p>
                     </div>
                  </div>
                  <a href={banner.button_link} target="_blank" rel="noreferrer" className="text-primary hover:text-secondary transition-colors">
                     <LinkIcon className="w-4 h-4" />
                  </a>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="New Asset Matrix" maxWidth="max-w-4xl">
         <BannerForm
           data={newBanner}
           onChange={setNewBanner}
           onSubmit={handleCreate}
           onCancel={() => setIsCreateOpen(false)}
           saving={saving}
           title="Deploy Asset"
         />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editBanner} onClose={() => setEditBanner(null)} title="Modify Media Node" maxWidth="max-w-4xl">
         <BannerForm
           data={editData}
           onChange={setEditData}
           onSubmit={handleUpdate}
           onCancel={() => setEditBanner(null)}
           saving={saving}
           title="Update Node"
           currentImage={banners.find(b => b.banner_id === editBanner)?.image_url ? API_URL + banners.find(b => b.banner_id === editBanner).image_url : null}
         />
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={!!deleteBannerId} onClose={() => setDeleteBannerId(null)} title="Purge Sequence">
        <div className="text-center p-8 space-y-10">
          <div className="w-20 h-20 bg-danger/5 text-danger rounded-2xl flex items-center justify-center mx-auto border border-danger/10 animate-pulse">
            <Trash2 className="w-10 h-10" />
          </div>
          <div>
            <h4 className="text-lg font-black text-secondary dark:text-white uppercase tracking-tight">Erase Media Node?</h4>
            <p className="text-[11px] text-muted font-bold uppercase mt-3 leading-relaxed max-w-[300px] mx-auto">This action will permanently delete the visual asset and associated metadata from the central registry.</p>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={handleDelete} disabled={saving} className="w-full py-4 bg-danger text-white font-black rounded-xl hover:brightness-110 active:scale-95 transition-all text-[10px] uppercase tracking-widest">Confirm Erasure</button>
            <button onClick={() => setDeleteBannerId(null)} className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-muted font-black rounded-xl hover:bg-slate-200 transition-all text-[10px] uppercase tracking-widest">Abort Sequence</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BannerControl;
