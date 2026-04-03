import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../config/axios_config";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Shield,
  Zap,
  Crown,
  Sparkles,
  AlertCircle,
  ChevronDown,
  X,
} from "lucide-react";
import logo from "/icon_logo.png";
import { sanitizeInputStandard } from "../../utils/sanitize";
import Header from "../../components/header.jsx";

const SubscriptionPayment = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(location.state?.plan_id || null);
  const [billingCycle, setBillingCycle] = useState(location.state?.billingCycle || "yearly");
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Payment form data
  const [paymentMethod, setPaymentMethod] = useState(""); // esewa, khalti, bank_transfer
  const [paymentData, setPaymentData] = useState({
    contact_email: "",
    phoneNumber: "",
    paymentScreenshots: [],
    agreeTerms: false,
  });
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get("/api/subscriptions/plans");
        if (res.data.success) {
          const fetchedPlans = res.data.data.map(p => ({
            ...p,
            features: typeof p.features === 'string' ? JSON.parse(p.features) : (p.features || []),
            color: p.name === 'Pro' ? "from-primary to-primary-hover" : (p.name === 'Advance' ? "from-purple-500 to-purple-700" : "from-gray-500 to-gray-600"),
            icon: p.name === 'Pro' ? <Zap className="w-6 h-6" /> : (p.name === 'Advance' ? <Crown className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />),
            popular: p.name === 'Pro'
          }));
          setPlans(fetchedPlans);
          if (!selectedPlanId && fetchedPlans.length > 0) setSelectedPlanId(fetchedPlans[0].plan_id);
        }
      } catch (e) {
        toast.error("Cloud Matrix Failure: Pricing sync aborted.");
      }
    };
    fetchPlans();
  }, [selectedPlanId]);

  const currentPlan = plans.find(p => p.plan_id === selectedPlanId) || plans[0] || {};

  // Payment methods with QR codes
  const paymentMethods = {
    esewa: {
      name: "eSewa",
      qr: "https://via.placeholder.com/300x300/10B981/FFFFFF?text=eSewa+QR+Code",
      instructions: "Scan this QR code with your eSewa app or send payment to: 9840XXXXXX (Official Affiliate Nepal)",
      color: "from-green-500 to-green-600",
    },
    khalti: {
      name: "Khalti",
      qr: "https://via.placeholder.com/300x300/5F259F/FFFFFF?text=Khalti+QR+Code",
      instructions: "Scan this QR code with your Khalti app or send payment to: 9840XXXXXX (Official Affiliate Nepal)",
      color: "from-purple-500 to-purple-600",
    },
    bank_transfer: {
      name: "Bank Transfer",
      qr: "https://via.placeholder.com/300x300/3B82F6/FFFFFF?text=Bank+QR+Code",
      instructions: "Bank: Nabil Bank | Account: 001122334455 | Name: Affiliate Nepal Pvt. Ltd.",
      color: "from-blue-500 to-blue-600",
    },
  };

  const getPrice = () => {
    if (billingCycle === "monthly") return currentPlan.price_monthly || 0;
    if (billingCycle === "quarterly") return currentPlan.price_quarterly || 0;
    return currentPlan.price_yearly || 0;
  };

  const getBillingLabel = () => {
    if (billingCycle === "monthly") return "per month";
    if (billingCycle === "quarterly") return "per 3 months";
    return "per year";
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleScreenshotUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + paymentData.paymentScreenshots.length > 2) {
      return toast.error("Maximum 2 assets allowed for verification proof.");
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid visual asset.`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds the 5MB payload limit.`);
        return false;
      }
      return true;
    });

    setPaymentData(prev => ({ ...prev, paymentScreenshots: [...prev.paymentScreenshots, ...validFiles] }));

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setPreviews(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeScreenshot = (index) => {
    setPaymentData(prev => ({
      ...prev,
      paymentScreenshots: prev.paymentScreenshots.filter((_, i) => i !== index)
    }));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!paymentMethod) return toast.error("Deployment stopped: Select payment method.");
    if (!paymentData.agreeTerms) return toast.error("Agreement required: Accept terms.");
    if (paymentData.paymentScreenshots.length === 0) return toast.error("Verification missing: Upload payment proof.");

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("plan_id", selectedPlanId);
      formData.append("billing_cycle", billingCycle);
      formData.append("amount_paid", getPrice());
      formData.append("payment_method", paymentMethod);
      formData.append("contact_email", paymentData.contact_email);
      paymentData.paymentScreenshots.forEach(file => formData.append("payment_proofs", file));

      const res = await api.post("/api/auth/subscriptions/purchase", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setShowPaymentModal(true);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Purchase synchronization failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light via-white to-back-light dark:from-background-dark dark:via-card-dark dark:to-primary/10">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-text-light dark:text-text-dark mb-3 uppercase tracking-tighter">
            Acquire Pro{" "}
            <span className="text-primary italic">
              Status.
            </span>
          </h1>
          <p className="text-sm md:text-base text-muted font-medium uppercase tracking-[0.2em]">
            Secure Verification Pipeline Active
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white dark:bg-card-dark rounded-2xl p-6 md:p-8 shadow-soft border border-border-light/20 dark:border-border-dark/20">
                <h2 className="text-sm font-bold text-text-light dark:text-text-dark mb-6 flex items-center gap-3 uppercase tracking-widest">
                  <Shield className="w-5 h-5 text-primary" />
                  Plan Configuration
                </h2>

                <div className="grid sm:grid-cols-3 gap-3 mb-6">
                  {plans.map((p) => (
                    <button
                      key={p.plan_id}
                      type="button"
                      onClick={() => setSelectedPlanId(p.plan_id)}
                      className={`p-4 rounded-xl border-2 transition-all text-left relative overflow-hidden ${
                        selectedPlanId === p.plan_id
                          ? "border-primary shadow-lg scale-105"
                          : "border-border-light dark:border-border-dark hover:border-primary/50"
                      }`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${p.color} opacity-5`}></div>
                      <div className="relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-text-light dark:text-text-dark text-xs uppercase tracking-wider">
                            {p.name}
                          </span>
                          {p.popular && (
                            <span className="text-[8px] font-bold bg-primary text-white px-2 py-0.5 rounded-full uppercase">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted font-medium">
                          Tier Resources Active
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-text-light dark:text-text-dark uppercase tracking-widest">
                    Billing Environment
                  </label>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {["monthly", "quarterly", "yearly"].map((cycle) => (
                      <button
                        key={cycle}
                        type="button"
                        onClick={() => setBillingCycle(cycle)}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          billingCycle === cycle
                            ? "border-primary bg-primary/5 dark:bg-primary/10"
                            : "border-border-light dark:border-border-dark hover:border-primary/50"
                        }`}
                      >
                        <div className="font-bold text-text-light dark:text-text-dark text-[10px] uppercase tracking-widest">
                          {cycle === 'quarterly' ? '3 Months' : cycle}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-card-dark rounded-2xl p-6 md:p-8 shadow-soft border border-border-light/20 dark:border-border-dark/20">
                <h2 className="text-sm font-bold text-text-light dark:text-text-dark mb-6 flex items-center gap-3 uppercase tracking-widest">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Payment Channel
                </h2>

                <div className="grid sm:grid-cols-3 gap-4 mb-6">
                  {Object.entries(paymentMethods).map(([key, method]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPaymentMethod(key)}
                      className={`p-4 rounded-xl border-2 transition-all relative overflow-hidden ${
                        paymentMethod === key
                          ? "border-primary shadow-lg scale-105"
                          : "border-border-light dark:border-border-dark hover:border-primary/50"
                      }`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${method.color} opacity-5`}></div>
                      <div className="relative text-center">
                        <div className={`w-10 h-10 mx-auto mb-3 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center text-white`}>
                           {key === 'bank_transfer' ? <CreditCard className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                        </div>
                        <div className="font-bold text-text-light dark:text-text-dark text-[10px] uppercase tracking-widest">
                          {method.name}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {paymentMethod && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="bg-gradient-to-br from-back-light to-white dark:from-card-dark dark:to-primary/5 rounded-xl p-6 border border-primary/10">
                      <div className="text-center mb-6">
                        <h3 className="font-bold text-text-light dark:text-text-dark mb-1 uppercase text-xs tracking-widest">
                          Transmission Target
                        </h3>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-wider">
                          Amount: रु {getPrice().toLocaleString()}
                        </p>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl mx-auto w-fit shadow-xl border border-primary/10">
                        <img
                          src={paymentMethods[paymentMethod].qr}
                          alt="QR"
                          className="w-40 h-40 mx-auto grayscale hover:grayscale-0 transition-all border border-slate-100 dark:border-slate-800"
                        />
                      </div>

                      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <p className="text-[10px] text-secondary dark:text-text-dark text-center font-medium leading-relaxed">
                          {paymentMethods[paymentMethod].instructions}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-light dark:text-text-dark mb-2 uppercase tracking-widest">
                          Contact Response Email *
                        </label>
                        <input
                          type="email"
                          name="contact_email"
                          value={paymentData.contact_email}
                          onChange={handleInputChange}
                          placeholder="ops@affiliate-net.np"
                          required
                          className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-light dark:text-text-dark text-xs font-bold focus:ring-2 focus:ring-primary outline-none transition-all placeholder:opacity-30"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-text-light dark:text-text-dark mb-2 uppercase tracking-widest">
                          Payment Proof Verification (Max 2 Assets) *
                        </label>

                        <div className="grid grid-cols-2 gap-4">
                           {previews.map((src, i) => (
                             <div key={i} className="relative aspect-video border-2 border-primary/20 rounded-xl overflow-hidden group">
                                <img src={src} alt="proof" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => removeScreenshot(i)}
                                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                             </div>
                           ))}
                           
                           {previews.length < 2 && (
                             <label className="aspect-video cursor-pointer border-2 border-dashed border-border-light dark:border-border-dark rounded-xl flex flex-col items-center justify-center hover:border-primary transition-all">
                                <Zap className="w-6 h-6 text-primary/40 mb-2" />
                                <span className="text-[8px] font-bold text-muted uppercase">Upload Asset</span>
                                <input type="file" accept="image/*" multiple onChange={handleScreenshotUpload} className="hidden" />
                             </label>
                           )}
                        </div>

                        <div className="mt-4 flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                          <p className="text-[10px] text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
                            Ensure transaction ID and timestamp are visible in the assets.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-card-dark rounded-2xl p-6 md:p-8 shadow-soft border border-border-light/20 dark:border-border-dark/20 text-center">
                <label className="flex items-center justify-center gap-3 cursor-pointer mb-6">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={paymentData.agreeTerms}
                    onChange={handleInputChange}
                    className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span className="text-[10px] font-bold text-muted uppercase tracking-widest">
                    Confirm Compliance Protocol
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading || !paymentData.agreeTerms || !paymentMethod}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-[0.2em] shadow-lg hover:shadow-primary/20 hover:scale-[1.02] transition-all disabled:opacity-20"
                >
                  {isLoading ? "Processing Linkage..." : "Initialize Verification"}
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-card-dark rounded-2xl p-6 md:p-8 shadow-soft border border-border-light/20 dark:border-border-dark/20 sticky top-24">
              <h2 className="text-sm font-bold text-text-light dark:text-text-dark mb-6 uppercase tracking-widest">
                Payload Summary
              </h2>

              <div className={`bg-gradient-to-br ${currentPlan.color || "from-gray-500 to-gray-600"} text-white rounded-xl p-6 mb-6 shadow-xl`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {currentPlan.icon || <Sparkles className="w-5 h-5" />}
                    <span className="font-bold uppercase tracking-tighter text-lg">{currentPlan.name}</span>
                  </div>
                </div>
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-6 border-b border-white/20 pb-4">
                  Tier: {currentPlan.name} Implementation
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tighter">रु {getPrice().toLocaleString()}</span>
                  <span className="text-[8px] font-bold uppercase opacity-80 ml-2 tracking-widest">{getBillingLabel()}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-[10px] font-bold text-text-light dark:text-text-dark mb-4 uppercase tracking-[0.2em]">
                  Resource Capabilities:
                </h3>
                <ul className="space-y-3">
                  {currentPlan.features?.slice(0, 6).map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[10px] text-muted font-bold uppercase tracking-wider">
                      <Check className="w-3 h-3 text-primary mt-0.5" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 dark:border-border-dark pt-6 space-y-4">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Base Rate</span>
                    <span className="text-xs font-bold text-text-light dark:text-text-dark tracking-tighter">रु {getPrice().toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-border-dark">
                    <span className="text-[10px] font-bold text-secondary dark:text-white uppercase tracking-[0.3em]">Net Payload</span>
                    <span className="text-xl font-bold text-primary tracking-tighter">रु {getPrice().toLocaleString()}</span>
                 </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100 dark:border-border-dark space-y-4">
                <div className="flex items-center gap-3 text-[8px] font-bold text-muted uppercase tracking-widest">
                  <Shield className="w-3 h-3 text-primary" />
                  <span>Encrypted Transaction</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 w-full max-w-md shadow-[0_0_100px_rgba(0,0,0,0.5)] relative border border-white/5 text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
              <Check className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-text-light dark:text-text-dark mb-4 uppercase tracking-tighter">
              Transmission <span className="text-primary italic">Successful</span>
            </h2>
            <p className="text-xs text-muted font-medium leading-relaxed mb-10 uppercase tracking-widest">
              Administrative verification pipeline initialized. Activation confirmed within 24 standard cycles.
            </p>
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
            >
              Return to Control Panel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPayment;
