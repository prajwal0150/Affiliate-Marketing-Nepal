import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Link2,
  Settings,
  User as UserIcon,
  User,
  ShoppingBag,
  LogOut,
  Bell,
  MessageSquare,
  Package,
  HelpCircle,
  TrendingUp,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import api from "../../../config/axios_config";
import { toast } from "react-hot-toast";
import logo from "/icon_logo.png";

const ClientSidebar = ({ isOpen, toggleSidebar, user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.get("/api/auth/user/logout");
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    { title: "Overview", type: "header" },
    { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard/client" },
    { title: "Analytics", icon: TrendingUp, path: "/dashboard/analytics" },
    { title: "Notifications", icon: Bell, path: "/dashboard/notifications" },
    { title: "Messages", icon: MessageSquare, path: "/dashboard/chat" },

    { title: "Affiliate Tools", type: "header" },
    { title: "My Links", icon: Link2, path: "/dashboard/affiliate/links" },
    { title: "My Products", icon: ShoppingBag, path: "/dashboard/products" },
    { title: "Manage Orders", icon: Package, path: "/dashboard/orders" },

    { title: "Account", type: "header" },
    { title: "My Storefront", icon: UserIcon, path: `/profile/${user?.slug}` },
    { title: "My Subscription", icon: ShieldCheck, path: "/dashboard/client/subscription" },
    { title: "Buy Subscription", icon: CreditCard, path: "/payment" },
    { title: "Settings", icon: Settings, path: "/dashboard/client/settings" },
    { title: "Track My Order", icon: Package, path: "/dashboard/track-my-order" },
    { title: "Help & Support", icon: HelpCircle, path: "/support" },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } flex flex-col`}
      >
        <div className="flex items-center gap-3 h-20 px-6 border-b border-slate-50 dark:border-gray-800 shrink-0">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
            <img src={logo} alt="Logo" className="w-full h-full object-cover" />
          </div>
          <span className="text-sm font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent capitalize tracking-[0.1em]">
            Affiliate Nepal
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-4 custom-scrollbar">
          {menuItems.map((item, index) => {
            if (item.type === "header") {
              return (
                <p
                  key={index}
                  className="text-[9px] font-black text-gray-400 dark:text-gray-500 capitalize tracking-[0.1em] mt-8 mb-3 ml-4"
                >
                  {item.title}
                </p>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={index}
                to={item.path}
                end={item.path === "/dashboard/client" || item.path === "/dashboard/admin"}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 text-[10px] mb-1.5 rounded-lg transition-all relative group font-bold capitalize tracking-[0.1em] ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-slate-500 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800"
                  }`
                }
              >
                <Icon size={18} className="shrink-0" />
                <span className="ml-3 truncate">{item.title}</span>
                {!item.path.startsWith("/dashboard") && (
                  <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                    <User size={12} className="text-gray-400" />
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-3.5 text-[10px] text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-all font-bold capitalize tracking-[0.1em] mt-2"
          >
            <LogOut size={16} className="shrink-0" />
            <span className="ml-3">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default ClientSidebar;
