import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Instagram,
  Youtube,
  Twitter,
  Facebook,
  ExternalLink,
  X,
  ShoppingBag,
  Tag,
  Globe,
  Star,
  Eye,
  Heart,
  Share2,
  ChevronRight,
  Zap,
  Crown,
  Sparkles,
  Package,
  BadgePercent,
  Shield,
} from "lucide-react";
import api, { API_URL } from "../../config/axios_config";
import LoadingScreen from "../../components/LoadingScreen";
import { toast } from "react-hot-toast";

/* ─────────────────────────────────────────────
   AD MODAL TIMER LOGIC  (15 min via localStorage)
 ───────────────────────────────────────────── */
const AD_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes
const AD_STORAGE_KEY = "adModal_lastClosed";

function shouldShowAd() {
  try {
    const raw = localStorage.getItem(AD_STORAGE_KEY);
    if (!raw) return true;
    const last = new Date(raw).getTime();
    return Date.now() - last >= AD_COOLDOWN_MS;
  } catch {
    return true;
  }
}

function markAdClosed() {
  try {
    localStorage.setItem(AD_STORAGE_KEY, new Date().toISOString());
  } catch {}
}

const PLAN_CONFIG = {
  free: {
    label: "Free",
    icon: <Zap className="w-3.5 h-3.5" />,
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-600 dark:text-gray-300",
    border: "border-gray-300 dark:border-gray-600",
  },
  pro: {
    label: "Pro",
    icon: <Star className="w-3.5 h-3.5" />,
    bg: "bg-blue-50 dark:bg-blue-900/20",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-300 dark:border-blue-700",
  },
  admin: {
    label: "Admin",
    icon: <Shield className="w-3.5 h-3.5" />,
    bg: "bg-purple-50 dark:bg-purple-900/20",
    text: "text-purple-600 dark:text-purple-400",
    border: "border-purple-300 dark:border-purple-700",
  },
};

const SocialIcon = ({ platform, className }) => {
  const icons = {
    instagram: <Instagram className={className} />,
    youtube: <Youtube className={className} />,
    twitter: <Twitter className={className} />,
    facebook: <Facebook className={className} />,
    website: <Globe className={className} />,
    globe: <Globe className={className} />,
  };
  return icons[platform?.toLowerCase()] || <Globe className={className} />;
};

