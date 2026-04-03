import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  Bell,
  Moon,
  Sun,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api, { API_URL } from "../../../config/axios_config";
import { toast } from "react-hot-toast";

const Header = ({ toggleSidebar, user }) => {
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [darkMode, setDarkMode] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Fetch unread count on mount and every 60s
  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, []);

  // Close menu on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const fetchUnread = async () => {
    try {
      const res = await api.get("/api/auth/notifications/unread-count");
      if (res.data.success) setUnread(res.data.unread);
    } catch (e) {
      // silently fail — user may not be authed yet
    }
  };

  const toggleDark = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    setDarkMode(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  };

  const handleLogout = async () => {
    try {
      await api.get("/api/auth/user/logout");
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (e) {
      toast.error("Logout failed");
    }
  };

  const settingsPath =
    user?.role === "admin"
      ? "/dashboard/admin/settings"
      : "/dashboard/client/settings";
  const notifPath = "/dashboard/notifications";

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-100 dark:border-gray-800 shrink-0 z-30 transition-colors">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Hamburger for mobile */}
        <button
          onClick={toggleSidebar}
          className="p-2 -ml-2 text-gray-500 lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
        >
          <Menu size={22} />
        </button>

        {/* Spacer on desktop */}
        <div className="hidden lg:block" />

        <div className="flex items-center gap-3">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            className="w-10 h-10 flex items-center justify-center rounded-2xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            title="Toggle dark mode"
          >
            {darkMode ? (
              <Sun size={18} className="text-amber-400" />
            ) : (
              <Moon size={18} />
            )}
          </button>

          {/* Notifications Bell */}
          <Link
            to={notifPath}
            className="relative w-10 h-10 flex items-center justify-center rounded-2xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-black rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center px-0.5">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>

          {/* User Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-3 pl-3 border-l border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-2xl py-1.5 pr-2 transition-all"
            >
              <div className="w-9 h-9 bg-primary/10 rounded-[1rem] overflow-hidden ring-2 ring-primary/20 flex items-center justify-center">
                {user?.profile_pic ? (
                  <img
                    src={
                      user.profile_pic.startsWith("http") ||
                      user.profile_pic.startsWith("data:")
                        ? user.profile_pic
                        : `${API_URL}/${user.profile_pic}`
                    }
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${user?.username || "U"}&background=5A6ACF&color=fff`;
                    }}
                  />
                ) : (
                  <span className="text-primary font-black text-sm">
                    {user?.username?.[0]?.toUpperCase() || "U"}
                  </span>
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-black text-gray-800 dark:text-white leading-none">
                  {user?.username || "User"}
                </p>
                <p className="text-[10px] text-gray-400 capitalize font-bold tracking-[0.1em] mt-0.5">
                  {user?.role || "Member"}
                </p>
              </div>
              <ChevronDown
                size={14}
                className={`text-gray-400 transition-transform duration-300 ${userMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-[1.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 border-b border-gray-50 dark:border-gray-800">
                  <p className="font-black text-gray-900 dark:text-white text-sm">
                    {user?.username}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold truncate">
                    {user?.email}
                  </p>
                </div>
                <div className="p-2">
                  <Link
                    to={settingsPath}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-[10px] font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all capitalize tracking-[0.1em]"
                  >
                    <Settings size={14} /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[10px] font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all capitalize tracking-[0.1em]"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
