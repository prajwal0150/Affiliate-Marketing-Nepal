import React from "react";
import { Link } from "react-router-dom";
import { Home, ArrowLeft, Search, HelpCircle } from "lucide-react";
import Header from "../../components/header";
import Footer from "../../components/footer";

const NotFound = () => {
  const scrollToSection = (sectionId) => {
    // This is just to satisfy the Header prop, but we'll redirect to home anyway
    window.location.href = `/#${sectionId}`;
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background-dark font-sans selection:bg-primary/10 flex flex-col">
      <Header scrollToSection={scrollToSection} />

      <main className="flex-1 flex items-center justify-center py-24 md:py-32 px-6">
        <div className="max-w-3xl w-full text-center">
          {/* Animated 404 Text */}
          <div className="relative mb-8 fade-in-viewport">
            <h1 className="text-[120px] md:text-[200px] font-bold text-slate-100 dark:text-slate-800/50 leading-none select-none">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-primary/10 rounded-full flex items-center justify-center animate-pulse">
                <Search className="w-10 h-10 md:w-14 md:h-14 text-primary" />
              </div>
            </div>
          </div>

          {/* Error Message */}
          <div className="space-y-6 animate-on-scroll">
            <h2 className="text-3xl md:text-5xl font-bold text-secondary dark:text-white tracking-tight uppercase">
              Lost in the <br />
              Digital Empire?
            </h2>
            <p className="text-base md:text-lg text-muted/80 max-w-lg mx-auto leading-relaxed">
              The page you are looking for might have been removed, had its name changed, 
              or is temporarily unavailable. Don't worry, even the best affiliates 
              take a wrong turn sometimes.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center animate-on-scroll" style={{ transitionDelay: '200ms' }}>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all hover:bg-primary-hover shadow-lg hover:shadow-primary/20 transform hover:-translate-y-0.5"
            >
              <Home className="w-4 h-4" />
              Return Home
            </Link>
            <Link
              to="/support"
              className="inline-flex items-center justify-center gap-2 bg-white dark:bg-card-dark border border-slate-200 dark:border-border-dark text-secondary dark:text-white px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all hover:bg-slate-50 dark:hover:bg-slate-800 transform hover:-translate-y-0.5"
            >
              <HelpCircle className="w-4 h-4" />
              Get Help
            </Link>
          </div>

          {/* Quick Links / Suggestions */}
          <div className="mt-20 pt-10 border-t border-slate-100 dark:border-white/5 animate-on-scroll" style={{ transitionDelay: '400ms' }}>
            <p className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] mb-6">
              Popular Destinations
            </p>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
              <Link to="/register" className="text-xs font-bold text-secondary dark:text-white hover:text-primary transition-colors">Start Selling</Link>
              <Link to="/#pricing" className="text-xs font-bold text-secondary dark:text-white hover:text-primary transition-colors">Pricing Plans</Link>
              <Link to="/#features" className="text-xs font-bold text-secondary dark:text-white hover:text-primary transition-colors">Platform Features</Link>
            </div>
          </div>
        </div>
      </main>

      <Footer scrollToSection={scrollToSection} />
    </div>
  );
};

export default NotFound;
