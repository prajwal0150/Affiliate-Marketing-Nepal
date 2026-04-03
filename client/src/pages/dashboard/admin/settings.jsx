import React, { useState, useEffect, useRef } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  KeyRound,
  LogOut,
  Camera,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
  QrCode,
  Smartphone,
  RefreshCcw,
  ChevronRight,
  TriangleAlert,
  Loader2,
  X,
} from "lucide-react";
import api, { API_URL } from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import { toast } from "react-hot-toast";

const Settings = () => {
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessionsLoading, setSessionsLoading] = useState(true);

  // Modal States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [showRevokeAllModal, setShowRevokeAllModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [show2FAEmailModal, setShow2FAEmailModal] = useState(false);
  const [show2FADisableModal, setShow2FADisableModal] = useState(false);

  // Selected Item for Modals
  const [selectedSession, setSelectedSession] = useState(null);

  // Password Visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Data
  const [profileData, setProfileData] = useState({
    username: "",
    email: "",
    gender: "",
    profile_pic: null,
  });
  const [profilePreview, setProfilePreview] = useState("/default.png");
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    confirm_password: "",
  });
  const [twoFACode, setTwoFACode] = useState(["", "", "", "", "", ""]);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [twoFAMethod, setTwoFAMethod] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchUserData();
    fetchSessions();
  }, []);

  const fetchUserData = async () => {
    try {
      // Assuming there's a route to get current user info
      // If not, we might need to adjust this
      const res = await api.get("/api/auth/users/me");
      if (res.data.success) {
        const userData = res.data.user;
        setUser(userData);
        setProfileData({
          username: userData.username,
          email: userData.email,
          gender: userData.gender || "",
        });
        setProfilePreview(
          userData.profile_pic
            ? userData.profile_pic.startsWith("http") || userData.profile_pic.startsWith("data:")
              ? userData.profile_pic
              : `${API_URL}/${userData.profile_pic}`
            : "/image.png"
        );
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      // Fallback for demo if route doesn't exist yet
      setUser({
        username: "Admin User",
        email: "admin@example.com",
        role: "admin",
        email_verified: true,
        two_FA_enable: false,
        Two_FA_method: null,
        profile_pic: "/image.png",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    setSessionsLoading(true);
    try {
      const res = await api.get("/api/auth/user/get_sessions");
      if (res.data.success) {
        const raw = res.data.data ?? [];
        const currentId = res.data.current_id;
        const mapped = raw.map((s) => {
          const ua = s.user_agent || "";
          let browser = "Unknown Browser";
          if (ua.includes("Firefox")) browser = "Firefox";
          else if (ua.includes("SamsungBrowser")) browser = "Samsung Browser";
          else if (ua.includes("Opera") || ua.includes("OPR"))
            browser = "Opera";
          else if (ua.includes("Trident")) browser = "Internet Explorer";
          else if (ua.includes("Edge")) browser = "Edge";
          else if (ua.includes("Chrome")) browser = "Chrome";
          else if (ua.includes("Safari")) browser = "Safari";

          return {
            id: s.id,
            isCurrent: s.id === currentId,
            device: browser,
            location: s.ip_address || "Unknown Location",
            last_active: s.expires
              ? new Date(Number(s.expires)).toLocaleString()
              : "Unknown",
          };
        });
        setSessions(mapped);
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      setSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("username", sanitizeInputStandard(profileData.username));
    formData.append("email", profileData.email); // Email usually isn't sanitized like a custom string but let's keep it in mind
    formData.append("gender", profileData.gender);
    if (profileData.profile_pic) {
      formData.append("profile_pic", profileData.profile_pic);
    }

    try {
      const res = await api.put("/api/auth/users/update_profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        toast.success("Profile updated successfully");
        setShowProfileModal(false);
        fetchUserData();
      }
    } catch (error) {
      console.error("Profile update error:", error);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.password !== passwordData.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await api.post("/api/auth/user/password_change", {
        current_password: sanitizeInputStandard(passwordData.current_password),
        password: sanitizeInputStandard(passwordData.password),
        confirm_password: sanitizeInputStandard(passwordData.confirm_password),
      });
      if (res.data.success) {
        toast.success("Password changed successfully");
        setPasswordData({
          current_password: "",
          password: "",
          confirm_password: "",
        });
      }
    } catch (error) {
      console.error("Password change error:", error);
    }
  };

  const handleRevokeSession = async () => {
    if (!selectedSession) return;
    try {
      const res = await api.post("/api/auth/user/revoke_session", {
        revoke_id: selectedSession.id,
      });
      if (res.data.success) {
        toast.success("Session revoked successfully");
        setShowRevokeModal(false);
        fetchSessions();
      }
    } catch (error) {
      console.error("Session revoke error:", error);
    }
  };

  const handleRevokeAllSessions = async () => {
    try {
      const res = await api.get("/api/auth/user/log_out_from_all");
      if (res.data.success) {
        toast.success("All sessions revoked");
        setShowRevokeAllModal(false);
        fetchSessions();
      }
    } catch (error) {
      console.error("Revoke all sessions error:", error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileData({ ...profileData, profile_pic: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handle2FAChange = async (method, checked) => {
    if (!checked) {
      // Disable 2FA
      setShow2FADisableModal(true);
    } else {
      // Enable 2FA
      setTwoFAMethod(method);
      try {
        const res = await api.post("/api/auth/user/2fa_setup", { method });
        if (res.data.success) {
          if (method === "app") {
            // Show QR code for app setup
            setQrCodeUrl(res.data.qr || ""); // Qr was in 'qr' from backend
            setShow2FAModal(true);
          } else {
            // Show email verification for email setup
            setShow2FAEmailModal(true);
          }
        }
      } catch (error) {
        toast.error(error.response?.data?.error || "2FA setup failed");
        console.error("2FA setup error:", error);
      }
    }
  };

  const handle2FAVerify = async () => {
    const code = sanitizeInputStandard(twoFACode.join(""));
    try {
      const res = await api.post("/api/auth/user/2fa_verify", {
        token: code,
        method: twoFAMethod,
      });
      if (res.data.success) {
        toast.success("2FA enabled successfully");
        setShow2FAModal(false);
        setShow2FAEmailModal(false);
        setTwoFACode(["", "", "", "", "", ""]);
        fetchUserData();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "2FA verify error");
      console.error("2FA verify error:", error);
    }
  };

  const handle2FADisable = async () => {
    const code = sanitizeInputStandard(twoFACode.join(""));
    try {
      const res = await api.post("/api/auth/user/2fa_disable", {
        token: code,
      });
      if (res.data.success) {
        toast.success("2FA disabled successfully");
        setShow2FADisableModal(false);
        setTwoFACode(["", "", "", "", "", ""]);
        fetchUserData();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "2FA disable error");
      console.error("2FA disable error:", error);
    }
  };

  const handleCodeChange = (index, value) => {
    if (value.length > 1) value = value[0];
    const newCode = [...twoFACode];
    newCode[index] = value;
    setTwoFACode(newCode);

    // Auto focus next input
    if (value && index < 5) {
      const inputs = document.querySelectorAll('[id^="otp-input-"]');
      if (inputs[index + 1]) inputs[index + 1].focus();
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-7xl mx-auto space-y-12 animate-fade-in px-4 md:px-0 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-lg font-bold tracking-tight text-secondary dark:text-white capitalize">
                System Preferences
              </h1>
              <span className="text-[8px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold capitalize tracking-[0.1em] border border-primary/20">
                Administrative
              </span>
            </div>
            <p className="text-muted text-[9px] font-bold capitalize tracking-[0.1em]">
              Configure administrative protocols and security layers.
            </p>
          </div>
        </div>

        {/* Profile Section */}
        <section className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 group animate-fade-in text-center lg:text-left">
          <div className="flex flex-col lg:flex-row items-center gap-6 sm:gap-8">
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-4 border-white dark:border-slate-800 transition-all duration-500 shadow-sm">
                <img
                  src={
                    user?.profile_pic
                      ? user.profile_pic.startsWith("http") || user.profile_pic.startsWith("data:")
                        ? user.profile_pic
                        : `${API_URL}/${user.profile_pic}`
                      : "/image.png"
                  }
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = "/default.png";
                  }}
                />
              </div>
              <button
                onClick={() => setShowProfileModal(true)}
                className="absolute -bottom-1 -right-1 p-2 bg-primary text-white rounded-lg hover:scale-110 transition-all border border-white dark:border-slate-800 shadow-lg shadow-primary/10"
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <h2 className="text-lg font-bold text-secondary dark:text-white tracking-tight capitalize">
                  {user?.username}
                </h2>
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-[8px] font-bold capitalize tracking-[0.1em] rounded-lg border border-primary/20">
                  {user?.role}
                </span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-2 text-muted">
                <Mail size={14} className="shrink-0 opacity-50" />
                <span className="text-[10px] sm:text-xs font-medium truncate max-w-[200px]">{user?.email}</span>
                {user?.email_verified ? (
                  <CheckCircle2
                    size={14}
                    className="text-emerald-500 shrink-0"
                    title="Verified"
                  />
                ) : (
                  <AlertCircle
                    size={14}
                    className="text-amber-500 shrink-0"
                    title="Unverified"
                  />
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowProfileModal(true)}
            className="w-full lg:w-auto px-10 py-4 bg-primary text-white rounded-lg font-bold text-[10px] capitalize tracking-[0.1em] hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/10"
          >
            Update Record
          </button>
        </section>

        <div className="flex flex-col gap-8">
          {/* Session Management */}
          <section className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark p-8 flex flex-col space-y-6">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-secondary/5 text-secondary dark:text-white rounded-xl border border-secondary/10">
                  <Smartphone size={18} />
                </div>
                <div>
                  <h2 className="text-[10px] font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
                    Active Access Guards
                  </h2>
                  <p className="text-[9px] text-muted font-bold capitalize tracking-[0.1em] mt-1">
                    Encryption sessions across verified nodes
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRevokeAllModal(true)}
                className="text-[10px] font-bold text-danger hover:brightness-110 capitalize tracking-[0.1em] transition-all"
              >
                Flush All Sessions
              </button>
            </div>

            <div className="flex-1 space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {sessionsLoading ? (
                <div className="flex flex-col items-center justify-center py-12 border border-slate-100 dark:border-border-dark bg-slate-50/10 rounded-xl space-y-3">
                  <Loader2 className="w-8 h-8 text-slate-300 animate-spin" />
                  <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                    Loading active sessions...
                  </p>
                </div>
              ) : (sessions ?? []).length > 0 ? (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-transparent hover:border-primary/20 transition-all group"
                  >
                    <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm text-secondary dark:text-white shrink-0">
                        {session.device?.includes("Mobile") ? (
                          <Smartphone size={16} />
                        ) : (
                          <User size={16} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-[12px] font-bold text-secondary dark:text-white truncate">
                          {session.device || "Unknown Device"}
                        </p>
                        <div className="flex items-center gap-2 text-[8px] sm:text-[10px] text-muted font-bold capitalize tracking-[0.05em] mt-0.5 truncate">
                          <span
                            className={`w-1.5 h-1.5 ${session.isCurrent ? "bg-success" : "bg-slate-300"} rounded-full shrink-0`}
                          ></span>
                          <span className="truncate">{session.location || "Unknown Location"}</span>
                          <span className="hidden xs:inline">•</span>
                          <span className="hidden xs:inline truncate">{session.last_active || "Just now"}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedSession(session);
                        setShowRevokeModal(true);
                      }}
                      className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-danger hover:border-danger/30 transition-all lg:opacity-0 group-hover:opacity-100 shrink-0"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl border-2 border-dashed border-slate-100 dark:border-border-dark">
                  <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em]">
                    No other active sessions found
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Security Section (2FA) */}
          <section className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark p-8 flex flex-col space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 pb-6">
              <div className="p-3 bg-success/5 text-success rounded-xl border border-success/10">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h2 className="text-[10px] font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
                  Two-Factor Authentication
                </h2>
                <p className="text-[9px] text-muted font-bold capitalize tracking-[0.1em] mt-1">
                  Enhanced security layers for identity verification
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-5 bg-primary/5 rounded-xl border border-primary/10">
                <p className="text-[10px] text-primary font-bold capitalize tracking-[0.05em] leading-relaxed italic">
                  Add an extra layer of security to your account. When enabled,
                  you'll be asked for a verification code upon login.
                </p>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between p-1">
                  <div>
                    <p className="text-[12px] font-bold text-secondary dark:text-white">
                      Email Authentication
                    </p>
                    <p className="text-[10px] text-muted font-bold capitalize tracking-[0.05em] mt-0.5">
                      Receive codes via your registered email
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={
                        user?.two_FA_enable && user?.Two_FA_method === "email"
                      }
                      onChange={(e) =>
                        handle2FAChange("email", e.target.checked)
                      }
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-1">
                  <div>
                    <p className="text-[12px] font-bold text-secondary dark:text-white">
                      Authenticator App
                    </p>
                    <p className="text-[10px] text-muted font-bold capitalize tracking-[0.05em] mt-0.5">
                      Use Google Authenticator, Authy, or similar apps
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={
                        user?.two_FA_enable && user?.Two_FA_method === "app"
                      }
                      onChange={(e) => handle2FAChange("app", e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-8">
          {/* Change Password */}
          <section className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark p-8 flex flex-col space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 pb-6">
              <div className="p-3 bg-amber-500/5 text-amber-500 rounded-xl border border-amber-500/10">
                <KeyRound size={18} />
              </div>
              <div>
                <h2 className="text-[10px] font-bold text-secondary dark:text-white capitalize tracking-[0.1em]">
                  Change Password
                </h2>
                <p className="text-[9px] text-muted font-bold capitalize tracking-[0.1em] mt-1">
                  Update your account access credentials
                </p>
              </div>
            </div>

            {user?.google_id ? (
              <div className="p-8 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl flex flex-col items-center text-center gap-4">
                <div className="p-4 bg-primary/10 text-primary rounded-2xl">
                  <KeyRound size={32} className="animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-secondary dark:text-white capitalize tracking-wide">Connected via Google</h4>
                  <p className="text-[10px] text-muted font-bold capitalize tracking-[0.1em] mt-2 max-w-sm mx-auto leading-relaxed">
                    This account is managed through Google Authentication. Manual password modifications are disabled to maintain account integrity.
                  </p>
                </div>
                <a 
                  href="https://myaccount.google.com/security" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-8 py-3 bg-white dark:bg-slate-800 text-[10px] font-bold capitalize tracking-[0.1em] rounded-lg border border-slate-100 dark:border-slate-700 hover:bg-slate-50 transition-all shadow-sm"
                >
                  Manage Google Security
                </a>
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                    Current Password
                  </label>
                  <div className="relative group">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none focus:border-primary font-bold transition-all text-sm pr-14"
                      placeholder="Enter current password"
                      value={passwordData.current_password}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          current_password: e.target.value,
                        })
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none focus:border-primary font-bold transition-all text-sm pr-14"
                        placeholder="New password"
                        value={passwordData.password}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            password: e.target.value,
                          })
                        }
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
                      >
                        {showNewPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-muted capitalize tracking-[0.1em]">
                      Confirm New
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none focus:border-primary font-bold transition-all text-sm pr-14"
                        placeholder="Confirm password"
                        value={passwordData.confirm_password}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            confirm_password: e.target.value,
                          })
                        }
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <a
                    href="/reset-password"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info("Redirecting to reset password...");
                    }}
                    className="text-[10px] font-bold text-primary hover:underline capitalize tracking-[0.1em]"
                  >
                    Forgot Password?
                  </a>
                  <button
                    type="submit"
                    className="px-10 py-4 bg-primary text-white rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-primary/10"
                  >
                    Change Password
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Update Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowProfileModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-up">
            <div className="p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">
                  Update Profile
                </h3>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="p-2.5 text-slate-400 hover:text-secondary dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="flex flex-col items-center gap-3">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/20 shadow-soft">
                      <img
                        src={profilePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 rounded-full flex items-center justify-center text-white transition-all"
                    >
                      <Camera size={24} />
                    </button>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                  <p className="text-[10px] text-gray-400 font-medium">
                    Click on image to change profile photo
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-600 capitalize tracking-[0.1em] ml-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all text-sm"
                      value={profileData.username}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          username: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-600 capitalize tracking-[0.1em] ml-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all text-sm"
                        value={profileData.email}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            email: e.target.value,
                          })
                        }
                        required
                      />
                      {user?.email_verified && (
                        <CheckCircle2
                          size={16}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500"
                        />
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-600 capitalize tracking-[0.1em] ml-1">
                      Gender
                    </label>
                    <select
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all text-sm appearance-none"
                      value={profileData.gender}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          gender: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="" disabled>
                        Select Gender
                      </option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-primary text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-primary/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Session Confirmation */}
      {showRevokeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowRevokeModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-8 space-y-6 animate-scale-in text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <TriangleAlert size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">
                Confirm Revoke
              </h3>
              <p className="text-sm text-gray-500 italic">
                Are you sure you want to revoke this session? You will be logged
                out from{" "}
                <span className="font-bold text-gray-700">
                  "{selectedSession?.device}"
                </span>
                .
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowRevokeModal(false)}
                className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
              >
                Cancel
              </button>
              <button
                onClick={handleRevokeSession}
                className="flex-1 py-4 bg-danger text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-danger/10"
              >
                Revoke Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Email Verification Modal */}
      {show2FAEmailModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShow2FAEmailModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-8 space-y-6 animate-scale-in text-center">
            <h3 className="text-xl font-bold text-gray-800">
              Email Verification
            </h3>
            <p className="text-[10px] text-gray-500">
              A 6-digit verification code has been sent to your email address.
              Enter it below.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex justify-between gap-2">
                {twoFACode.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength="1"
                    className="w-10 h-12 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-center text-lg font-bold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    value={digit}
                    onChange={(e) => handleCodeChange(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={() => setShow2FAEmailModal(false)}
                className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
              >
                Cancel
              </button>
              <button
                onClick={handle2FAVerify}
                className="flex-1 py-4 bg-primary text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-primary/10"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Disable Modal */}
      {show2FADisableModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShow2FADisableModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-8 space-y-6 animate-scale-in text-center">
            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <ShieldCheck size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">Disable 2FA</h3>
              <p className="text-[10px] text-gray-500 italic">
                Enter the verification code sent to your email to disable 2FA.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex justify-between gap-2">
                {twoFACode.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength="1"
                    className="w-10 h-12 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-center text-lg font-bold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    value={digit}
                    onChange={(e) => handleCodeChange(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => setShow2FADisableModal(false)}
                className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
              >
                Cancel
              </button>
              <button
                onClick={handle2FADisable}
                className="flex-1 py-4 bg-amber-500 text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-amber-500/10"
              >
                Disable 2FA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2FA Setup Modal (QR Code) */}
      {show2FAModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShow2FAModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-8 space-y-6 animate-scale-in text-center">
            <h3 className="text-xl font-bold text-gray-800">
              Setup Authenticator
            </h3>
            <p className="text-[10px] text-gray-500">
              Scan the QR code below using your authenticator app (Google
              Authenticator, Authy, etc.).
            </p>

            <div className="flex justify-center p-4 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              {/* Replace with actual QR component or img from API */}
              <div className="w-48 h-48 bg-white flex items-center justify-center border rounded-lg shadow-sm overflow-hidden">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt="QR Code"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <QrCode size={120} className="text-gray-800" />
                )}
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] text-gray-700 font-bold capitalize tracking-[0.1em]">
                Enter 6-digit Code
              </p>
              <div className="flex justify-between gap-2">
                {twoFACode.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength="1"
                    className="w-10 h-12 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-center text-lg font-bold text-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    value={digit}
                    onChange={(e) => handleCodeChange(idx, e.target.value)}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => setShow2FAModal(false)}
                className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
              >
                Cancel
              </button>
              <button
                onClick={handle2FAVerify}
                className="flex-1 py-4 bg-primary text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-primary/10"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke All Modal */}
      {showRevokeAllModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowRevokeAllModal(false)}
          ></div>
          <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl p-8 space-y-6 animate-scale-in text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <RefreshCcw size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">
                Revoke All Sessions
              </h3>
              <p className="text-sm text-gray-500 italic">
                Are you sure? This will log you out from{" "}
                <span className="font-bold text-red-500">EVERY</span> device
                currently signed in.
              </p>
            </div>
            <div className="flex gap-4 pt-2">
              <button
                onClick={() => setShowRevokeAllModal(false)}
                className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-muted font-bold rounded-lg hover:bg-slate-100 transition-all text-[10px] capitalize tracking-[0.1em]"
              >
                Cancel
              </button>
              <button
                onClick={handleRevokeAllSessions}
                className="flex-1 py-4 bg-danger text-white font-bold rounded-lg hover:brightness-110 active:scale-95 transition-all text-[10px] capitalize tracking-[0.1em] shadow-lg shadow-danger/10"
              >
                Log Out All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Settings;
