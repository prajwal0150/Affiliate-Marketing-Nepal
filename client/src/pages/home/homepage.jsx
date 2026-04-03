import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Link2,
  Store,
  BarChart3,
  MapPin,
  Check,
  ArrowRight,
  Zap,
  X,
  Shield,
  TrendingUp,
  Users,
  Globe,
  Sparkles,
} from "lucide-react";
import Header from "../../components/header";
import Newsletter from "../../components/newsletter";
import Footer from "../../components/footer";
import api, { API_URL } from "../../config/axios_config";

const LandingPage = () => {
  const [billingCycle, setBillingCycle] = useState("yearly"); // monthly, quarterly, yearly
  const [pricingPlans, setPricingPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get("/api/subscriptions/plans");
        console.log("PRICING_FETCH_INITIATED: Response Data ->", res.data); // DEBUG LOG
        
        if (res.data.success && res.data.data.length > 0) {
          const fetchedPlans = res.data.data.map(p => {
            console.log(`Processing Plan [${p.name}]: Features Type ->`, typeof p.features); // FEATURE DEBUG
            return {
              ...p,
              features: typeof p.features === 'string' ? JSON.parse(p.features) : (p.features || []),
              popular: p.name === 'Pro' || p.name === 'Popular',
              cta: p.name === 'Advance' ? "Contact Sales" : "Get Started Now"
            };
          });
          setPricingPlans(fetchedPlans);
        } else {
          console.warn("PRICING_FETCH_EMPTY: Backend returned success but no active plan models.");
          throw new Error("Empty plan data");
        }
      } catch (e) {
        console.error("Pricing sync failure:", e);
        // Fallback for demo/safety
        setPricingPlans([
          { name: "Free", price_monthly: 0, price_quarterly: 0, price_yearly: 0, features: ["10 Links", "5 Products"], popular: false, cta: "Start Free" },
          { name: "Pro", price_monthly: 999, price_quarterly: 2699, price_yearly: 10188, features: ["Unlimited Links", "Deep Analytics"], popular: true, cta: "Go Pro" },
          { name: "Advance", price_monthly: 2499, price_quarterly: 6749, price_yearly: 25491, features: ["Full API Access", "Account Manager"], popular: false, cta: "Contact Sales" }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const features = [
    {
      icon: <Link2 className="w-5 h-5" />,
      title: "Smart Link Shortener",
      description:
        "Transform messy affiliate URLs into professional, trust-building links optimized for social sharing.",
    },
    {
      icon: <Store className="w-5 h-5" />,
      title: "Personalized Storefront",
      description:
        "Your unique digital storefront to showcase filtered product collections in one beautiful link.",
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      title: "Deep Analytics",
      description:
        "Granular insights into clicks, referrers, and audience behavior to optimize your conversions.",
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      title: "Localized Ecosystem",
      description:
        "Deeply integrated with Daraz and CG Digital, solving the specific needs of the Nepali market.",
    },
  ];



  const getPrice = (plan) => {
    if (billingCycle === "monthly") return Number(plan.price_monthly || 0);
    if (billingCycle === "quarterly") return Number(plan.price_quarterly || 0);
    return Number(plan.price_yearly || 0);
  };

  const getBillingLabel = () => {
    if (billingCycle === "monthly") return "/mo";
    if (billingCycle === "quarterly") return "/quarter";
    return "/yr";
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background-dark font-sans selection:bg-primary/10 overflow-x-hidden">
      <Header scrollToSection={scrollToSection} />

      {/* --- HERO SECTION --- */}
      <section className="relative pt-20 pb-20 md:pt-28 md:pb-28 overflow-hidden">
        {/* Modern radial glow - fixed alignment */}
        <div className="absolute top-0 left-0 right-0 h-[800px] -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-[-10%] w-[60%] h-[600px] bg-primary/[0.03] blur-[120px] rounded-full" />
          <div className="absolute top-0 right-[-10%] w-[50%] h-[500px] bg-indigo-500/[0.02] dark:bg-primary/[0.02] blur-[100px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 dark:bg-slate-800 text-primary text-[10px] font-bold uppercase tracking-widest border border-slate-100 dark:border-slate-700 mb-8">
                <Sparkles className="w-3 h-3 text-primary" />
                <span>Next-Gen Affiliate Analytics</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-secondary dark:text-white leading-[1.1] tracking-tight mb-8 animate-on-scroll">
                Build a smarter <br className="hidden md:block" />
                Affiliate{" "}
                <span className="text-primary italic font-display">
                  Empire.
                </span>
              </h1>

              <p
                className="text-base md:text-lg text-muted/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-10 animate-on-scroll"
                style={{ transitionDelay: "100ms" }}
              >
                Stop guessing and start growing. Our platform gives you the
                professional tools to track, analyze, and scale your affiliate
                revenue with absolute precision.
              </p>

              <div
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-on-scroll"
                style={{ transitionDelay: "200ms" }}
              >
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-bold text-sm transition-all hover:bg-primary "
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => scrollToSection("features")}
                  className="inline-flex items-center justify-center gap-2 bg-white dark:bg-card-dark border border-slate-200 dark:border-border-dark text-secondary dark:text-white px-8 py-4 rounded-xl font-bold text-sm transition-all hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Explore Platform
                </button>
              </div>

              <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 opacity-40 grayscale filter">
                <span className="text-xs font-bold capitalize tracking-[0.2rem]">
                  Daraz
                </span>
                <span className="text-xs font-bold capitalize tracking-[0.2rem]">
                  KTM Mall
                </span>
                <span className="text-xs font-bold capitalize tracking-[0.2rem]">
                  Sastodeal
                </span>
              </div>
            </div>

            {/* Hero Visual - Reduced rounding */}
            <div
              className="flex-1 w-full max-w-xl mx-auto hidden lg:block relative scale-in-viewport"
              style={{ transitionDelay: "400ms" }}
            >
              <div className="relative bg-white dark:bg-slate-900 rounded-2xl p-2 shadow-xl border border-slate-100 dark:border-slate-800">
                <div className="bg-slate-50 dark:bg-background-dark h-[400px] rounded-xl overflow-hidden p-6">
                  <div className="flex items-end gap-3 h-full pt-10 px-2 opacity-50">
                    {[40, 70, 55, 90, 75, 85, 60, 80, 70].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-primary/10 rounded-t-lg"
                        style={{ height: `${h}%` }}
                      >
                        <div
                          className="w-full bg-primary/40 rounded-t-lg"
                          style={{ height: `${h / 1.5}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* Glass Element - Reduced rounding */}
              <div className="absolute -bottom-6 -left-6 bg-white/60 dark:bg-slate-800/40 backdrop-blur-xl p-6 rounded-xl border border-white/20 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-success/20 text-success rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted uppercase tracking-wider">
                      Conversion rate
                    </p>
                    <p className="text-xl font-bold text-secondary dark:text-white">
                      +24.8%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURES (NO BORDERS) --- */}
      <section
        id="features"
        className="py-24 relative bg-slate-50/50 dark:bg-secondary/5"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div className="max-w-xl animate-on-scroll">
              <h4 className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mb-4">
                The Infrastructure
              </h4>
              <h2 className="text-3xl md:text-5xl font-bold text-secondary dark:text-white tracking-tight leading-tight uppercase">
                Modern tools <br />
                for Modern Sales.
              </h2>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group animate-on-scroll"
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-8 transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-bold text-secondary dark:text-white mb-4 uppercase tracking-widest">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section
        id="how-it-works"
        className="py-24 bg-white dark:bg-background-dark"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div>
              <h2 className="text-3xl font-bold text-secondary dark:text-white mb-12 tracking-tight uppercase animate-on-scroll">
                Streamlined
                <br />
                Workflow.
              </h2>
              <div className="space-y-12">
                {[
                  {
                    step: "01",
                    title: "Centralize Your Links",
                    desc: "Aggregate affiliate URLs from Daraz, CG Digital, or anywhere else. Our engine normalizes those links for tracking.",
                    icon: <Link2 className="w-5 h-5" />,
                  },
                  {
                    step: "02",
                    title: "Personalize the Experience",
                    desc: "Customize how your links appear in your storefront. Add custom images and high-converting descriptions.",
                    icon: <Store className="w-5 h-5" />,
                  },
                  {
                    step: "03",
                    title: "Deploy & Optimize",
                    desc: "Inject your profile link into your social bios. Use real-time data to double down on what works.",
                    icon: <TrendingUp className="w-5 h-5" />,
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex gap-6 animate-on-scroll"
                    style={{ transitionDelay: `${idx * 150}ms` }}
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-primary border border-slate-100 dark:border-slate-800">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-secondary dark:text-white mb-2 uppercase tracking-widest">
                        {item.title}
                      </h4>
                      <p className="text-xs text-muted font-medium leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-secondary/20 rounded-2xl p-8 lg:p-12 relative overflow-hidden border border-slate-100 dark:border-white/5">
              <div className="relative z-10 space-y-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                  <div className="h-2 w-32 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm translate-x-8">
                  <div className="h-2 w-48 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm -translate-x-4">
                  <div className="h-2 w-24 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- PRICING SECTION --- */}
      <section id="pricing" className="py-32 bg-white dark:bg-background-dark">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16 animate-on-scroll">
            <h2 className="text-3xl font-bold text-secondary dark:text-white mb-8 tracking-tight uppercase">
              Simple Subscription.
            </h2>

            <div className="inline-flex items-center bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-border-dark">
              {["monthly", "quarterly", "yearly"].map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => setBillingCycle(cycle)}
                  className={`px-8 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                    billingCycle === cycle
                      ? "bg-primary text-white shadow-md"
                      : "text-muted hover:text-secondary dark:hover:text-white"
                  }`}
                >
                  {cycle === "quarterly" ? "Quarter" : cycle}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, idx) => (
              <div
                key={idx}
                className={`flex flex-col rounded-2xl p-10 bg-white dark:bg-card-dark border transition-all duration-500 opacity-100 ${
                  plan.popular
                    ? "border-primary shadow-xl shadow-primary/5 scale-[1.02] z-10"
                    : "border-slate-100 dark:border-border-dark shadow-sm hover:shadow-md hover:-translate-y-1"
                } relative`}
                style={{ transitionDelay: `${idx * 100}ms` }}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                    Best Value
                  </span>
                )}

                <div className="mb-10">
                  <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mb-10">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-secondary dark:text-white">
                      रु
                    </span>
                    <span className="text-5xl font-bold text-secondary dark:text-white tracking-tighter">
                      {getPrice(plan).toLocaleString()}
                    </span>
                    <span className="text-[10px] font-bold text-muted uppercase tracking-widest ml-2">
                      {getBillingLabel()}
                    </span>
                  </div>
                </div>

                <ul className="flex-1 space-y-5 mb-10">
                  {plan.features.map((feature, fIdx) => (
                    <li
                      key={fIdx}
                      className="flex items-start gap-4 text-xs font-bold text-muted/80"
                    >
                      <Check className="w-4 h-4 p-0.5 rounded bg-primary/10 text-primary mt-0.5" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  to={plan.name === "Advance" ? "/support" : "/payment"}
                  className={`block w-full text-center py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                    plan.popular
                      ? "bg-primary text-white hover:brightness-110"
                      : "bg-slate-50 dark:bg-slate-800 text-secondary dark:text-white hover:bg-slate-100"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
      <Footer scrollToSection={scrollToSection} />
    </div>
  );
};

export default LandingPage;
