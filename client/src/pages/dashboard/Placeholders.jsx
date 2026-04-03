import React from "react";
import { 
  BarChart3, 
  TrendingUp, 
  MousePointer2, 
  Globe, 
  AlertCircle,
  Construction
} from "lucide-react";

const UnderConstruction = ({ title }) => (
  <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark shadow-soft animate-in fade-in duration-700">
    <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8 animate-bounce">
      <Construction className="w-10 h-10" />
    </div>
    <h2 className="text-2xl font-bold text-secondary dark:text-white mb-2 capitalize tracking-tight">{title}</h2>
    <p className="text-xs text-muted font-bold capitalize tracking-[0.1em]">This module is currently under development. Stay tuned!</p>
    <div className="mt-8 flex gap-4">
      <div className="px-6 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-[9px] font-bold text-gray-400 capitalize tracking-[0.1em] border border-slate-100 dark:border-slate-800">Coming Soon</div>
    </div>
  </div>
);

export const Analytics = () => <UnderConstruction title="Analytics Dashboard" />;
export const AffiliateLinks = () => <UnderConstruction title="My Affiliate Links" />;
export const Notifications = () => <UnderConstruction title="Notifications" />;
export const Chat = () => <UnderConstruction title="Messages & Chat" />;
export const TrackOrder = () => <UnderConstruction title="Order Tracking" />;
export const AdsBanner = () => <UnderConstruction title="Ads & Banners" />;
export const Marketing = () => <UnderConstruction title="Marketing Tools" />;
