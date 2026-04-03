import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import api from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import Modal from "../../../components/Modal";
import { 
  Users, 
  Search, 
  Ban,
  CheckCircle, 
  Clock,
  Trash2,
  AlertTriangle,
  ShieldOff,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Crown,
  Mail,
  Calendar,
  MoreHorizontal
} from "lucide-react";

const STATUS_CONFIG = {
  active:  { label: "Active",  cls: "bg-success/5 text-success border-success/10" },
  banned:  { label: "Banned",  cls: "bg-danger/5 text-danger border-danger/10" },
  locked:  { label: "Locked",  cls: "bg-warning/5 text-warning border-warning/10" },
  suspend: { label: "Suspended", cls: "bg-slate-50 dark:bg-slate-800 text-muted border-transparent" },
};

const ROLE_CONFIG = {
  admin:     { label: "Administrator", cls: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
  affiliate: { label: "Affiliate Partner", cls: "bg-primary/10 text-primary border-primary/20" },
};

const UserControl = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pagination, setPagination] = useState({ page: 1, total: 0, limit: 15 });
  const [saving, setSaving] = useState(false);

  // Modal states
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [statusModal, setStatusModal] = useState(null); // { user }
  const [statusForm, setStatusForm] = useState({
    status: "",
    reason: "",
    duration: "permanent" // permanent or date
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/auth/user/get_all_users", {
        params: { 
            search: sanitizeInputStandard(search), 
            role: roleFilter !== "all" ? roleFilter : undefined, 
            status: statusFilter !== "all" ? statusFilter : undefined, 
            page: pagination.page, 
            limit: pagination.limit 
        }
      });
      if (response.data.success) {
        setUsers(response.data.users || []);
        setPagination(prev => ({ ...prev, total: response.data.total || 0 }));
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Fetch users error:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, pagination.page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const openStatusModal = (user) => {
    setStatusModal(user);
    setStatusForm({
      status: user.status,
      reason: "",
      duration: "permanent"
    });
  };

  const handleUpdateUser = async (user_id, updates) => {
    setSaving(true);
    try {
      const response = await api.put(`/api/auth/users/update/${user_id}`, updates);
      if (response.data.success) {
        toast.success(response.data.message);
        setStatusModal(null);
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUserId) return;
    setSaving(true);
    try {
      const response = await api.delete(`/api/auth/users/delete/${deleteUserId}`);
      if (response.data.success) {
        toast.success(response.data.message);
        setDeleteUserId(null);
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in px-4 md:px-0 pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white">User Intelligence</h1>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em] border border-primary/20">
              {pagination.total.toLocaleString()} Records
            </span>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">Manage permissions, audit accounts, and enforce safety protocols.</p>
        </div>
      </div>

      {/* Modern Filter Strip */}
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        <div className="relative flex-1 w-full lg:max-w-md group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search by identity..."
            className="w-full pl-12 pr-6 py-3.5 rounded-lg bg-white dark:bg-card-dark border border-slate-100 dark:border-border-dark text-[10px] font-bold capitalize tracking-[0.1em] focus:border-primary outline-none transition-all placeholder:text-muted"
            value={search}
            onChange={e => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          />
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
          <div className="flex bg-white dark:bg-card-dark p-1 rounded-lg border border-slate-100 dark:border-border-dark w-full sm:w-auto">
            {["all", "admin", "affiliate"].map((role) => (
              <button
                key={role}
                onClick={() => { setRoleFilter(role); setPagination(p => ({ ...p, page: 1 })); }}
                className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] transition-all whitespace-nowrap ${
                  roleFilter === role
                    ? "bg-primary text-white"
                    : "text-muted hover:text-secondary dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {role === "all" ? "Roles" : role}
              </button>
            ))}
          </div>

          <div className="flex bg-white dark:bg-card-dark p-1 rounded-lg border border-slate-100 dark:border-border-dark w-full sm:w-auto">
            {["all", "active", "banned", "locked", "suspend"].map((status) => (
              <button
                key={status}
                onClick={() => { setStatusFilter(status); setPagination(p => ({ ...p, page: 1 })); }}
                className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] transition-all whitespace-nowrap ${
                  statusFilter === status
                    ? "bg-primary text-white"
                    : "text-muted hover:text-secondary dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {status === "all" ? "Status" : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Premium Content Area */}
      <div className="bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-32 text-center">
            <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6" />
            <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">Synchronizing user records...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-32 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-6 text-slate-300">
              <Users className="w-8 h-8 opacity-20" />
            </div>
            <h3 className="text-sm font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">No Records Found</h3>
            <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em] mt-2 max-w-xs mx-auto px-4">Adjust your filters or synchronization settings to view more data.</p>
          </div>
        ) : (
          <>
            {/* Table for Desktop */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-border-dark bg-slate-50/10 dark:bg-slate-800/20">
                    <th className="px-10 py-5 text-[10px] font-bold text-muted capitalize tracking-[0.1em]">Partner Identity</th>
                    <th className="px-6 py-5 text-[10px] font-bold text-muted capitalize tracking-[0.1em]">Classification</th>
                    <th className="px-6 py-5 text-[10px] font-bold text-muted capitalize tracking-[0.1em]">Verification Status</th>
                    <th className="px-6 py-5 text-[10px] font-bold text-muted capitalize tracking-[0.1em]">Joined Date</th>
                    <th className="px-10 py-5 text-[10px] font-bold text-muted capitalize tracking-[0.1em] text-right">Audit Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-border-dark">
                  {users.map(user => (
                    <tr key={user.user_id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-all">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-5">
                          <div className="w-11 h-11 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-border-dark flex items-center justify-center text-primary font-bold overflow-hidden flex-shrink-0 relative">
                            {user.profile_pic
                              ? <img src={user.profile_pic} alt={user.username} className="w-full h-full object-cover" />
                              : <span className="text-[10px] font-bold capitalize">{user.username?.[0]}</span>
                            }
                            <div className={`absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border-2 border-white dark:border-card-dark ${user.status === 'active' ? 'bg-success' : 'bg-slate-300'}`} />
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-secondary dark:text-white flex items-center gap-2 group-hover:text-primary transition-colors tracking-tight">
                              @{user.username}
                              {user.role === 'admin' && <Crown className="w-3 h-3 text-amber-500 fill-amber-500/20" />}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-muted font-bold capitalize tracking-[0.05em] mt-0.5">
                               <Mail className="w-3 h-3 opacity-50" /> {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                         <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] border ${ROLE_CONFIG[user.role]?.cls || ROLE_CONFIG.affiliate.cls}`}>
                          {ROLE_CONFIG[user.role]?.label || "Subscriber"}
                        </span>
                      </td>
                      <td className="px-6 py-6 transition-all duration-300">
                        <div className="flex flex-col gap-1.5">
                           <span className={`inline-flex items-center h-5 px-3 py-0 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] border ${STATUS_CONFIG[user.status]?.cls || STATUS_CONFIG.pending.cls}`}>
                            {user.status}
                          </span>
                          {user.email_verified && <span className="text-[10px] font-bold text-success capitalize tracking-[0.05em] flex items-center gap-1.5 ml-1"><CheckCircle className="w-3 h-3" /> Identity Linked</span>}
                        </div>
                      </td>
                      <td className="px-6 py-6">
                         <div className="flex items-center gap-2 text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                            <Calendar className="w-3.5 h-3.5 opacity-30" /> {new Date(user.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                         </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                          <button
                            onClick={() => openStatusModal(user)}
                            className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-primary/10 hover:text-primary border border-slate-100 dark:border-border-dark transition-all"
                            title="Manage Status"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteUserId(user.user_id)}
                            className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:bg-danger hover:text-white border border-slate-100 dark:border-border-dark transition-all"
                            title="Purge Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards for Mobile */}
            <div className="lg:hidden divide-y divide-slate-50 dark:divide-border-dark">
              {users.map(user => (
                <div key={user.user_id} className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-white dark:bg-slate-800 border border-slate-100 dark:border-border-dark flex items-center justify-center relative flex-shrink-0">
                        {user.profile_pic
                          ? <img src={user.profile_pic} alt={user.username} className="w-full h-full object-cover rounded-lg" />
                          : <span className="text-xs font-bold capitalize">{user.username?.[0]}</span>
                        }
                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-card-dark ${user.status === 'active' ? 'bg-success' : 'bg-slate-300'}`} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-secondary dark:text-white flex items-center gap-2">
                          @{user.username}
                          {user.role === 'admin' && <Crown className="w-3 h-3 text-amber-500" />}
                        </p>
                        <p className="text-[10px] text-muted font-bold truncate max-w-[150px]">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openStatusModal(user)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteUserId(user.user_id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-border-dark">
                      <p className="text-[8px] font-bold text-muted uppercase tracking-widest mb-1">Classification</p>
                      <span className={`inline-block text-[9px] font-bold ${ROLE_CONFIG[user.role]?.cls.split(' ')[1]}`}>
                        {ROLE_CONFIG[user.role]?.label || "Subscriber"}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-border-dark">
                      <p className="text-[8px] font-bold text-muted uppercase tracking-widest mb-1">Status</p>
                      <span className={`inline-block text-[9px] font-bold ${STATUS_CONFIG[user.status]?.cls.split(' ')[1]}`}>
                        {user.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-bold text-muted uppercase tracking-widest px-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" /> 
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                    {user.email_verified && <span className="text-success flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Verified</span>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modern Compact Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-card-dark px-10 py-6 rounded-xl border border-slate-100 dark:border-border-dark">
          <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
            Page {pagination.page} / {totalPages} · {pagination.total} Records Linked
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-muted hover:bg-primary hover:text-white transition-all disabled:opacity-30 border border-slate-100 dark:border-border-dark"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={pagination.page >= totalPages}
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-muted hover:bg-primary hover:text-white transition-all disabled:opacity-30 border border-slate-100 dark:border-border-dark"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ACCOUNT STATUS PROTOCOL MODAL */}
      <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title="Account Status Architecture">
        <div className="p-8 space-y-8 animate-in fade-in zoom-in duration-300">
          <div className="flex items-center gap-4 border-b border-slate-100 dark:border-border-dark pb-6">
             <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black uppercase text-xs">
                {statusModal?.username?.[0]}
             </div>
             <div>
                <h4 className="text-sm font-black text-secondary dark:text-white uppercase tracking-tight">@{statusModal?.username}</h4>
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-0.5">Current: <span className="text-primary">{statusModal?.status}</span></p>
             </div>
          </div>

          <div className="space-y-6">
             <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Protocol Action</label>
                <div className="grid grid-cols-2 gap-2">
                   {["active", "banned", "locked", "suspend"].map((s) => (
                     <button
                       key={s}
                       onClick={() => setStatusForm({ ...statusForm, status: s })}
                       className={`py-3 px-4 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${statusForm.status === s ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-muted hover:text-secondary hover:border-slate-300'}`}
                     >
                       {s}
                     </button>
                   ))}
                </div>
             </div>

             <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Justification Reason</label>
                <textarea
                  className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-xs font-bold placeholder:text-gray-300 resize-none h-24"
                  placeholder="e.g. Terms of Service violation - Section 4.2"
                  value={statusForm.reason}
                  onChange={(e) => setStatusForm({ ...statusForm, reason: e.target.value })}
                />
             </div>
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <button
              onClick={() => handleUpdateUser(statusModal.user_id, statusForm)}
              disabled={saving || !statusForm.status || !statusForm.reason}
              className="w-full py-5 bg-secondary text-white font-black text-[10px] uppercase tracking-[0.2em] rounded-xl hover:bg-black transition-all shadow-xl disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {saving ? "Executing..." : "Apply Protocol"}
            </button>
            <button onClick={() => setStatusModal(null)} className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold text-[10px] uppercase tracking-widest rounded-lg hover:bg-slate-100 transition-all">
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* PURGE PROTOCOL MODAL */}
      <Modal isOpen={!!deleteUserId} onClose={() => setDeleteUserId(null)} title="Destructive Action">
        <div className="text-center p-8 space-y-8">
          <div className="w-20 h-20 bg-danger text-white rounded-lg flex items-center justify-center mx-auto border border-danger/20">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-secondary dark:text-white capitalize tracking-tight">Permanent Erasure</h4>
            <p className="text-[11px] text-muted font-bold capitalize tracking-[0.05em] mt-3 leading-relaxed max-w-[280px] mx-auto">
              Warning: This will permanently delete all data linked to this identity. This action is not reversible.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleDeleteUser} disabled={saving}
              className="w-full py-4 bg-secondary text-white font-bold text-[10px] capitalize tracking-[0.1em] rounded-lg hover:bg-black transition-all flex items-center justify-center gap-3"
            >
               {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Confirm Erasure"}
            </button>
            <button onClick={() => setDeleteUserId(null)} className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold text-[10px] capitalize tracking-[0.1em] rounded-lg hover:bg-slate-100 transition-all">
              Cancel Purge
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserControl;
