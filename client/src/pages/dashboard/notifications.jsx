import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import api from "../../config/axios_config";
import {
  Bell,
  Trash2,
  CheckCheck,
  RefreshCw,
  ShieldAlert,
  User,
  ShoppingBag,
  Star,
  Info,
  Calendar,
  History,
} from "lucide-react";
import LoadingScreen from "../../components/LoadingScreen";

const TYPE_CONFIG = {
  security: {
    icon: <ShieldAlert className="w-5 h-5" />,
    color: "text-red-500 bg-red-50 dark:bg-red-900/20",
  },
  profile: {
    icon: <User className="w-5 h-5" />,
    color: "text-blue-500 bg-blue-50 dark:bg-blue-900/20",
  },
  order: {
    icon: <ShoppingBag className="w-5 h-5" />,
    color: "text-purple-500 bg-purple-50 dark:bg-purple-900/20",
  },
  promo: {
    icon: <Star className="w-5 h-5" />,
    color: "text-amber-500 bg-amber-50 dark:bg-amber-900/20",
  },
  default: {
    icon: <Info className="w-5 h-5" />,
    color: "text-slate-400 bg-slate-50 dark:bg-slate-800",
  },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [saving, setSaving] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/auth/notifications", {
        params: { page, limit: 15 },
      });
      if (res.data.success) {
        setNotifications(res.data.data);
        setTotalPages(res.data.totalPages);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markSeen = async (id) => {
    try {
      await api.patch(`/api/auth/notifications/${id}/seen`);
      setNotifications((prev) =>
        prev.map((n) =>
          n.notification_id === id ? { ...n, is_seen: true } : n,
        ),
      );
    } catch (e) {
      console.error(e);
    }
  };

  const markAllRead = async () => {
    setSaving(true);
    try {
      await api.patch("/api/auth/notifications/mark-all-read");
      toast.success("All notifications marked as read");
      fetchNotifications();
    } catch (e) {
      toast.error("Failed to update notifications");
    } finally {
      setSaving(false);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/api/auth/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.notification_id !== id));
      toast.success("Notification deleted");
    } catch (e) {
      toast.error("Deletion failed");
    }
  };

  const deleteAll = async () => {
    setSaving(true);
    try {
      await api.delete("/api/auth/notification");
      toast.success("All notifications deleted");
      setNotifications([]);
    } catch (e) {
      toast.error("Failed to delete all");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in px-4 md:px-0 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <Bell className="w-6 h-6 text-primary" />
              Notifications
            </h1>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em] border border-primary/20">
              Activity
            </span>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Stay updated with your latest account activity and alerts.
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-4">
            <button
              onClick={markAllRead}
              disabled={saving}
              className="px-5 py-2.5 bg-white dark:bg-card-dark text-secondary dark:text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg border border-slate-100 dark:border-border-dark hover:bg-slate-50 transition-all flex items-center gap-2"
            >
              <CheckCheck className="w-4 h-4" /> 
              Mark Seen
            </button>
            <button
              onClick={deleteAll}
              disabled={saving}
              className="px-5 py-2.5 bg-danger text-white text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg hover:brightness-110 transition-all flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> 
              Delete All
            </button>
          </div>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="py-24 text-center bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <History className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
          <p className="text-muted font-bold capitalize tracking-[0.1em] text-[10px]">
            No notifications found at the moment.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.default;
            return (
              <div
                key={n.notification_id}
                className={`flex items-start gap-6 p-8 rounded-2xl border transition-all group cursor-pointer relative overflow-hidden ${
                  n.is_seen
                    ? "bg-white dark:bg-card-dark border-slate-100 dark:border-border-dark"
                    : "bg-slate-50 dark:bg-slate-800/40 border-primary/20"
                } hover:border-primary/40 hover:scale-[1.01]`}
                onClick={() => !n.is_seen && markSeen(n.notification_id)}
              >
                {!n.is_seen && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                )}

                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 border border-current/10 ${cfg.color}`}
                >
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                    <h4 className="font-bold text-secondary dark:text-white text-base tracking-tight capitalize">
                      {n.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                      <Calendar className="w-3.5 h-3.5 opacity-30" />{" "}
                      {new Date(n.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <p className="text-sm text-muted font-medium leading-relaxed max-w-3xl">
                    {n.description}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(n.notification_id);
                  }}
                  className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-300 hover:bg-danger hover:text-white transition-all opacity-0 group-hover:opacity-100 flex-shrink-0 border border-slate-100 dark:border-border-dark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modern Compact Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white dark:bg-card-dark px-10 py-6 rounded-2xl border border-slate-100 dark:border-border-dark shadow-sm">
          <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
            Page {page} / {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-muted hover:bg-primary hover:text-white transition-all disabled:opacity-30 border border-slate-100 dark:border-border-dark"
            >
              <Trash2 className="w-4 h-4 rotate-180" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-muted hover:bg-primary hover:text-white transition-all disabled:opacity-30 border border-slate-100 dark:border-border-dark"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
