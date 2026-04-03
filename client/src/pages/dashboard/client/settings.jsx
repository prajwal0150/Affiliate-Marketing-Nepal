import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api, { API_URL } from "../../../config/axios_config";
import { sanitizeInputStandard } from "../../../utils/sanitize";
import {
  User,
  Lock,
  Shield,
  Bell,
  Globe,
  Smartphone,
  LogOut,
  Trash2,
  RefreshCcw,
  Camera,
  Check,
  ChevronRight,
  Monitor,
  XCircle,
  TrendingUp,
  Smartphone as Phone,
  Clock,
  MapPin,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Link as LinkIcon,
  Image as ImageIcon,
  Upload,
  Layout,
  AlertTriangle,
  QrCode,
  Mail,
  ShieldAlert,
  Settings as SettingsIcon,
} from "lucide-react";
import LoadingScreen from "../../../components/LoadingScreen";
import Modal from "../../../components/Modal";

const Settings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile State (Account)
  const [profileData, setProfileData] = useState({
    username: "",
    email: "",
    gender: "other",
  });

  // Public Profile State (Customization)
  const [publicProfileData, setPublicProfileData] = useState({
    bio: "",
    social_links: {
      facebook: "",
      instagram: "",
      twitter: "",
      youtube: "",
      website: "",
    },
    cover_image: null,
    ad_banner_image: null,
  });

  const [previews, setPreviews] = useState({
    cover: null,
    ad_banner: null,
  });

  // Password State
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Sessions State
  const [sessions, setSessions] = useState([]);

  // Modal States
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [is2FADisableModalOpen, setIs2FADisableModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  // 2FA Flow State
  const [twoFAStep, setTwoFAStep] = useState("method"); // method, verify
  const [twoFAMethod, setTwoFAMethod] = useState("app"); // app, email
  const [qrCodeData, setQrCodeData] = useState(null);
  const [verificationCode, setVerificationCode] = useState("");

  // Newsletter State
  const [newsletterStatus, setNewsletterStatus] = useState("not_subscribed");

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/auth/users/me");
      if (response.data.success) {
        const u = response.data.user;
        setUser(u);
        setProfileData({
          username: u.username || "",
          email: u.email || "",
          gender: u.gender || "other",
        });

        // Fetch Public Profile Data
        try {
          const profileRes = await api.get(`/api/profile/${u.slug}`);
          if (profileRes.data.success) {
            const p = profileRes.data.data;
            setPublicProfileData({
              bio: p.bio || "",
              social_links: p.social_links || {
                facebook: "",
                instagram: "",
                twitter: "",
                youtube: "",
                website: "",
              },
              cover_image: null,
              ad_banner_image: null,
            });
            setPreviews({
              cover: p.cover_image,
              ad_banner: p.ad_banner_image,
            });
          }
        } catch (e) {
          console.error("Public profile fetch error:", e);
        }

        // Fetch sessions
        const resSessions = await api.get("/api/auth/user/get_sessions");
        if (resSessions.data.success) {
          const currentId = resSessions.data.current_id;
          const mappedSessions = (resSessions.data.data || []).map((s) => ({
            ...s,
            isCurrent: s.id === currentId,
          }));
          setSessions(mappedSessions);
        }

        // Fetch newsletter status
        try {
          const newsRes = await api.get("/api/marketing/subscription_status");
          if (newsRes.data.success) {
            setNewsletterStatus(newsRes.data.status);
          }
        } catch (e) {
          console.error("Newsletter fetch error:", e);
        }
      }
    } catch (error) {
      console.error("Fetch settings error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    const sanitizedData = {
      username: sanitizeInputStandard(profileData.username),
      email: profileData.email, // Email is read-only here but let's keep it safe if it were not
      gender: profileData.gender,
    };

    try {
      const response = await api.put(
        "/api/auth/users/update_profile",
        sanitizedData,
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchUserData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePublicProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData();
    formData.append("bio", sanitizeInputStandard(publicProfileData.bio));

    const sanitizedSocialLinks = {};
    Object.keys(publicProfileData.social_links).forEach((key) => {
      sanitizedSocialLinks[key] = sanitizeInputStandard(
        publicProfileData.social_links[key],
      );
    });

    formData.append("social_links", JSON.stringify(sanitizedSocialLinks));

    if (publicProfileData.cover_image) {
      formData.append("cover_image", publicProfileData.cover_image);
    }
    if (publicProfileData.ad_banner_image) {
      formData.append("ad_banner_image", publicProfileData.ad_banner_image);
    }

    try {
      const response = await api.put(
        "/api/auth/users/update_profile_page?context=profile_page",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchUserData();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update public profile",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (type === "profile_pic") {
      uploadProfilePic(file);
    } else {
      setPublicProfileData((prev) => ({ ...prev, [type]: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews((prev) => ({
          ...prev,
          [type === "cover_image" ? "cover" : "ad_banner"]: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadProfilePic = async (file) => {
    const formData = new FormData();
    formData.append("profile_pic", file);
    setSaving(true);
    try {
      const response = await api.put(
        "/api/auth/users/update_profile?context=profile_pic",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      if (response.data.success) {
        toast.success("Profile picture updated!");
        fetchUserData();
      }
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (user?.google_id) {
      return toast.error(
        "Password change is disabled for Google OAuth accounts.",
      );
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    setSaving(true);
    try {
      const response = await api.post("/api/auth/user/password_change", {
        current_password: sanitizeInputStandard(passwordData.oldPassword),
        password: sanitizeInputStandard(passwordData.newPassword),
        confirm_password: sanitizeInputStandard(passwordData.confirmPassword),
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to change password",
      );
    } finally {
      setSaving(false);
    }
  };

  // 2FA Setup Flow
  const start2FASetup = async (method) => {
    setSaving(true);
    setTwoFAMethod(method);
    try {
      const res = await api.post("/api/auth/user/2fa_setup", { method });
      if (res.data.success) {
        setQrCodeData(res.data.qr);
        setTwoFAStep("verify");
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "2FA setup failed");
    } finally {
      setSaving(false);
    }
  };

  const verify2FASetup = async () => {
    if (verificationCode.length !== 6)
      return toast.error("Enter a 6-digit code");
    setSaving(true);
    try {
      const res = await api.post("/api/auth/user/2fa_verify", {
        token: sanitizeInputStandard(verificationCode),
        method: twoFAMethod,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setIs2FAModalOpen(false);
        setTwoFAStep("method");
        setVerificationCode("");
        fetchUserData();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Verification failed");
    } finally {
      setSaving(false);
    }
  };

  // 2FA Disable Flow
  const start2FADisable = async () => {
    setSaving(true);
    try {
      const res = await api.get("/api/auth/user/2fa_disable_req");
      if (res.data.success) {
        setIs2FADisableModalOpen(true);
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Request failed");
    } finally {
      setSaving(false);
    }
  };

  const verify2FADisable = async () => {
    if (verificationCode.length !== 6)
      return toast.error("Enter a 6-digit code");
    setSaving(true);
    try {
      const res = await api.post("/api/auth/user/2fa_disable", {
        token: sanitizeInputStandard(verificationCode),
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setIs2FADisableModalOpen(false);
        setVerificationCode("");
        fetchUserData();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || "Disable failed");
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeSession = async () => {
    if (!selectedSessionId) return;
    setSaving(true);
    try {
      const response = await api.post("/api/auth/user/revoke_session", {
        revoke_id: selectedSessionId,
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setIsRevokeModalOpen(false);
        fetchUserData();
      }
    } catch (error) {
      toast.error("Failed to revoke session");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNewsletter = async () => {
    setSaving(true);
    try {
      if (newsletterStatus === "subscribed") {
        const res = await api.post("/api/marketing/unsubscribe", {
          email: profileData.email,
        });
        if (res.data.success) {
          toast.success(res.data.message);
          setNewsletterStatus("unsubscribed");
        }
      } else {
        const res = await api.post("/api/marketing/subscribe", {
          email: profileData.email,
        });
        if (res.data.success) {
          toast.success(res.data.message);
          setNewsletterStatus("subscribed");
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setSaving(true);
    try {
      const response = await api.delete("/api/auth/user/delete_me");
      if (response.data.success) {
        toast.success(response.data.message);
        navigate("/login");
      }
    } catch (err) {
      toast.error("Failed to delete account");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const tabs = [
    { id: "profile", label: "Account", icon: <User className="w-5 h-5" /> },
    {
      id: "public_profile",
      label: "Public Profile",
      icon: <Layout className="w-5 h-5" />,
    },
    { id: "security", label: "Security", icon: <Shield className="w-5 h-5" /> },
    {
      id: "newsletter",
      label: "Newsletter",
      icon: <Mail className="w-5 h-5" />,
    },
    {
      id: "sessions",
      label: "Sessions",
      icon: <Smartphone className="w-5 h-5" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in px-4 md:px-0 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-100 dark:border-border-dark">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-lg font-bold tracking-tight text-secondary dark:text-white flex items-center gap-3">
              <SettingsIcon className="w-5 h-5 text-primary" />
              Settings & Security
            </h1>
          </div>
          <p className="text-muted text-[9px] font-bold capitalize tracking-[0.1em]">
            Manage your account preferences and visual presence.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-56 space-y-1 shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-[10px] font-bold capitalize tracking-[0.1em] transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-white"
                  : "text-muted hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm"
              }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <div className="bg-white dark:bg-card-dark rounded-2xl shadow-sm border border-slate-100 dark:border-border-dark overflow-hidden">
            {/* ACCOUNT TAB */}
            {activeTab === "profile" && (
              <div className="p-6 md:p-8 space-y-8">
                <div className="flex flex-col lg:flex-row items-center gap-6 pb-8 border-b border-slate-50 dark:border-border-dark/50 text-center lg:text-left">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm transition-transform group-hover:scale-[1.02] duration-500">
                      {user?.profile_pic ? (
                        <img
                          src={
                            user.profile_pic?.startsWith("http") ||
                            user.profile_pic?.startsWith("data:")
                              ? user.profile_pic
                              : `${API_URL}/${user.profile_pic}`
                          }
                          className="w-full h-full object-cover"
                          alt="Profile"
                        />
                      ) : (
                        <span className="text-3xl font-bold text-primary opacity-50">
                          {user?.username?.[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center cursor-pointer shadow-lg hover:brightness-110 active:scale-95 transition-all">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "profile_pic")}
                      />
                    </label>
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white capitalize tracking-tight">
                      {user?.username}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-medium truncate max-w-[250px] mx-auto lg:mx-0">
                      {user?.email}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3 justify-center lg:justify-start">
                      <span className="px-2.5 py-1 bg-primary/10 text-primary text-[9px] font-bold capitalize tracking-[0.1em] rounded-lg border border-primary/20">
                        {user?.role} Account
                      </span>
                      <span
                        className={`px-2.5 py-1 text-[9px] font-bold capitalize tracking-[0.1em] rounded-lg border ${user?.email_verified ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}
                      >
                        {user?.email_verified ? "Verified" : "Unverified"}
                      </span>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                        Username
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-primary/50 outline-none transition-all text-[13px] font-medium"
                        value={profileData.username}
                        onChange={(e) =>
                          setProfileData({
                            ...profileData,
                            username: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-primary/50 outline-none transition-all text-[13px] font-medium opacity-70"
                        value={profileData.email}
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider ml-1">
                      Gender
                    </label>
                    <div className="flex gap-3">
                      {["male", "female", "other"].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() =>
                            setProfileData({ ...profileData, gender: g })
                          }
                          className={`flex-1 py-2.5 rounded-xl border-2 text-[11px] font-bold uppercase tracking-wider transition-all ${
                            profileData.gender === g
                              ? "bg-primary/5 border-primary text-primary"
                              : "border-gray-50 dark:border-gray-900 text-gray-400 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-3 bg-primary text-white text-[10px] font-bold rounded-xl shadow-lg shadow-primary/10 hover:brightness-110 active:scale-95 transition-all w-fit disabled:opacity-50 capitalize tracking-[0.1em]"
                  >
                    {saving ? "Updating..." : "Save Changes"}
                  </button>
                </form>
              </div>
            )}

            {/* PUBLIC PROFILE TAB */}
            {activeTab === "public_profile" && (
              <div className="p-6 sm:p-8 space-y-8">
                <div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white mb-1">
                    Public Persona
                  </h2>
                  <p className="text-[10px] text-gray-500 font-medium">
                    Control how the world sees your affiliate brand.
                  </p>
                </div>

                <form
                  onSubmit={handleUpdatePublicProfile}
                  className="space-y-8"
                >
                  {/* Banner Uploads */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-widest ml-1">
                        Cover Identity (Header)
                      </label>
                      <div className="relative h-40 rounded-2xl bg-slate-50 dark:bg-slate-900 overflow-hidden border-2 border-dashed border-slate-100 dark:border-slate-800 group">
                        {previews.cover ? (
                          <img
                            src={
                              previews.cover?.startsWith("data:") ||
                              previews.cover?.startsWith("http")
                                ? previews.cover
                                : `${API_URL}/${previews.cover}`
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <ImageIcon className="w-8 h-8 mb-2" />
                            <span className="text-[10px] font-bold uppercase">
                              Click to upload banner
                            </span>
                          </div>
                        )}
                        <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-xs font-black uppercase">
                          <Upload className="w-5 h-5 mr-2" /> Change Cover
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, "cover_image")}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black text-gray-700 dark:text-gray-300 ml-1">
                        Timed Ad Banner
                      </label>
                      <div className="relative h-40 rounded-[2rem] bg-gray-50 dark:bg-gray-900 overflow-hidden border-2 border-dashed border-gray-200 dark:border-gray-700 group">
                        {previews.ad_banner ? (
                          <img
                            src={
                              previews.ad_banner?.startsWith("data:") ||
                              previews.ad_banner?.startsWith("http")
                                ? previews.ad_banner
                                : `${API_URL}/${previews.ad_banner}`
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                            <ImageIcon className="w-8 h-8 mb-2" />
                            <span className="text-[10px] font-bold uppercase">
                              Click to upload ad banner
                            </span>
                          </div>
                        )}
                        <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-xs font-black uppercase">
                          <Upload className="w-5 h-5 mr-2" /> Change Ad
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) =>
                              handleFileChange(e, "ad_banner_image")
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="space-y-3">
                    <label className="text-sm font-black text-gray-700 dark:text-gray-300 ml-1">
                      Professional Bio
                    </label>
                    <textarea
                      rows="4"
                      className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all font-medium resize-none placeholder:text-gray-400"
                      placeholder="Share your story with your audience..."
                      value={publicProfileData.bio}
                      onChange={(e) =>
                        setPublicProfileData({
                          ...publicProfileData,
                          bio: e.target.value,
                        })
                      }
                    ></textarea>
                  </div>

                  {/* Social Links */}
                  <div className="space-y-6">
                    <label className="text-sm font-black text-gray-700 dark:text-gray-300 ml-1">
                      Social Connect
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative">
                        <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 text-primary w-5 h-5" />
                        <input
                          type="url"
                          placeholder="Facebook URL"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium"
                          value={publicProfileData.social_links.facebook}
                          onChange={(e) =>
                            setPublicProfileData({
                              ...publicProfileData,
                              social_links: {
                                ...publicProfileData.social_links,
                                facebook: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="relative">
                        <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-500 w-5 h-5" />
                        <input
                          type="url"
                          placeholder="Instagram URL"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium"
                          value={publicProfileData.social_links.instagram}
                          onChange={(e) =>
                            setPublicProfileData({
                              ...publicProfileData,
                              social_links: {
                                ...publicProfileData.social_links,
                                instagram: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="relative">
                        <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 w-5 h-5" />
                        <input
                          type="url"
                          placeholder="X (Twitter) URL"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium"
                          value={publicProfileData.social_links.twitter}
                          onChange={(e) =>
                            setPublicProfileData({
                              ...publicProfileData,
                              social_links: {
                                ...publicProfileData.social_links,
                                twitter: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="relative">
                        <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 w-5 h-5" />
                        <input
                          type="url"
                          placeholder="Youtube URL"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium"
                          value={publicProfileData.social_links.youtube}
                          onChange={(e) =>
                            setPublicProfileData({
                              ...publicProfileData,
                              social_links: {
                                ...publicProfileData.social_links,
                                youtube: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="md:col-span-2 relative">
                        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="url"
                          placeholder="Website URL"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium"
                          value={publicProfileData.social_links.website}
                          onChange={(e) =>
                            setPublicProfileData({
                              ...publicProfileData,
                              social_links: {
                                ...publicProfileData.social_links,
                                website: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-10 py-4 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-widest text-xs"
                  >
                    {saving ? "Saving Changes..." : "Update Storefront"}
                  </button>
                </form>
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === "security" && (
              <div className="p-6 md:p-10 space-y-10">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-secondary dark:text-white mb-2 uppercase tracking-tight">
                    Vault & Shield
                  </h3>
                  <p className="text-[9px] text-muted font-bold uppercase tracking-widest">
                    Lock down your account with advanced security protocols.
                  </p>
                </div>

                {user?.google_id ? (
                  <div className="p-8 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-3xl flex flex-col items-center text-center gap-4">
                    <Globe className="w-10 h-10 text-primary animate-pulse" />
                    <div>
                      <h4 className="font-black text-secondary dark:text-white uppercase tracking-tight">
                        Connected via Google
                      </h4>
                      <p className="text-[10px] text-muted font-bold uppercase tracking-widest leading-loose mt-2">
                        Your account is managed via Google OAuth. To secure or
                        update your credentials, please visit your Google
                        Account security dashboard.
                      </p>
                    </div>
                    <a
                      href="https://myaccount.google.com/security"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-2 bg-white dark:bg-slate-800 text-[9px] font-black uppercase tracking-widest rounded-full border border-slate-100 dark:border-slate-700 hover:bg-slate-50 transition-all"
                    >
                      Google Security Hub
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-8">
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[9px] font-bold text-muted uppercase tracking-widest ml-1">
                          Current Password
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="••••••••"
                          className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all font-medium"
                          value={passwordData.oldPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              oldPassword: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-sm font-black text-gray-700 dark:text-gray-300 ml-1">
                            New Password
                          </label>
                          <input
                            type="password"
                            required
                            placeholder="••••••••"
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all font-medium"
                            value={passwordData.newPassword}
                            onChange={(e) =>
                              setPasswordData({
                                ...passwordData,
                                newPassword: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-3">
                          <label className="text-sm font-black text-gray-700 dark:text-gray-300 ml-1">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            required
                            placeholder="••••••••"
                            className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-900 border-none outline-none focus:ring-2 focus:ring-primary transition-all font-medium"
                            value={passwordData.confirmPassword}
                            onChange={(e) =>
                              setPasswordData({
                                ...passwordData,
                                confirmPassword: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-10 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-widest"
                    >
                      Update Password
                    </button>
                  </form>
                )}

                <div className="pt-10 border-t border-gray-50 dark:border-gray-700 space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-8 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/20">
                    <div className="space-y-1">
                      <h4 className="font-black text-gray-900 dark:text-white flex items-center gap-3 text-base">
                        Two-Factor Authentication
                        {user?.is_2fa_enabled && (
                          <Check className="w-5 h-5 text-green-500" />
                        )}
                      </h4>
                      <p className="text-[10px] text-blue-600/70 dark:text-blue-400 font-bold uppercase tracking-[2px]">
                        Ultimate Security Layer
                      </p>
                    </div>
                    {user?.is_2fa_enabled ? (
                      <button
                        onClick={start2FADisable}
                        disabled={saving}
                        className="px-8 py-3.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl font-black text-sm hover:bg-red-500 hover:text-white transition-all shadow-sm"
                      >
                        Disable 2FA
                      </button>
                    ) : (
                      <button
                        onClick={() => setIs2FAModalOpen(true)}
                        disabled={saving}
                        className="px-8 py-3.5 bg-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-primary/25 hover:scale-105 transition-all uppercase tracking-widest"
                      >
                        Configure 2FA
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SESSIONS TAB */}
            {activeTab === "sessions" && (
              <div className="p-6 md:p-10 space-y-8">
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter">
                    Active Sessions
                  </h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Control where you're logged in and flush out unauthorized
                    access.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {sessions.length === 0 ? (
                    <div className="py-20 text-center bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <Monitor className="w-12 h-12 text-slate-100 dark:text-slate-800 mx-auto mb-4" />
                      <p className="text-muted font-bold uppercase tracking-widest text-[10px]">
                        No active sessions found.
                      </p>
                    </div>
                  ) : (
                    sessions.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-transparent hover:border-primary/20 hover:bg-white dark:hover:bg-slate-800 transition-all duration-300 group"
                      >
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors shadow-sm border border-slate-100 dark:border-slate-800 shrink-0">
                          {s.user_agent?.toLowerCase().includes("mobile") ? (
                            <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
                          ) : (
                            <Monitor className="w-5 h-5 sm:w-6 sm:h-6" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 w-full">
                          <div className="flex items-center justify-between sm:justify-start gap-3">
                            <h4 className="font-black text-gray-900 dark:text-white truncate text-xs sm:text-sm">
                              {s.user_agent || "Unknown Device"}
                            </h4>
                            {s.isCurrent && (
                              <span className="px-2 py-0.5 bg-green-500 text-white text-[7px] sm:text-[8px] font-black rounded-full uppercase tracking-widest animate-pulse shrink-0">
                                Online
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-1 mt-2 font-bold uppercase overflow-hidden">
                            <span className="flex items-center gap-1.5 text-[8px] sm:text-[9px] text-gray-400 truncate">
                              <MapPin className="w-3 h-3" /> {s.ip_address}
                            </span>
                            <span className="flex items-center gap-1.5 text-[8px] sm:text-[9px] text-gray-400 truncate">
                              <Clock className="w-3 h-3" /> Expiry:{" "}
                              {new Date(s.expires).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {!s.isCurrent && (
                          <button
                            onClick={() => {
                              setSelectedSessionId(s.id);
                              setIsRevokeModalOpen(true);
                            }}
                            className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-500 rounded-xl sm:rounded-2xl transition-all self-end sm:self-center lg:opacity-0 group-hover:opacity-100 shadow-sm shrink-0"
                          >
                            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-6">
                  <button
                    onClick={async () => {
                      if (window.confirm("Flush all other active sessions?")) {
                        setSaving(true);
                        try {
                          await api.get("/api/auth/user/log_out_from_all");
                          toast.success("All other sessions flushed!");
                          fetchUserData();
                        } finally {
                          setSaving(false);
                        }
                      }
                    }}
                    className="px-8 py-4 bg-red-50/50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white text-xs font-black rounded-2xl transition-all flex items-center gap-3 uppercase tracking-widest shadow-sm"
                  >
                    Kill All Other Sessions
                  </button>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === "notifications" && (
              <div className="p-6 md:p-10 space-y-6 text-center py-24">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                  <Bell className="w-12 h-12 text-primary" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
                  Intelligent Alerts
                </h3>
                <p className="text-xs text-gray-500 font-medium max-w-sm mx-auto">
                  We're fine-tuning the ultimate notification engine. You'll
                  soon have pixel-perfect control over every buzz.
                </p>
                <div className="mt-10">
                  <span className="px-8 py-3 bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-[3px] rounded-full border border-gray-100 dark:border-gray-800">
                    Under Calibration
                  </span>
                </div>
              </div>
            )}

            {/* NEWSLETTER TAB */}
            {activeTab === "newsletter" && (
              <div className="p-6 md:p-10 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="relative">
                  <div className="absolute -left-4 top-0 w-1 h-12 bg-primary rounded-full opacity-50"></div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter leading-none">
                    Intelligence Stream
                  </h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Curated market insights delivered to your dashboard and
                    inbox.
                  </p>
                </div>

                {/* Main Status Hub */}
                <div className="relative group p-1">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                  <div className="relative p-7 sm:p-8 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800/50 backdrop-blur-xl flex flex-col xl:flex-row items-center gap-8 text-center xl:text-left shadow-2xl shadow-slate-200/50 dark:shadow-none">
                    <div className="relative shrink-0">
                      <div
                        className={`w-20 h-20 rounded-xl flex items-center justify-center transition-all duration-700 ${newsletterStatus === "subscribed" ? "bg-primary text-white rotate-12" : "bg-slate-100 dark:bg-slate-800 text-slate-400 rotate-0"}`}
                      >
                        <Mail
                          className={`w-10 h-10 ${newsletterStatus === "subscribed" ? "animate-bounce" : ""}`}
                        />
                      </div>
                      {newsletterStatus === "subscribed" && (
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white shadow-xl shadow-emerald-500/30 animate-pulse">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex flex-wrap items-center justify-center xl:justify-start gap-3">
                        <h4 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                          Stay in the Loop
                        </h4>
                        {newsletterStatus === "subscribed" ? (
                          <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-600 text-[10px] font-black rounded-full uppercase tracking-widest border border-emerald-500/20">
                            Active Engine
                          </span>
                        ) : (
                          <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-black rounded-full uppercase tracking-widest">
                            Engine Halted
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted font-bold leading-relaxed uppercase tracking-widest max-w-xl opacity-70">
                        Get weekly deep-dives into high-performing affiliate
                        niches, technical platform optimizations, and exclusive
                        early access to new monetization features.
                      </p>
                    </div>

                    <div className="shrink-0">
                      {newsletterStatus === "subscribed" ? (
                        <button
                          onClick={handleToggleNewsletter}
                          disabled={saving}
                          className="group/btn relative px-6 py-3 bg-white dark:bg-slate-800 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl border border-red-100 dark:border-red-900/30 hover:bg-red-500 hover:text-white transition-all shadow-xl hover:shadow-red-500/20 overflow-hidden"
                        >
                          <span className="relative z-10 flex items-center gap-3">
                            <XCircle className="w-4 h-4" /> Terminate Stream
                          </span>
                        </button>
                      ) : (
                        <button
                          onClick={handleToggleNewsletter}
                          disabled={saving}
                          className="group/btn relative px-8 py-3 bg-primary text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-xl shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all overflow-hidden"
                        >
                          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 transform translate-y-full group-hover/btn:translate-y-0 transition-transform"></div>
                          <span className="relative z-10 flex items-center gap-3">
                            <RefreshCcw className="w-4 h-4 animate-spin-slow" />{" "}
                            Initialize Subscription
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Benefits Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      icon: <TrendingUp className="w-5 h-5" />,
                      title: "Weekly Insights",
                      desc: "High-velocity product recommendations and market trends.",
                      color: "bg-blue-50 text-blue-500",
                    },
                    {
                      icon: <Smartphone className="w-5 h-5" />,
                      title: "Early Access",
                      desc: "Beta testing opportunities for new dashboard tools.",
                      color: "bg-purple-50 text-purple-500",
                    },
                    {
                      icon: <Shield className="w-5 h-5" />,
                      title: "Security Alerts",
                      desc: "Immediate updates on account safety and global policy changes.",
                      color: "bg-emerald-50 text-emerald-500",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-6 bg-white dark:bg-card-dark rounded-2xl border border-slate-100 dark:border-border-dark hover:border-primary/30 transition-all shadow-sm group"
                    >
                      <div
                        className={`p-3 ${item.color} dark:bg-gray-800 rounded-xl w-fit mb-4 group-hover:scale-110 transition-transform`}
                      >
                        {item.icon}
                      </div>
                      <h5 className="text-[11px] font-black text-secondary dark:text-white uppercase tracking-widest mb-1.5">
                        {item.title}
                      </h5>
                      <p className="text-[10px] text-muted font-bold uppercase tracking-widest leading-loose opacity-60">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center">
                  <p className="text-[9px] text-muted font-black uppercase tracking-[3px]">
                    Member since{" "}
                    {new Date(user?.created_at).toLocaleDateString()} • No Spam
                    Policy Active
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Danger Zone */}
          <div className="mt-12 p-10 bg-danger/5 dark:bg-danger/10 rounded-2xl border border-danger/20 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-danger/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <h4 className="text-danger font-bold mb-4 flex items-center gap-3 text-sm uppercase tracking-widest">
              <ShieldAlert className="w-5 h-5" /> Forbidden Zone
            </h4>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
              <p className="text-[13px] text-gray-500 dark:text-gray-400 font-medium max-w-lg leading-relaxed">
                Deleting your account is permanent. This will incinerate all
                your affiliate links, products, earnings history, and custom
                storefront. Trace data cannot be restored.
              </p>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-8 py-5 bg-red-600 text-white font-black rounded-[2rem] hover:bg-red-700 transition-all shadow-2xl shadow-red-200 dark:shadow-none whitespace-nowrap uppercase tracking-widest text-xs"
              >
                Erase Account Permanently
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2FA SETUP MODAL */}
      <Modal
        isOpen={is2FAModalOpen}
        onClose={() => {
          setIs2FAModalOpen(false);
          setTwoFAStep("method");
        }}
        title="Level Up Security"
      >
        {twoFAStep === "method" ? (
          <div className="space-y-6">
            <p className="text-sm text-gray-500 font-medium text-center mb-8">
              Choose your preferred encryption bridge.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => start2FASetup("app")}
                className="flex items-center gap-5 p-6 rounded-[2rem] bg-gray-50 dark:bg-gray-800 hover:bg-primary hover:text-white transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-900 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                  <QrCode className="w-7 h-7" />
                </div>
                <div className="text-left">
                  <h4 className="font-black uppercase tracking-tight text-sm">
                    Authenticator App
                  </h4>
                  <p className="text-[10px] font-bold opacity-60">
                    Authy, Google or Microsoft
                  </p>
                </div>
              </button>
              <button
                onClick={() => start2FASetup("email")}
                className="flex items-center gap-5 p-6 rounded-[2rem] bg-gray-50 dark:bg-gray-800 hover:bg-primary hover:text-white transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-900 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                  <Mail className="w-7 h-7" />
                </div>
                <div className="text-left">
                  <h4 className="font-black uppercase tracking-tight text-sm">
                    Email OTP
                  </h4>
                  <p className="text-[10px] font-bold opacity-60">
                    Codes sent to your inbox
                  </p>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {twoFAMethod === "app" && qrCodeData && (
              <div className="flex flex-col items-center gap-6">
                <div className="p-4 bg-white rounded-[2.5rem] shadow-2xl ring-8 ring-gray-50 dark:ring-gray-800">
                  <img src={qrCodeData} alt="2FA QR" className="w-48 h-48" />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase text-center leading-relaxed">
                  Scan the code above with your app, then enter the 6-digit sync
                  key below.
                </p>
              </div>
            )}
            <div className="space-y-4">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest block text-center">
                Verification Code
              </label>
              <input
                type="text"
                maxLength="6"
                placeholder="000000"
                className="w-full text-center text-3xl font-black tracking-[1rem] py-6 rounded-[2rem] bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-4 focus:ring-primary/20 transition-all"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
              />
              <button
                onClick={verify2FASetup}
                disabled={saving}
                className="w-full py-5 bg-primary text-white font-black rounded-[2rem] shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all text-xs uppercase tracking-[3px]"
              >
                {saving ? "Verifying..." : "Initialize Security"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* 2FA DISABLE MODAL */}
      <Modal
        isOpen={is2FADisableModalOpen}
        onClose={() => setIs2FADisableModalOpen(false)}
        title="Deactivate Shield"
      >
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-500 mb-6">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <p className="text-sm text-gray-500 font-medium">
              Verify your identity to disable 2FA. We've sent a code to your
              email.
            </p>
          </div>
          <div className="space-y-4">
            <input
              type="text"
              maxLength="6"
              placeholder="000000"
              className="w-full text-center text-2xl font-black tracking-[1rem] py-5 rounded-[2rem] bg-gray-50 dark:bg-gray-800 border-none outline-none"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
            />
            <button
              onClick={verify2FADisable}
              disabled={saving}
              className="w-full py-5 bg-red-600 text-white font-black rounded-[2rem] shadow-xl shadow-red-200 dark:shadow-none hover:bg-red-700 transition-all text-xs uppercase tracking-widest"
            >
              Confirm Deactivation
            </button>
          </div>
        </div>
      </Modal>

      {/* DELETE ACCOUNT MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Final Confirmation"
      >
        <div className="space-y-8 text-center">
          <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto text-red-600 animate-bounce">
            <AlertTriangle className="w-12 h-12" />
          </div>
          <div className="space-y-4">
            <h4 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">
              Are you absolutely sure?
            </h4>
            <p className="text-sm text-gray-500 font-medium leading-relaxed">
              This action is irreversible. All your digital assets on this
              platform will be permanently purged.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleDeleteAccount}
              disabled={saving}
              className="w-full py-5 bg-red-600 text-white font-black rounded-[2rem] shadow-2xl shadow-red-200 dark:shadow-none hover:bg-red-700 transition-all uppercase tracking-widest text-xs"
            >
              Yes, Delete My Soul
            </button>
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="w-full py-5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-black rounded-[2rem] hover:bg-gray-200 transition-all uppercase tracking-widest text-xs"
            >
              No, Keep My Account
            </button>
          </div>
        </div>
      </Modal>

      {/* REVOKE SESSION MODAL */}
      <Modal
        isOpen={isRevokeModalOpen}
        onClose={() => setIsRevokeModalOpen(false)}
        title="Force Logout"
      >
        <div className="space-y-8 text-center">
          <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto text-primary mb-6">
            <LogOut className="w-10 h-10" />
          </div>
          <p className="text-sm text-gray-500 font-medium leading-relaxed">
            Disconnect this device immediately? They will need to log in again
            to gain access.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleRevokeSession}
              disabled={saving}
              className="w-full py-5 bg-primary text-white font-black rounded-[2rem] shadow-xl shadow-primary/30 hover:scale-[1.02] transition-all uppercase tracking-widest text-xs"
            >
              Revoke Access
            </button>
            <button
              onClick={() => setIsRevokeModalOpen(false)}
              className="w-full py-5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-black rounded-[2rem] hover:bg-gray-200 transition-all uppercase tracking-widest text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
