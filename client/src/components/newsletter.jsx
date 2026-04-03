import { useState, useEffect } from "react";
import api from "../config/axios_config";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in to auto-fill or handle state
    const checkAuthStatus = async () => {
      try {
        const res = await api.get("/api/auth/check/general");
        if (res.data.success && res.data.auth) {
          setUser(res.data.userData);
          setEmail(res.data.userData.email || "");
        }
      } catch (err) {
        // Not logged in, that's fine for initial load
        setUser(null);
      }
    };
    checkAuthStatus();
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to subscribe to our newsletter.");
      // Small delay to allow toast to show before redirect
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    try {
      const res = await api.post("/api/marketing/subscribe", { email });
      if (res.data.success) {
        toast.success(res.data.message);
        // If they subscribed, we don't clear it because it's their email, 
        // but maybe just show a success state
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      // The interceptor might already show a toast for 401
      if (err.response?.status !== 401) {
        toast.error(err.response?.data?.message || "Something went wrong.");
      }
    }
  };

  return (
    <section className="py-16 bg-gradient-to-br from-primary to-primary-hover fade-in-viewport">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 animate-on-scroll">
          {user ? `Welcome Back, ${user.username}!` : "Join 5,000+ Nepali Affiliates"}
        </h2>
        <p className="text-white opacity-90 text-lg mb-8 animate-on-scroll">
          {user 
            ? "Stay updated with our latest strategies and high-performing links." 
            : "Get tips, strategies, and updates delivered to your inbox (Requires Sign-in)"}
        </p>

        <form
          onSubmit={handleNewsletterSubmit}
          className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto scale-in-viewport"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            readOnly={!!user} // Only editable if not logged in (though we'd redirect them anyway)
            className={`flex-1 px-6 py-4 rounded-lg text-text-light focus:outline-none focus:ring-2 focus:ring-white transition-all ${user ? 'opacity-80 bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
          />
          <button
            type="submit"
            className="bg-white text-primary px-8 py-4 rounded-lg font-semibold hover:bg-back-light transition-all shadow-lg hover:shadow-white/10 active:scale-95"
          >
            {user ? "Subscribe Now" : "Sign in to Join"}
          </button>
        </form>

        <p className="text-white opacity-80 text-sm mt-4">
          No spam. Unsubscribe anytime from your dashboard.
        </p>
      </div>
    </section>
  );
};

export default Newsletter;
