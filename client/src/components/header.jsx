import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Globe,
  ShieldCheck,
  Zap,
  Package
} from "lucide-react";
import logo from "/icon_logo.png";

const Header = ({ scrollToSection, transparent = false }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  const isHomePage = location.pathname === "/";
  const isSupportPage = location.pathname === "/support";
  const isPaymentPage = location.pathname === "/subscriptions-payment";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    if (scrollToSection) {
      scrollToSection(sectionId);
      setIsMenuOpen(false);
    } else if (isHomePage) {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        setIsMenuOpen(false);
      }
    }
  };

  const NavLink = ({ to, children, onClick, scrollId }) => {
    const isActive = false; // Add logic if needed
    const baseClass = `relative group text-[10px] font-bold capitalize tracking-[0.1em] transition-all duration-300 ${
      isScrolled || !transparent
        ? "text-secondary hover:text-primary dark:text-slate-300 dark:hover:text-white"
        : "text-secondary hover:text-primary dark:text-white"
    }`;

    const line = (
      <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-primary transition-all duration-300 group-hover:w-full" />
    );

    if (
      scrollId &&
      ((isHomePage &&
        (scrollId === "features" ||
          scrollId === "how-it-works" ||
          scrollId === "pricing")) ||
        (isSupportPage && (scrollId === "faq" || scrollId === "contact")))
    ) {
      return (
        <button onClick={() => handleNavClick(scrollId)} className={baseClass}>
          {children}
          {line}
        </button>
      );
    }

    return (
      <Link to={to} className={baseClass} onClick={() => setIsMenuOpen(false)}>
        {children}
        {line}
      </Link>
    );
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        isScrolled ? "py-3" : "py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div
          className={`relative flex items-center justify-between px-6 py-3 transition-all duration-500 rounded-2xl border ${
            isScrolled
              ? "bg-white/80 dark:bg-card-dark/80 backdrop-blur-xl border-slate-100 dark:border-border-dark shadow-xl shadow-slate-200/20 dark:shadow-none"
              : transparent
                ? "bg-transparent border-transparent"
                : "bg-white dark:bg-card-dark border-slate-50 dark:border-border-dark shadow-sm"
          }`}
        >
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 group relative z-10">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full group-hover:scale-125 transition-transform duration-500" />
              <div className="relative w-full h-full bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center border border-slate-100 dark:border-slate-800 overflow-hidden">
                <img
                  src={logo}
                  alt="Logo"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-secondary dark:text-white capitalize tracking-[0.04em] leading-none">
                Affiliate
              </span>
              <span className="text-[10px] font-bold text-primary capitalize tracking-[0.15em]">
                Nepal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {!isPaymentPage ? (
            <div className="hidden lg:flex items-center gap-10">
              <nav className="flex items-center gap-8">
                {isHomePage ? (
                  <>
                    <NavLink scrollId="features">Platform</NavLink>
                    <NavLink scrollId="how-it-works">Ecosystem</NavLink>
                    <NavLink scrollId="pricing">Pricing</NavLink>
                  </>
                ) : (
                  <>
                    <NavLink to="/">Overview</NavLink>
                    {isSupportPage ? (
                      <>
                        <NavLink scrollId="faq">Resource</NavLink>
                        <NavLink scrollId="contact">Assistance</NavLink>
                      </>
                    ) : null}
                  </>
                )}
                <NavLink to="/track-order">Track Order</NavLink>
                <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 mx-1" />
                <NavLink to="/login">Sign In</NavLink>
              </nav>

              <Link
                to="/register"
                className="relative overflow-hidden group px-8 py-3.5 bg-primary dark:bg-white text-white dark:text-secondary rounded-lg font-bold text-[10px] capitalize tracking-[0.1em] transition-all hover:shadow-2xl hover:shadow-primary/20 active:scale-95 border border-transparent dark:border-white shadow-lg"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Deploy Now <Zap className="w-3.5 h-3.5 fill-current" />
                </span>
                <div className="absolute inset-0 bg-secondary translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </Link>
            </div>
          ) : (
            <Link
              to="/"
              className="text-[10px] font-bold text-muted hover:text-primary transition-all flex items-center gap-2 capitalize tracking-[0.1em] bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit Gateway</span>
            </Link>
          )}

          {/* Mobile Interactions */}
          <div className="flex items-center gap-4 lg:hidden relative z-10">
            {!isPaymentPage && (
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`p-2.5 rounded-xl transition-all ${
                  isMenuOpen
                    ? "bg-secondary text-white"
                    : "bg-slate-50 dark:bg-slate-800 text-secondary dark:text-white border border-slate-100 dark:border-slate-700"
                }`}
              >
                {isMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modern Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-[110] lg:hidden transition-all duration-500 ${
          isMenuOpen ? "visible" : "invisible"
        }`}
      >
        {/* Overlay with blur */}
        <div
          className={`absolute inset-0 bg-secondary/10 dark:bg-black/40 backdrop-blur-md transition-opacity duration-500 ${
            isMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsMenuOpen(false)}
        />

        {/* Sidebar Container */}
        <div
          className={`absolute right-0 top-0 bottom-0 w-full max-w-[340px] bg-white dark:bg-card-dark shadow-3xl transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] transform ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          } border-l border-slate-100 dark:border-border-dark flex flex-col`}
        >
          <div className="p-10 flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <h3 className="text-xl font-black text-secondary dark:text-white capitalize tracking-tighter">
                  Navigator
                </h3>
                <div className="h-1 w-10 bg-primary mt-2 rounded-full" />
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="w-10 h-10 flex items-center justify-center text-muted hover:text-secondary dark:hover:text-white bg-slate-50 dark:bg-slate-800 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Groups */}
            <div className="flex-1 space-y-10 overflow-y-auto custom-scrollbar pr-2">
              <div className="space-y-4">
                <span className="text-[9px] font-black text-muted capitalize tracking-[0.1em] block mb-6">
                  Main Network
                </span>
                <nav className="flex flex-col gap-2">
                  {isHomePage ? (
                    <>
                      <MobileNavLink
                        label="Platform"
                        icon={<Zap />}
                        onClick={() => handleNavClick("features")}
                      />
                      <MobileNavLink
                        label="Ecosystem"
                        icon={<Globe />}
                        onClick={() => handleNavClick("how-it-works")}
                      />
                      <MobileNavLink
                        label="Pricing"
                        icon={<ShieldCheck />}
                        onClick={() => handleNavClick("pricing")}
                      />
                    </>
                  ) : (
                    <MobileNavLink
                      label="Dashboard Overview"
                      icon={<Zap />}
                      to="/"
                      onClick={() => setIsMenuOpen(false)}
                    />
                  )}
                </nav>
              </div>

              <div className="space-y-4">
                <span className="text-[9px] font-black text-muted capitalize tracking-[0.1em] block mb-6">
                  Account Portal
                </span>
                <nav className="flex flex-col gap-2">
                  <MobileNavLink
                    label="Track Order"
                    icon={<Package className="w-5 h-5" />}
                    to="/track-order"
                    onClick={() => setIsMenuOpen(false)}
                  />
                  <MobileNavLink
                    label="Sign In"
                    icon={<ChevronRight />}
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                  />
                </nav>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-10 mt-auto border-t border-slate-50 dark:border-border-dark">
              <Link
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-center gap-3 w-full bg-primary dark:bg-white text-white dark:text-secondary py-5 rounded-lg font-bold text-[10px] capitalize tracking-[0.1em] hover:brightness-110 transition-all active:scale-95 shadow-xl shadow-primary/20"
              >
                Deploy Profile <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-center text-[9px] text-muted font-medium capitalize tracking-widest mt-6">
                © 2024 Affiliate Nepal • V2.0.4
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

const MobileNavLink = ({ label, icon, to, onClick }) => {
  const content = (
    <div className="flex items-center justify-between w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 rounded-lg border border-transparent hover:border-slate-100 dark:hover:border-slate-700 transition-all group">
      <div className="flex items-center gap-4">
        <span className="text-muted group-hover:text-primary transition-colors">
          {icon}
        </span>
        <span className="text-[10px] font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
          {label}
        </span>
      </div>
      <ChevronRight className="w-4 h-4 text-muted group-hover:text-primary transition-transform group-hover:translate-x-1" />
    </div>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className="w-full text-left">
      {content}
    </button>
  );
};

export default Header;
