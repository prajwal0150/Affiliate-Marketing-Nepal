import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../config/axios_config";
import { sanitizeInputStandard, isValidEmail } from "../../utils/sanitize";
import { Chrome, Eye, EyeOff, ArrowLeft, X } from "lucide-react";
import logo from "/icon_logo.png";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFACode, setTwoFACode] = useState(["", "", "", "", "", ""]);
  const [twoFAMethod, setTwoFAMethod] = useState(""); // app or email

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const requires2FA = params.get("rotcaf");
    const method = params.get("dohtem");

    if (requires2FA === "true") {
      const cleanMethod = method ? method.replace(/['"]+/g, "") : "";
      setTwoFAMethod(cleanMethod);
      setShow2FAModal(true);
      toast.success("2FA code required for Google Login");
      // Clean up the URL
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let sanitizedValue = value;

    // Sanitize text inputs (email and password)
    if (type !== "checkbox" && (name === "email" || name === "password")) {
      sanitizedValue = sanitizeInputStandard(value);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : sanitizedValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email format
    if (!isValidEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/user/login", formData);

      if (response.data.success) {
        // Check if 2FA is required
        if (response.data.requires2FA) {
          setTwoFAMethod(response.data.method);
          setShow2FAModal(true);
          toast.success("2FA code required");
        } else {
          toast.success(response.data.message || "Login successful!");
          navigate("/dashboard/client");
        }
      }
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:4000/api/auth/google";
  };

  const handle2FACodeChange = (index, value) => {
    if (value.length > 1) value = value[0];
    const newCode = [...twoFACode];
    newCode[index] = value;
    setTwoFACode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`twofa-${index + 1}`)?.focus();
    }
  };

  const handle2FAVerify = async () => {
    const code = twoFACode.join("");
    if (code.length !== 6) {
      toast.error("Please enter complete 6-digit code");
      return;
    }

    try {
      const response = await api.post("/api/auth/user/2fa_login_verify", {
        token: code,
        method: twoFAMethod,
        rememberMe: formData.rememberMe,
      });

      if (response.data.success) {
        toast.success("Login successful!");
        setShow2FAModal(false);
        navigate("/dashboard/client");
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "2FA verification failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-card-light dark:bg-card-dark rounded-2xl shadow-elevated overflow-hidden flex flex-col md:flex-row">
        {/* Left Side - Welcome Section */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-primary to-primary-light text-white">
          <div className="mb-6 flex flex-col items-center gap-3 lg:flex-row">
            <div className="w-12 h-12 bg-white text-primary font-bold text-xl rounded-xl flex items-center justify-center">
              <img
                src={logo}
                alt="logo"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              <Link to="/">Affiliate Marketing Nepal</Link>
            </h1>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight leading-tight">
            Welcome Back!
          </h2>
          <p className="text-sm md:text-base font-medium opacity-80 mb-8 max-w-sm">
            Sign in to showcase and centralize your affiliate products in one
            place.
          </p>
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="Shopping Illustration"
            className="w-3/4 max-w-sm mx-auto md:mx-0"
          />
        </div>

        {/* Right Side - Login Form */}
        <div className="md:w-1/2 p-6 md:p-10 flex flex-col justify-center">
          {/* Google Login */}
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white dark:bg-card-dark border border-border-light dark:border-border-dark text-text-light dark:text-text-dark flex items-center justify-center gap-3 px-5 py-3 rounded-xl font-medium transition-all duration-200 group mb-6 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <Chrome className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="text-sm md:text-base">Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-light dark:border-border-dark"></div>
            </div>
            <div className="relative flex justify-center text-xs md:text-sm">
              <span className="px-3 bg-card-light dark:bg-card-dark text-muted">
                or use email
              </span>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-3"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-light dark:text-text-dark placeholder-muted focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-3"
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-light dark:text-text-dark placeholder-muted focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-medium">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-border-light dark:border-border-dark text-primary focus:ring-primary focus:ring-2 cursor-pointer"
                />
                <span className="text-text-light dark:text-text-dark">
                  Remember me
                </span>
              </label>
              <Link
                to="/reset-password"
                className="text-primary hover:text-primary-hover transition-colors"
              >
                Forgot?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-lg  transition-all duration-300 mt-4 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center text-xs md:text-sm">
            <span className="text-muted">Don't have an account? </span>
            <Link
              to="/register"
              className="font-semibold text-primary hover:underline"
            >
              Sign up
            </Link>
          </div>

          <div className="text-center mt-6">
            <Link
              to="/"
              className="text-xs md:text-sm text-muted hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* 2FA Modal */}
      {show2FAModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 md:p-8 w-full max-w-md shadow-lg relative">
            <h2 className="text-xl md:text-2xl font-bold mb-4 text-text-light dark:text-text-dark">
              Two-Factor Authentication
            </h2>
            <p className="text-xs md:text-sm mb-6 text-text-light dark:text-text-dark">
              Enter the 6-digit authentication code from your authenticator app
              to complete your login.
            </p>

            <div className="flex justify-between gap-2 mb-4">
              {twoFACode.map((digit, index) => (
                <input
                  key={index}
                  id={`twofa-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handle2FACodeChange(index, e.target.value)}
                  className="w-10 h-10 md:w-12 md:h-12 text-center text-lg md:text-xl rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ))}
            </div>

            <div className="flex justify-end items-center">
              <button
                onClick={handle2FAVerify}
                className="bg-gradient-to-r from-primary to-primary-hover px-6 py-2 rounded-lg text-white font-semibold text-sm md:text-base hover:shadow-lg transition-all"
              >
                Verify
              </button>
            </div>

            <button
              onClick={() => setShow2FAModal(false)}
              className="absolute top-3 right-3 text-muted hover:text-primary"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
