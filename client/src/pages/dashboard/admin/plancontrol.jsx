import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import api from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import Modal from "../../../components/Modal";
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  CreditCard,
  Zap,
  Star,
  Crown,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Image,
  User,
  Layout,
  Layers,
  Activity,
} from "lucide-react";

const EMPTY_PLAN = {
  name: "",
  description: "",
  price_monthly: "",
  price_quarterly: "",
  price_yearly: "",
  features: [],
  discount_percent: 0,
  status: "active",
  plan_limits: {
    max_shortness_links: 5,
    max_products: 5,
    max_affiliate_links: 10,
    profile_ads_space: false
  }
};

const PlanIcon = ({ name }) => {
  const n = name?.toLowerCase() || "";
  if (n.includes("advance") || n.includes("enterprise"))
    return <Crown className="w-5 h-5 text-amber-500" />;
  if (n.includes("pro") || n.includes("premium"))
    return <Star className="w-5 h-5 text-blue-500" />;
  return <Zap className="w-5 h-5 text-slate-400" />;
};

const PlanForm = ({ data, onChange, onSubmit, onCancel, saving, title }) => {
  const [featureInput, setFeatureInput] = useState("");
  const [activeFormTab, setActiveFormTab] = useState("identity"); // identity, pricing, features, limits

  const addFeature = () => {
    if (featureInput.trim()) {
      onChange((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput("");
    }
  };

  const removeFeature = (i) =>
    onChange((prev) => ({
      ...prev,
      features: prev.features.filter((_, idx) => idx !== i),
    }));

  const NavButton = ({ id, icon: Icon, label }) => (
    <button
      type="button"
      onClick={() => setActiveFormTab(id)}
      className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
        activeFormTab === id 
          ? "bg-primary text-white shadow-lg shadow-primary/20 scale-105" 
          : "text-muted hover:bg-slate-50 dark:hover:bg-slate-800"
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-10 min-h-[500px]">
      {/* Sidebar Navigation */}
      <div className="lg:w-64 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-3 lg:gap-3 shrink-0">
        <NavButton id="identity" icon={Layout} label="Information" />
        <NavButton id="pricing" icon={CreditCard} label="Pricing" />
        <NavButton id="features" icon={Layers} label="Features" />
        <NavButton id="limits" icon={Activity} label="Limits" />
      </div>

      <div className="lg:hidden h-px bg-slate-100 dark:bg-white/5 my-4" />

      {/* Main Form Content */}
      <div className="flex-1 bg-slate-50/30 dark:bg-slate-900/20 rounded-2xl p-2 lg:p-6 border border-slate-100 dark:border-white/5 animate-fade-in">
        {activeFormTab === "identity" && (
          <div className="space-y-8 animate-slide-up">
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                <Layout className="w-3.5 h-3.5" /> Plan Name *
              </label>
              <input
                type="text"
                required
                value={data.name}
                placeholder="e.g. Premium Edge"
                className="w-full px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-bold transition-all text-sm shadow-sm"
                onChange={(e) => onChange((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                <Image className="w-3.5 h-3.5" /> Plan Status
              </label>
              <div className="grid grid-cols-2 gap-4">
                {["active", "inactive"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, status: s }))}
                    className={`py-4 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all ${
                      data.status === s 
                        ? "bg-primary/5 border-primary text-primary" 
                        : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-muted"
                    }`}
                  >
                    {s === "active" ? "Active" : "Inactive"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" /> Description
              </label>
              <textarea
                rows="4"
                value={data.description || ""}
                placeholder="Technical overview for administrative logs..."
                className="w-full px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-medium resize-none transition-all text-sm shadow-sm"
                onChange={(e) => onChange((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
          </div>
        )}

        {activeFormTab === "pricing" && (
          <div className="space-y-10 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { key: "price_monthly", label: "Monthly रु", icon: Clock },
                { key: "price_quarterly", label: "Quarterly रु", icon: Layers },
                { key: "price_yearly", label: "Yearly रु", icon: Crown },
              ].map((f) => (
                <div key={f.key} className="space-y-3">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-[0.1em] flex items-center gap-2">
                    <f.icon className="w-3.5 h-3.5" /> {f.label}
                  </label>
                  <input
                    type="number"
                    value={data[f.key] || ""}
                    className="w-full px-5 py-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-extrabold transition-all text-sm shadow-sm"
                    onChange={(e) => onChange((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <div className="p-8 rounded-2xl bg-primary/5 border border-primary/10 space-y-4">
              <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" /> Yearly Discount (%)
              </label>
              <p className="text-[10px] text-muted font-medium leading-relaxed mb-4">
                Applied as a strategic discount for annual commitments.
              </p>
              <input
                type="number"
                min="0"
                max="100"
                value={data.discount_percent || 0}
                className="w-full max-w-[200px] px-6 py-4 rounded-xl bg-white dark:bg-slate-800 border border-primary/20 outline-none focus:border-primary font-extrabold transition-all text-sm shadow-sm text-primary"
                onChange={(e) => onChange((p) => ({ ...p, discount_percent: e.target.value }))}
              />
            </div>
          </div>
        )}

        {activeFormTab === "features" && (
          <div className="space-y-8 animate-slide-up">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="e.g. Full API Access"
                className="flex-1 px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-bold transition-all text-sm shadow-sm"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
              />
              <button
                type="button"
                onClick={addFeature}
                className="px-6 bg-primary text-white rounded-xl hover:brightness-110 transition-all flex items-center gap-2 font-bold text-xs uppercase tracking-widest"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="max-h-[300px] overflow-y-auto pr-2 space-y-3">
              {data.features.length === 0 ? (
                <div className="py-20 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
                  <p className="text-xs text-muted font-bold uppercase tracking-widest">
                    No features added yet.
                  </p>
                </div>
              ) : (
                data.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-4 bg-white dark:bg-slate-800 px-6 py-4 rounded-xl border border-slate-50 dark:border-slate-700 shadow-sm animate-fade-in">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-secondary dark:text-white flex-1">{f}</span>
                    <button type="button" onClick={() => removeFeature(i)} className="p-2 text-slate-300 hover:text-danger hover:bg-danger/5 rounded-lg transition-all">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeFormTab === "limits" && (
          <div className="space-y-10 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5" /> Max Shortlinks
                </label>
                <input
                  type="number"
                  value={data.plan_limits?.max_shortness_links || 0}
                  className="w-full px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-extrabold transition-all text-sm shadow-sm"
                  onChange={(e) => onChange((p) => ({ ...p, plan_limits: { ...p.plan_limits, max_shortness_links: parseInt(e.target.value) || 0 } }))}
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5" /> Max Direct Products
                </label>
                <input
                  type="number"
                  value={data.plan_limits?.max_products || 0}
                  className="w-full px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-extrabold transition-all text-sm shadow-sm"
                  onChange={(e) => onChange((p) => ({ ...p, plan_limits: { ...p.plan_limits, max_products: parseInt(e.target.value) || 0 } }))}
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5" /> Max Affiliate Links
                </label>
                <input
                  type="number"
                  value={data.plan_limits?.max_affiliate_links || 0}
                  className="w-full px-6 py-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 outline-none focus:border-primary font-extrabold transition-all text-sm shadow-sm"
                  onChange={(e) => onChange((p) => ({ ...p, plan_limits: { ...p.plan_limits, max_affiliate_links: parseInt(e.target.value) || 0 } }))}
                />
              </div>
            </div>
            
            <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-extrabold text-secondary dark:text-white uppercase tracking-widest mb-1">Profile Ad Space</h4>
                  <p className="text-xs text-muted font-medium">Show advertisement banners on this user's public profile.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onChange((p) => ({ ...p, plan_limits: { ...p.plan_limits, profile_ads_space: !p.plan_limits?.profile_ads_space } }))}
                  className={`w-14 h-7 rounded-full transition-all relative ${data.plan_limits?.profile_ads_space ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${data.plan_limits?.profile_ads_space ? 'right-1' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Global Action Footer inside Content Area */}
        <div className="flex gap-4 pt-10 mt-10 border-t border-slate-100 dark:border-white/5">
          <button
            type="button"
            onClick={onSubmit}
            disabled={saving}
            className="flex-[2] py-4 bg-primary text-white font-extrabold rounded-xl shadow-xl shadow-primary/10 hover:brightness-110 active:scale-95 transition-all text-xs uppercase tracking-widest"
          >
            {saving ? "Saving..." : (title === "Consolidate Model" ? "Create Plan" : "Save Changes")}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-xl hover:bg-slate-100 transition-all text-xs uppercase tracking-widest"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

const PlanControl = () => {
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("plans");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [deletePlanId, setDeletePlanId] = useState(null);

  const [newPlan, setNewPlan] = useState(EMPTY_PLAN);
  const [editData, setEditData] = useState(EMPTY_PLAN);

  const [expandedRequest, setExpandedRequest] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [plansRes, reqRes] = await Promise.all([
        api.get("/api/subscriptions/plans"),
        api.get("/api/auth/admin/subscriptions/requests"),
      ]);
      if (plansRes.data.success) setPlans(plansRes.data.data || []);
      if (reqRes.data.success) setRequests(reqRes.data.data || []);
    } catch (e) {
      console.error(e);
      setPlans([]);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const safeFeatures = (features) => {
    if (Array.isArray(features)) return features;
    try {
      return JSON.parse(features || "[]");
    } catch {
      return [];
    }
  };

  const handleCreate = async () => {
    if (!newPlan.name || newPlan.price_monthly === "" || newPlan.price_yearly === "")
      return toast.error("Essential parameters (Name and Prices) missing.");
    setSaving(true);
    try {
      const res = await api.post("/api/auth/admin/subscriptions/plans", {
        ...newPlan,
        name: sanitizeInputStandard(newPlan.name),
        description: sanitizeInputStandard(newPlan.description),
        features: newPlan.features.map((f) => sanitizeInputStandard(f)),
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setIsCreateOpen(false);
        setNewPlan(EMPTY_PLAN);
        fetchAll();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Creation failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (plan) => {
    let parsedLimits = {};
    try {
      parsedLimits = typeof plan.plan_limits === 'string' 
        ? JSON.parse(plan.plan_limits) 
        : (plan.plan_limits || {});
      
      // Map old keys if they exist in DB
      if (parsedLimits.max_links && !parsedLimits.max_shortness_links) {
        parsedLimits.max_shortness_links = parsedLimits.max_links;
      }
    } catch (e) {
      console.error("Limits parse error", e);
    }

    setEditPlan(plan.plan_id);
    setEditData({
      name: plan.name || "",
      description: plan.description || "",
      price_monthly: plan.price_monthly || "",
      price_quarterly: plan.price_quarterly || "",
      price_yearly: plan.price_yearly || "",
      features: safeFeatures(plan.features),
      discount_percent: plan.discount_percent || 0,
      status: plan.status || "active",
      plan_limits: {
        max_shortness_links: parsedLimits.max_shortness_links || 5,
        max_products: parsedLimits.max_products || 5,
        max_affiliate_links: parsedLimits.max_affiliate_links || 10,
        profile_ads_space: !!parsedLimits.profile_ads_space,
      },
    });
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const res = await api.put(
        `/api/auth/admin/subscriptions/plans/${editPlan}`,
        {
          ...editData,
          name: sanitizeInputStandard(editData.name),
          description: sanitizeInputStandard(editData.description),
          features: editData.features.map((f) => sanitizeInputStandard(f)),
        },
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setEditPlan(null);
        fetchAll();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Sync failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await api.delete(
        `/api/auth/admin/subscriptions/plans/${deletePlanId}`,
      );
      if (res.data.success) {
        toast.success(res.data.message);
        setDeletePlanId(null);
        fetchAll();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Purge failed");
    } finally {
      setSaving(false);
    }
  };

  const handleApproveRequest = async (id, status) => {
    setSaving(true);
    try {
      const res = await api.patch(
        `/api/auth/admin/subscriptions/requests/${id}`,
        { status },
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchAll();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Update failed");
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
            <h1 className="text-xl font-bold tracking-tight text-secondary dark:text-white capitalize">
              Revenue Control
            </h1>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em] border border-primary/20">
              Operations
            </span>
          </div>
          <p className="text-muted text-[10px] font-bold capitalize tracking-[0.1em]">
            Architect pricing tiers and audit subscription lifecycle.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex flex-1 md:flex-none bg-white dark:bg-card-dark rounded-lg p-1 border border-slate-100 dark:border-border-dark">
            <button
              onClick={() => setActiveTab("plans")}
              className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] transition-all whitespace-nowrap ${activeTab === "plans" ? "bg-primary text-white" : "text-muted hover:text-secondary"}`}
            >
              Plans
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={`flex-1 md:flex-none px-4 lg:px-6 py-2 rounded-lg text-[9px] font-bold capitalize tracking-[0.1em] transition-all relative whitespace-nowrap ${activeTab === "requests" ? "bg-primary text-white" : "text-muted hover:text-secondary"}`}
            >
              Requests
              {requests.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-danger text-white text-[8px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-card-dark">
                  {requests.length}
                </span>
              )}
            </button>
          </div>
          {activeTab === "plans" && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center gap-2 bg-primary text-white px-4 md:px-6 py-1 rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all text-[9px] capitalize tracking-[0.1em] h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" /> <span className="hidden sm:inline">New Model</span><span className="sm:hidden">New</span>
            </button>
          )}
        </div>
      </div>

      {/* PLANS TAB */}
      {activeTab === "plans" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full py-32 text-center">
              <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6" />
              <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                Acquiring model data...
              </p>
            </div>
          ) : plans.length === 0 ? (
            <div className="col-span-full py-32 text-center bg-white dark:bg-card-dark rounded-xl border border-slate-100 dark:border-border-dark">
              <CreditCard className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
              <p className="text-secondary dark:text-white font-bold capitalize tracking-[0.1em] text-[10px]">
                No infrastructure models detected.
              </p>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="mt-8 px-8 py-3 bg-primary text-white font-bold rounded-lg text-[10px] capitalize tracking-[0.1em] hover:brightness-110 transition-all"
              >
                Initialize Architecture
              </button>
            </div>
          ) : (
            plans.map((plan) => (
              <div
                key={plan.plan_id}
                className="bg-white dark:bg-card-dark rounded-lg border border-slate-100 dark:border-border-dark hover:border-primary/20 transition-all duration-300 group flex flex-col relative overflow-hidden"
              >
                {/* Plan Header */}
                <div className="p-8 border-b border-slate-50 dark:border-border-dark flex items-center justify-between bg-slate-50/10 dark:bg-border-dark/5">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center relative">
                      <PlanIcon name={plan.name} />
                    </div>
                    <div>
                      <h3 className="font-bold text-secondary dark:text-white text-base capitalize tracking-tight">
                        {plan.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${plan.status === "active" ? "bg-success" : "bg-slate-300"}`}
                        />
                        <span className="text-[9px] font-bold capitalize tracking-[0.1em] text-muted">
                          {plan.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => startEdit(plan)}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 text-slate-400 hover:text-primary flex items-center justify-center border border-slate-100 dark:border-slate-800 transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletePlanId(plan.plan_id)}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 text-slate-400 hover:text-danger flex items-center justify-center border border-slate-100 dark:border-slate-800 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Pricing */}
                <div className="p-8 flex-1 space-y-8">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold text-muted">रु</span>
                      <span className="text-4xl font-bold text-secondary dark:text-white tracking-tighter">
                        {Number(plan.price_monthly).toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-muted capitalize tracking-[0.1em] ml-1">
                        / Month
                      </span>
                    </div>
                    {plan.price_yearly && (
                      <p className="text-[10px] text-primary font-bold capitalize tracking-[0.1em] mt-2">
                        रु {Number(plan.price_yearly).toLocaleString()}{" "}
                        Consolidated Yearly
                      </p>
                    )}
                    {plan.discount_percent > 0 && (
                      <span className="inline-block mt-4 px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[8px] font-bold capitalize tracking-[0.2em] rounded-lg border border-amber-500/20">
                        -{plan.discount_percent}% Yield Incentive
                      </span>
                    )}
                  </div>

                  {plan.description && (
                    <p className="text-xs text-muted font-medium leading-relaxed italic border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      {plan.description}
                    </p>
                  )}

                  <ul className="space-y-4 pt-4 border-t border-slate-50 dark:border-border-dark">
                    {safeFeatures(plan.features)
                      .slice(0, 5)
                      .map((f, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                          <span className="text-[11px] font-bold text-secondary dark:text-white capitalize tracking-tight opacity-70">
                            {f}
                          </span>
                        </li>
                      ))}
                    {safeFeatures(plan.features).length > 5 && (
                      <li className="text-[9px] text-muted font-bold capitalize tracking-[0.1em] pt-2 flex items-center gap-2">
                        <Layers className="w-3 h-3 opacity-30" /> +
                        {safeFeatures(plan.features).length - 5} Extended Nodes
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* REQUESTS TAB */}
      {activeTab === "requests" && (
        <div className="space-y-6">
          {loading ? (
            <div className="py-32 text-center">
              <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-6" />
              <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                Auditing request mesh...
              </p>
            </div>
          ) : requests.length === 0 ? (
            <div className="py-32 text-center bg-white dark:bg-card-dark rounded-xl border border-slate-100 dark:border-border-dark">
              <CheckCircle className="w-16 h-16 text-slate-100 dark:text-slate-800 mx-auto mb-6" />
              <p className="text-secondary dark:text-white font-bold capitalize tracking-[0.1em] text-[10px]">
                All network requests cleared.
              </p>
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.request_id}
                className="bg-white dark:bg-card-dark rounded-lg border border-slate-100 dark:border-border-dark overflow-hidden transition-all duration-300"
              >
                <div
                  className="flex flex-col md:flex-row md:items-center justify-between p-8 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors gap-6"
                  onClick={() =>
                    setExpandedRequest(
                      expandedRequest === req.request_id
                        ? null
                        : req.request_id,
                    )
                  }
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between flex-1">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-border-dark flex items-center justify-center overflow-hidden shrink-0">
                        {req.profile_pic ? (
                          <img
                            src={req.profile_pic.startsWith('http') ? req.profile_pic : `${import.meta.env.VITE_BACKEND_URL}${req.profile_pic}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-6 h-6 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-secondary dark:text-white text-sm sm:text-base truncate">
                          @{req.username}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Activity className="w-3 h-3 text-primary opacity-50" />
                          <span className="text-[9px] sm:text-[10px] text-muted font-bold capitalize tracking-[0.1em] truncate">
                            {req.email}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 sm:gap-8 justify-between w-full sm:w-auto mt-2 sm:mt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-[9px] font-bold text-muted capitalize tracking-[0.1em] mb-0.5">
                          Architecture
                        </p>
                        <p className="font-bold text-secondary dark:text-white text-xs sm:text-sm capitalize">
                          {req.plan_name}
                        </p>
                      </div>
                      <div className="text-right hidden xs:block">
                        <p className="text-[9px] font-bold text-muted capitalize tracking-[0.1em] mb-0.5">
                          Transaction
                        </p>
                        <p className="font-bold text-primary text-xs sm:text-sm capitalize">
                          Rs. {Number(req.amount_paid).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 sm:px-4 py-1.5 bg-amber-500/10 text-amber-500 text-[8px] font-bold capitalize tracking-[0.2em] rounded border border-amber-500/10 whitespace-nowrap">
                          Audit Pending
                        </span>
                        {expandedRequest === req.request_id ? (
                          <ChevronUp className="w-4 h-4 text-slate-300 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {expandedRequest === req.request_id && (
                  <div className="border-t border-slate-50 dark:border-border-dark p-8 space-y-10 animate-fade-in bg-slate-50/20 dark:bg-slate-900/10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <p className="text-[10px] font-bold text-muted capitalize tracking-[0.2em] flex items-center gap-3">
                          <Image className="w-4 h-4 opacity-30" /> Verification
                          Asset
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                          {(() => {
                            try {
                              const images = typeof req.payment_proof_images === "string" 
                                ? JSON.parse(req.payment_proof_images) 
                                : (req.payment_proof_images || []);
                              
                              if (images.length === 0) {
                                return (
                                  <div className="col-span-2 py-10 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-lg">
                                    <Layout className="w-10 h-10 opacity-10" />
                                  </div>
                                );
                              }

                              return images.map((img, i) => (
                                <div key={i} className="relative group rounded-lg overflow-hidden border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm aspect-video h-[120px]">
                                   <img
                                    src={`${import.meta.env.VITE_BACKEND_URL}${img}`}
                                    alt={`Proof ${i + 1}`}
                                    className="w-full h-full object-cover cursor-zoom-in hover:scale-110 transition-transform duration-500"
                                    onClick={() => window.open(`${import.meta.env.VITE_BACKEND_URL}${img}`, '_blank')}
                                  />
                                </div>
                              ));
                            } catch (e) {
                              return <p className="text-[10px] text-danger">Invalid Image Payload</p>;
                            }
                          })()}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 h-fit">
                        {[
                          { label: "Selected Model", val: req.plan_name },
                          { label: "Billing Cycle", val: req.billing_cycle },
                          { label: "Submission ID", val: `#${req.request_id}` },
                          {
                            label: "Auth Date",
                            val: new Date(req.created_at).toLocaleDateString(),
                          },
                        ].map((box, i) => (
                          <div
                            key={i}
                            className="p-6 bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-lg"
                          >
                            <p className="text-[9px] font-bold text-muted capitalize tracking-[0.1em] mb-2">
                              {box.label}
                            </p>
                            <p className="font-bold text-secondary dark:text-white text-xs capitalize">
                              {box.val}
                            </p>
                          </div>
                        ))}
                        <div className="col-span-2 flex gap-4 mt-4">
                          <button
                            disabled={saving}
                            onClick={() =>
                              handleApproveRequest(req.request_id, "approved")
                            }
                            className="flex-1 py-4 bg-emerald-500 text-white font-bold rounded-lg hover:brightness-110 transition-all flex items-center justify-center gap-3 text-[10px] capitalize tracking-[0.1em]"
                          >
                            Confirm Activation
                          </button>
                          <button
                            disabled={saving}
                            onClick={() =>
                              handleApproveRequest(req.request_id, "rejected")
                            }
                            className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-danger font-bold rounded-lg border border-slate-100 dark:border-slate-700 hover:bg-danger hover:text-white transition-all flex items-center justify-center gap-3 text-[10px] capitalize tracking-[0.1em]"
                          >
                            Reject Request
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* CREATE PLAN MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New Plan"
        maxWidth="max-w-4xl"
      >
        <PlanForm
          data={newPlan}
          onChange={setNewPlan}
          onSubmit={handleCreate}
          onCancel={() => setIsCreateOpen(false)}
          saving={saving}
          title="Consolidate Model"
        />
      </Modal>

      {/* EDIT PLAN MODAL */}
      <Modal
        isOpen={!!editPlan}
        onClose={() => setEditPlan(null)}
        title="Edit Plan"
        maxWidth="max-w-4xl"
      >
        <PlanForm
          data={editData}
          onChange={setEditData}
          onSubmit={handleUpdate}
          onCancel={() => setEditPlan(null)}
          saving={saving}
          title="Update Model"
        />
      </Modal>

      {/* DELETE CONFIRM MODAL */}
      <Modal
        isOpen={!!deletePlanId}
        onClose={() => setDeletePlanId(null)}
        title="Delete Plan"
      >
        <div className="text-center p-8 space-y-10">
          <div className="w-20 h-20 bg-danger/5 text-danger rounded-lg flex items-center justify-center mx-auto border border-danger/10">
            <Trash2 className="w-10 h-10" />
          </div>
          <div>
            <h4 className="text-xl font-bold text-secondary dark:text-white capitalize tracking-tight">
              Delete Plan
            </h4>
            <p className="text-xs text-muted font-bold capitalize mt-3 leading-relaxed max-w-[300px] mx-auto">
              This will permanently delete the plan. Active subscribers will
              keep their plan until it expires.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleDelete}
              disabled={saving}
              className="w-full py-4 bg-danger text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-xs uppercase tracking-widest"
            >
              Delete Plan
            </button>
            <button
              onClick={() => setDeletePlanId(null)}
              className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-xs uppercase tracking-widest"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PlanControl;
