import React from "react";

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white dark:bg-[#050505] transition-colors duration-500">
      <div className="flex items-end gap-1.5 sm:gap-2 h-12 sm:h-16 mb-8 sm:mb-10">
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-1 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-2 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-3 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-4 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-5 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
        <div className="w-1 sm:w-1.5 bg-primary rounded-full animate-bar-6 shadow-[0_0_15px_rgba(99,102,241,0.3)]"></div>
      </div>

      <div className="flex flex-col items-center space-y-2">
        <span className="text-primary/60 dark:text-primary/40 text-[9px] sm:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.5em] font-medium">
          LOADING
        </span>
      </div>
    </div>
  );
};

export default LoadingScreen;