const AdModal = ({ onClose, banner }) => {
  const handleClose = () => {
    markAdClosed();
    onClose();
  };

  if (!banner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={handleClose} />
      <div className="relative z-10 w-full max-w-sm sm:max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden animate-scale-in mx-4 font-outfit">
        <button onClick={handleClose} className="absolute top-4 right-4 z-20 w-9 h-9 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-md">
          <X className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        </button>
        
        <div className="relative h-56 overflow-hidden">
          {banner.image_url ? (
            <img 
              src={`${API_URL}${banner.image_url}`} 
              className="w-full h-full object-cover" 
              alt={banner.title} 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-white/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <h3 className="text-xl font-black text-white leading-tight drop-shadow-lg">{banner.title}</h3>
          </div>
        </div>

        <div className="p-8 text-center space-y-6">
          <p className="text-xs text-muted font-bold leading-relaxed uppercase tracking-widest">
            {banner.text_content || "Exclusive opportunity discovered within the network mesh."}
          </p>
          
          <div className="flex gap-4">
            <button 
              onClick={handleClose} 
              className="flex-1 py-4 rounded-xl border border-slate-100 dark:border-white/5 text-muted text-[10px] font-bold uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
            >
              Skip Session
            </button>
            <a 
              href={banner.button_link || "#"} 
              onClick={handleClose}
              className="flex-[1.5] py-4 rounded-xl bg-primary text-white text-[10px] font-bold uppercase tracking-widest shadow-xl shadow-primary/20 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {banner.button_text || "Engage Now"} <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [affiliateProducts, setAffiliateProducts] = useState([]);
  const [directProducts, setDirectProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("affiliate");
  const [banners, setBanners] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchAffiliateProducts = async (uid) => {
    try {
      const response = await api.get(`/api/affiliate/user-products/${uid}`);
      if (response.data.success) {
        setAffiliateProducts(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching affiliate products:", err);
    }
  };

  const [clickedThisSession, setClickedThisSession] = useState(new Set());

  // Load clicked links after storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("clicked_affiliate_ids");
      if (stored) {
        setClickedThisSession(new Set(JSON.parse(stored)));
      }
    } catch (e) {}
  }, []);

  // Persist storage
  useEffect(() => {
    localStorage.setItem("clicked_affiliate_ids", JSON.stringify(Array.from(clickedThisSession)));
  }, [clickedThisSession]);

  const handleProductClick = async (productId) => {
    if (clickedThisSession.has(productId)) return;

    try {
      const res = await api.post(`/api/affiliate/products/${productId}/click`);
      
      setClickedThisSession(prev => new Set(prev).add(productId));
      
      // ONLY Update local count if the server actually counted it
      if (res.data.success && res.data.counted) {
        setAffiliateProducts(prev => 
          prev.map(p => p.id === productId ? { ...p, clicks: (p.clicks || 0) + 1 } : p)
        );
      }
    } catch (err) {
      console.error("Error tracking click:", err);
    }
  };

  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const profileRes = await api.get(`/api/profile/${slug}`);
        if (profileRes.data.success) {
          const userData = profileRes.data.data;
          setProfile(userData);
          
          fetchAffiliateProducts(userData.user_id);

          // Fetch direct products
          const directRes = await api.get(`/api/profile/${slug}/products`);
          if (directRes.data.success) {
            setDirectProducts(directRes.data.data);
          }

          // Fetch Banners for the Ad Modal
          const bannerRes = await api.get("/api/banners?status=active");
          if (bannerRes.data.success) {
            setBanners(bannerRes.data.data);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || "User not found");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [slug]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (shouldShowAd()) setShowModal(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <LoadingScreen />;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
        <Link to="/" className="bg-primary text-white px-6 py-2 rounded-lg font-semibold">Back Home</Link>
      </div>
    </div>
  );

  const plan = PLAN_CONFIG[profile?.role === 'admin' ? 'admin' : (profile?.plan_name?.toLowerCase() || 'free')] || PLAN_CONFIG.free;
  const coverImage = profile?.cover_image;
  const adBannerImage = profile?.ad_banner_image;

  const planLimits = typeof profile?.plan_limits === 'string' ? JSON.parse(profile.plan_limits) : profile?.plan_limits;
  const showAds = planLimits?.profile_ads_space || profile?.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 overflow-x-hidden">
      {showModal && <AdModal onClose={() => setShowModal(false)} banner={banners[0]} />}

      {/* ── BANNER ── */}
      <div className="relative h-40 sm:h-48 md:h-56 w-full overflow-hidden">
        {coverImage ? (
          <img src={coverImage.includes('googleusercontent.com') ? coverImage : `${API_URL}${coverImage}`} className="w-full h-full object-cover" alt="Banner" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-blue-600 to-purple-600">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px, 60px 60px" }} />
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="flex flex-col lg:flex-row gap-5 mb-6">
          {/* LEFT: Profile Card */}
          <div className="flex-1 min-w-0">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-800 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
                <div className="relative flex-shrink-0">
                  <div className="ring-4 ring-white dark:ring-gray-900 rounded-full shadow-lg w-20 h-20 sm:w-24 sm:h-24 bg-primary flex items-center justify-center text-white text-2xl font-bold">
                    {profile?.profile_pic ? (
                      <img src={profile.profile_pic.includes('googleusercontent.com') ? profile.profile_pic : `${API_URL}${profile.profile_pic}`} className="w-full h-full rounded-full object-cover" alt={profile.username} />
                    ) : (
                      profile?.username[0].toUpperCase()
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-tight truncate max-w-full">
                      {profile?.username}
                    </h1>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border flex-shrink-0 ${plan.bg} ${plan.text} ${plan.border}`}>
                      {plan.icon}
                      {plan.label}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 break-words">{profile?.bio || "No bio yet."}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(profile?.social_links || {}).map(([platform, url], i) => (
                      url ? (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105">
                          <SocialIcon platform={platform} className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline capitalize">{platform}</span>
                        </a>
                      ) : null
                    ))}
                  </div>
                </div>

                <div className="flex sm:flex-col gap-2 flex-shrink-0 self-start sm:self-center">
                  <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }} className="flex items-center gap-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md hover:scale-105 transition-all">
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Ad Space */}
          {showAds && (
            <div className="w-full lg:w-72 xl:w-80 flex-shrink-0">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-800 overflow-hidden h-full min-h-[140px]">
                {adBannerImage ? (
                  <img src={adBannerImage.includes('googleusercontent.com') ? adBannerImage : `${API_URL}${adBannerImage}`} className="w-full h-full object-cover" alt="Ad" />
                ) : (
                  <div className="h-full bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-blue-950/20 flex flex-col items-center justify-center p-6 text-center gap-3 relative">
                    <span className="absolute top-3 left-3 text-[9px] text-gray-400 font-bold capitalize tracking-[0.1em]">Ad</span>
                    <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg"><BadgePercent className="w-7 h-7 text-white" /></div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-base">Mega Sale Live!</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Up to 70% off on top brands</p>
                    </div>
                    <button className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-5 py-2 rounded-xl">Shop Now →</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── PRODUCTS SECTION ── */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-800 mb-12 overflow-hidden">
          <div className="flex items-center border-b border-gray-100 dark:border-gray-800 px-4 overflow-x-auto">
            <button onClick={() => setActiveTab("affiliate")} className={`relative flex items-center gap-2 px-6 py-5 text-[10px] font-bold capitalize tracking-[0.1em] transition-all ${activeTab === 'affiliate' ? 'text-primary' : 'text-gray-400'}`}>
              <Tag className="w-4 h-4" /> My Affiliates
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${activeTab === 'affiliate' ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800'}`}>{affiliateProducts.length}</span>
              {activeTab === 'affiliate' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
            <button onClick={() => setActiveTab("direct")} className={`relative flex items-center gap-2 px-6 py-5 text-[10px] font-bold capitalize tracking-[0.1em] transition-all ${activeTab === 'direct' ? 'text-primary' : 'text-gray-400'}`}>
              <ShoppingBag className="w-4 h-4" /> My Shop
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${activeTab === 'direct' ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800'}`}>{directProducts.length}</span>
              {activeTab === 'direct' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          </div>

          <div className="p-4 sm:p-6 text-center">
            {activeTab === "affiliate" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {affiliateProducts.length === 0 ? (
                  <div className="col-span-full py-20 text-gray-400 font-bold text-[10px] capitalize tracking-[0.1em]">No affiliate products yet.</div>
                ) : affiliateProducts.map((product) => (
                  <div key={product.id} className="group bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-slate-100 dark:border-gray-700/50 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="relative h-36 overflow-hidden bg-gray-200 dark:bg-gray-700">
                      {product.image_url ? (
                        <img src={`${API_URL}${product.image_url}`} className="w-full h-full object-cover" alt={product.name} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="text-gray-400" /></div>
                      )}
                      <span className="absolute top-2 left-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm">{product.provider_name || 'Affiliate'}</span>
                    </div>
                    <div className="p-5 text-left">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-3 line-clamp-2 capitalize tracking-tight group-hover:text-primary transition-colors">{product.name}</h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 capitalize tracking-[0.1em]"><Eye className="w-3.5 h-3.5" /> {product.clicks} clicks</div>
                        <a 
                          href={product.product_link} 
                          target="_blank" 
                          rel="noreferrer" 
                          onClick={() => handleProductClick(product.id)}
                          className="text-[10px] font-bold text-primary hover:gap-2 transition-all flex items-center gap-1 capitalize tracking-[0.1em]"
                        >
                          Visit Link <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "direct" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {directProducts.length === 0 ? (
                  <div className="col-span-full py-20 text-gray-400 font-bold text-[10px] capitalize tracking-[0.1em]">No products in shop yet.</div>
                ) : directProducts.map((product) => (
                  <div key={product.product_id} className="group bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-slate-100 dark:border-gray-700/50 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="relative h-36 overflow-hidden bg-gray-200 dark:bg-gray-700">
                      {product.images?.[0] ? (
                        <img src={`${API_URL}${product.images[0]}`} className="w-full h-full object-cover" alt={product.name} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Package className="text-gray-400" /></div>
                      )}
                      <span className="absolute top-2 left-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm">Shop</span>
                    </div>
                    <div className="p-5 text-left">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-1 line-clamp-2 capitalize tracking-tight group-hover:text-primary transition-colors">{product.name}</h4>
                      <p className="text-[10px] font-bold text-white mb-3">रु {parseFloat(product.price).toLocaleString()}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 capitalize tracking-[0.1em]">
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </div>
                        <Link to={`/product/${product.product_id}`} className="text-[10px] font-bold text-primary hover:gap-2 transition-all flex items-center gap-1 capitalize tracking-[0.1em]">View Details <ChevronRight className="w-3 h-3" /></Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
