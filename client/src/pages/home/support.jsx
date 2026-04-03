import { useState } from "react";
import {
  X,
  Sparkles,
  Search,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  BookOpen,
  Zap,
  Shield,
  Users,
  ArrowRight,
  Check,
  Clock,
  HeadphonesIcon,
  FileText,
  HelpCircle,
  ExternalLink,
} from "lucide-react";
import Header from "../../components/header.jsx";
import { sanitizeInputStandard } from "../../utils/sanitize";
import Newsletter from "../../components/newsletter.jsx";
import Footer from "../../components/footer.jsx";

const SupportPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSearch = (value) => {
    setSearchQuery(sanitizeInputStandard(value));
    if (value.trim()) {
      setActiveCategory("all");
    }
  };

  const faqCategories = [
    { id: "all", label: "All Topics" },
    { id: "account", label: "Account" },
    { id: "links", label: "Links" },
    { id: "billing", label: "Billing" },
    { id: "storefront", label: "Storefront" },
    { id: "analytics", label: "Analytics" },
  ];

  const faqs = [
    {
      category: "account",
      question: "How do I create an account on Affiliate Nepal?",
      answer:
        "Creating an account is simple and free. Click the 'Get Started' button on our homepage, fill in your name, email, and password, and you'll have your account ready in under 2 minutes. No credit card required for the free plan.",
    },
    {
      category: "account",
      question: "Can I change my username or profile URL after registration?",
      answer:
        "Yes! You can update your username from your profile settings at any time. Your storefront URL (ourdomain.com/id/yourname) will update automatically. Note that frequent changes may affect your audience's bookmarks.",
    },
    {
      category: "account",
      question: "How do I reset my password?",
      answer:
        "Click 'Forgot Password' on the login page and enter your registered email. You'll receive a reset link within a few minutes. Check your spam folder if you don't see it in your inbox.",
    },
    {
      category: "links",
      question: "What affiliate platforms does Affiliate Nepal support?",
      answer:
        "We support all major platforms including Daraz, CG Digital, Sastodeal, HamroBazaar, and all international platforms like Amazon, ClickBank, ShareASale, and more. Any valid URL can be shortened and tracked.",
    },
    {
      category: "links",
      question: "How many links can I shorten on the free plan?",
      answer:
        "The free plan allows up to 10 shortened links. Upgrading to Pro gives you unlimited links with advanced tracking, custom domains, and branded link features.",
    },
    {
      category: "links",
      question: "Do my shortened links expire?",
      answer:
        "No — your links never expire as long as your account is active. Pro and Advance plan links remain active indefinitely. Free plan links stay active while your account is in good standing.",
    },
    {
      category: "billing",
      question: "What payment methods are accepted?",
      answer:
        "We accept eSewa, Khalti, IME Pay, bank transfers, and major international cards. All transactions are secured with industry-standard encryption. Nepali payment methods are our priority.",
    },
    {
      category: "billing",
      question: "Can I cancel my subscription anytime?",
      answer:
        "Absolutely. You can cancel your Pro or Advance subscription at any time from your billing settings. You'll retain access until the end of your current billing period with no extra charges.",
    },
    {
      category: "billing",
      question: "Is there a refund policy?",
      answer:
        "Yes, we offer a 7-day money-back guarantee for new Pro and Advance subscribers. If you're not satisfied for any reason, contact our support team within 7 days of your first payment for a full refund.",
    },
    {
      category: "storefront",
      question: "How do I customize my storefront?",
      answer:
        "Go to your dashboard and click 'My Storefront'. You can upload a profile photo, add a bio, set your niche category, choose accent colors, and rearrange product cards. Pro users get additional branding and layout options.",
    },
    {
      category: "analytics",
      question: "What data does the analytics dashboard show?",
      answer:
        "The analytics dashboard shows total clicks, unique visitors, click-through rates, top-performing products, geographic distribution of your audience, device breakdown, and referral sources. Pro users get deeper historical data and export options.",
    },
    {
      category: "analytics",
      question: "How often is analytics data updated?",
      answer:
        "Click data is updated in real-time. Aggregated reports (daily summaries, conversion rates) refresh every hour. If you notice a discrepancy, please wait up to 2 hours before contacting support.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const helpCategories = [
    {
      icon: <Zap className="w-7 h-7" />,
      title: "Getting Started",
      desc: "New to Affiliate Nepal? Learn how to create your account, set up your profile, and share your first affiliate link — all within minutes of signing up.",
      color: "from-amber-400 to-orange-500",
    },
    {
      icon: <Shield className="w-7 h-7" />,
      title: "Account & Security",
      desc: "Manage your login credentials, update personal details, enable two-factor authentication, and control your privacy settings to keep your account safe.",
      color: "from-primary to-primary-hover",
    },
    {
      icon: <FileText className="w-7 h-7" />,
      title: "Billing & Plans",
      desc: "Understand your subscription, switch between Free, Pro, and Advance plans, view invoices, and manage payments via eSewa, Khalti, or international cards.",
      color: "from-emerald-400 to-green-600",
    },
    {
      icon: <BookOpen className="w-7 h-7" />,
      title: "Link Management",
      desc: "Learn how to shorten affiliate URLs, organize links into categories, edit destination targets, and recover or delete links directly from your dashboard.",
      color: "from-purple-400 to-violet-600",
    },
    {
      icon: <Users className="w-7 h-7" />,
      title: "Storefront Setup",
      desc: "Build your personalized /yourname page — upload a profile photo, write your bio, add product cards, choose your niche, and make it uniquely yours.",
      color: "from-pink-400 to-rose-600",
    },
    {
      icon: <HelpCircle className="w-7 h-7" />,
      title: "Analytics & Reports",
      desc: "Explore real-time click data, track your top-performing products, understand your audience's devices and locations, and export reports for deeper insights.",
      color: "from-cyan-400 to-sky-600",
    },
  ];

  const contactOptions = [
    {
      icon: <Mail className="w-7 h-7" />,
      title: "Email Support",
      desc: "Send us a detailed message",
      detail: "Response within 24 hours",
      badge: "Always open",
      badgeColor:
        "bg-back-light text-primary dark:bg-primary/20 dark:text-primary-light",
      action: "Send Email",
      highlight: true,
    },
    {
      icon: <Phone className="w-7 h-7" />,
      title: "Phone Support",
      desc: "Talk directly to our team",
      detail: "Mon – Fri, 10 AM – 5 PM (NPT)",
      badge: "Pro & Advance",
      badgeColor:
        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
      action: "View Number",
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Header scrollToSection={scrollToSection} />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-background-light via-white to-back-light dark:from-background-dark dark:via-card-dark dark:to-primary/10">
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-primary/20 dark:bg-primary/10 rounded-full blur-3xl opacity-40 pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-primary-light/20 dark:bg-primary-light/10 rounded-full blur-3xl opacity-40 pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-back-light dark:bg-primary/20 text-primary dark:text-primary-light px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>We're here to help you succeed</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text-light dark:text-text-dark leading-tight mb-6">
            How Can We{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-hover">
              Help You?
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted dark:text-gray-400 max-w-2xl mx-auto mb-10">
            Search our knowledge base, browse FAQs, or reach out directly to our
            support team — we've got you covered.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for answers... e.g. 'how to add custom domain'"
              className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-border-light/40 dark:border-border-dark/40 bg-white dark:bg-card-dark text-text-light dark:text-text-dark placeholder:text-muted focus:outline-none focus:border-primary dark:focus:border-primary text-base shadow-soft transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearch("")}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-text-light dark:hover:text-text-dark transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* In-place Search Results */}
            {searchQuery && (
              <div className="absolute top-full left-0 right-0 mt-4 bg-white dark:bg-card-dark rounded-2xl shadow-2xl border border-border-light/20 dark:border-border-dark/20 overflow-hidden z-50 max-h-[400px] overflow-y-auto animate-slide-up">
                <div className="p-4 border-b border-border-light/10 dark:border-border-dark/10 bg-back-light/50 dark:bg-primary/5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-text-light dark:text-text-dark">
                    Found {filteredFaqs.length} results for "{searchQuery}"
                  </span>
                  <button
                    onClick={() => scrollToSection("faq")}
                    className="text-xs text-primary hover:underline font-medium"
                  >
                    View in FAQ
                  </button>
                </div>
                {filteredFaqs.length > 0 ? (
                  <div className="divide-y divide-border-light/10 dark:divide-border-dark/10">
                    {filteredFaqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 hover:bg-back-light dark:hover:bg-primary/5 transition-colors text-left"
                      >
                        <h4 className="font-bold text-text-light dark:text-text-dark mb-2">
                          {faq.question}
                        </h4>
                        <p className="text-sm text-muted leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-10 text-center">
                    <p className="text-muted">No matches found.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap items-center gap-6 justify-center mt-8">
            {[
              {
                icon: <Clock className="w-4 h-4" />,
                label: "Avg. response: 2 hrs",
              },
              {
                icon: <Check className="w-4 h-4" />,
                label: "98% satisfaction rate",
              },
              {
                icon: <HeadphonesIcon className="w-4 h-4" />,
                label: "5,000+ issues resolved",
              },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-sm text-muted"
              >
                <span className="text-primary">{stat.icon}</span>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Help Categories */}
      <section className="py-16 md:py-24 bg-white dark:bg-card-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-text-light dark:text-text-dark mb-4">
              Browse by{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-hover">
                Topic
              </span>
            </h2>
            <p className="text-lg text-muted max-w-xl mx-auto">
              Find step-by-step guides and documentation for every feature
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {helpCategories.map((cat, idx) => (
              <div
                key={idx}
                className="group text-left bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark p-6 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-soft transition-all"
              >
                <div
                  className={`w-14 h-14 bg-gradient-to-br ${cat.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}
                >
                  {cat.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-light dark:text-text-dark mb-2">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {cat.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="py-16 md:py-24 bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-text-light dark:text-text-dark mb-4">
              Frequently Asked{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-hover">
                Questions
              </span>
            </h2>
            <p className="text-lg text-muted max-w-xl mx-auto">
              Quick answers to common questions from our community
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {faqCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeCategory === cat.id
                    ? "bg-primary text-white shadow-md"
                    : "bg-white dark:bg-card-dark text-muted hover:text-text-light dark:hover:text-text-dark border border-border-light/30 dark:border-border-dark/30"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* FAQ List */}
          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-card-dark rounded-2xl border border-border-light/20 dark:border-border-dark/20 overflow-hidden shadow-soft hover:shadow-elevated transition-shadow"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group"
                    >
                      <span className="font-semibold text-text-light dark:text-text-dark group-hover:text-primary dark:group-hover:text-primary-light transition-colors">
                        {faq.question}
                      </span>
                      <span
                        className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                          isOpen
                            ? "bg-primary text-white"
                            : "bg-back-light dark:bg-primary/20 text-primary dark:text-primary-light"
                        }`}
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 border-t border-border-light/10 dark:border-border-dark/10">
                        <p className="text-muted leading-relaxed pt-4">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-16 bg-white dark:bg-card-dark rounded-2xl border border-border-light/20 dark:border-border-dark/20">
                <HelpCircle className="w-12 h-12 text-muted mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-text-light dark:text-text-dark mb-2">
                  No results found
                </h3>
                <p className="text-muted text-sm mb-4">
                  Try different keywords or browse by category
                </p>
                <button
                  onClick={() => {
                    handleSearch("");
                    setActiveCategory("all");
                  }}
                  className="text-primary dark:text-primary-light font-medium hover:underline text-sm"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Still need help CTA */}
          <div className="mt-10 text-center p-8 bg-gradient-to-br from-back-light to-background-light dark:from-primary/10 dark:to-primary/5 rounded-2xl border border-primary/20 dark:border-primary/20">
            <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-2">
              Still can't find your answer?
            </h3>
            <p className="text-muted mb-6 text-sm">
              Our support team is ready to help you with anything.
            </p>
            <button
              onClick={() => scrollToSection("contact")}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-primary-hover text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              Contact Support
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Contact Options */}
      <section
        id="contact"
        className="py-16 md:py-24 bg-white dark:bg-card-dark"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-text-light dark:text-text-dark mb-4">
              Get in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-hover">
                Touch
              </span>
            </h2>
            <p className="text-lg text-muted max-w-xl mx-auto">
              Choose the support channel that works best for you
            </p>
          </div>

          {/* Contact Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {contactOptions.map((opt, idx) => (
              <div
                key={idx}
                className={`relative p-6 rounded-2xl border-2 transition-all hover:shadow-elevated ${
                  opt.highlight
                    ? "border-primary bg-gradient-to-br from-back-light to-background-light dark:from-primary/10 dark:to-primary/5 scale-105"
                    : "border-border-light dark:border-border-dark bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark"
                }`}
              >
                {opt.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-primary-hover text-white text-xs font-semibold px-4 py-1 rounded-full shadow">
                    Fastest
                  </div>
                )}
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${
                    opt.highlight
                      ? "bg-gradient-to-br from-primary to-primary-hover text-white shadow-lg"
                      : "bg-back-light dark:bg-primary/20 text-primary dark:text-primary-light"
                  }`}
                >
                  {opt.icon}
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${opt.badgeColor} mb-3 inline-block`}
                >
                  {opt.badge}
                </span>
                <h3 className="text-xl font-bold text-text-light dark:text-text-dark mb-1">
                  {opt.title}
                </h3>
                <p className="text-muted text-sm mb-1">{opt.desc}</p>
                <p className="text-xs text-muted mb-5 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {opt.detail}
                </p>
                <button
                  className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                    opt.highlight
                      ? "bg-gradient-to-r from-primary to-primary-hover text-white shadow-lg hover:shadow-xl hover:scale-105"
                      : "bg-back-light dark:bg-primary/20 text-primary dark:text-primary-light hover:bg-primary/30 dark:hover:bg-primary/40"
                  }`}
                >
                  {opt.action}
                  <ExternalLink className="w-4 h-4" />
                </button>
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

export default SupportPage;
