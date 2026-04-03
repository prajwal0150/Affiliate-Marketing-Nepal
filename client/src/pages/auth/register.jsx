import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../config/axios_config";
import {
  sanitizeInputStandard,
  isValidEmail,
  isStrongPassword,
} from "../../utils/sanitize";
import { Chrome, Eye, EyeOff, ArrowLeft, X } from "lucide-react";
import logo from "/icon_logo.png";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    gender: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationCode, setVerificationCode] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    // Sanitize text inputs (username, email, and passwords)
    if (
      name === "username" ||
      name === "email" ||
      name === "password" ||
      name === "confirm_password"
    ) {
      sanitizedValue = sanitizeInputStandard(value);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: sanitizedValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email format
    if (!isValidEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (!isStrongPassword(formData.password)) {
      toast.error(
        "Password must be at least 8 to 30 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character",
      );
      return;
    }

    if (formData.password !== formData.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/user/register", formData);

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Registration successful! Please verify your email.",
        );
        setShowVerificationModal(true);
      }
    } catch (error) {
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    window.location.href = "http://localhost:4000/api/auth/google";
  };

  const handleVerificationCodeChange = (index, value) => {
    if (value.length > 1) value = value[0];
    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`verify-${index + 1}`)?.focus();
    }
  };

  const handleVerifyCode = async () => {
    const code = verificationCode.join("");
    if (code.length !== 6) {
      toast.error("Please enter complete 6-digit code");
      return;
    }

    try {
      const response = await api.post("/api/auth/user/email_verify", {
        email: formData.email,
        code,
      });

      if (response.data.success) {
        toast.success("Email verified successfully!");
        setShowVerificationModal(false);
        navigate("/login");
      }
    } catch (error) {
      console.error("Verification error:", error);
    }
  };

  const handleResendCode = async () => {
    try {
      const response = await api.post("/api/auth/user/email_verify_resend", {
        email: formData.email,
      });

      if (response.data.success) {
        toast.success("Verification code resent!");
        setVerificationCode(["", "", "", "", "", ""]);
      }
    } catch (error) {
      console.error("Resend error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-card-light dark:bg-card-dark rounded-2xl shadow-elevated overflow-hidden flex flex-col md:flex-row scale-95">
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
            <h1 className="text-2xl md:text-2xl font-bold">
              <Link to="/">Affiliate Marketing Nepal</Link>
            </h1>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight leading-tight">
            Join Us!
          </h2>
          <p className="text-sm md:text-base font-medium opacity-80 mb-8 max-w-sm">
            Create an account to showcase and centralize your affiliate
            products.
          </p>
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="Shopping Illustration"
            className="w-3/4 max-w-sm mx-auto md:mx-0"
          />
        </div>

        {/* Right Side - Register Form */}
        <div className="md:w-1/2 p-6 md:p-10 flex flex-col justify-center">
          {/* Google Register */}
          <button
            onClick={handleGoogleRegister}
            className="w-full bg-white dark:bg-card-dark border border-border-light dark:border-border-dark text-text-light dark:text-text-dark flex items-center justify-center gap-3 px-5 py-3 rounded-xl font-medium transition-all duration-200 group mb-6 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <Chrome className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="text-sm md:text-base">Sign up with Google</span>
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-light dark:border-border-dark"></div>
            </div>
            <div className="relative flex justify-center text-xs md:text-sm">
              <span className="px-3 bg-card-light dark:bg-card-dark text-muted">
                Or sign up with email
              </span>
            </div>
          </div>

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label
                htmlFor="username"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-2.5"
              >
                Full Name
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="John Doe"
                autoComplete="name"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-2.5"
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
                className="w-full px-4 py-2.5 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-2.5"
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
                  className="w-full px-4 py-2.5 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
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

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm_password"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-2.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirm_password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2.5 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Gender */}
            <div>
              <label
                htmlFor="gender"
                className="block text-[10px] font-bold text-muted dark:text-muted/80 uppercase tracking-widest mb-2.5"
              >
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              >
                <option value="" disabled>
                  Select your gender
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2 pt-2">
              <input
                type="checkbox"
                id="terms"
                required
                className="w-4 h-4 rounded border-border-light dark:border-border-dark text-primary focus:ring-primary focus:ring-2 mt-0.5"
              />
              <p className="text-xs md:text-sm text-text-light dark:text-text-dark">
                I agree to the{" "}
                <Link to="/terms" className="text-primary hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-lg transition-all duration-300 mt-4 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-5 text-center text-xs md:text-sm">
            <span className="text-muted">Already have an account? </span>
            <Link
              to="/login"
              className="text-primary font-semibold hover:underline"
            >
              Sign in
            </Link>
          </div>

          <div className="text-center mt-5">
            <Link
              to="/"
              className="text-xs md:text-sm text-muted hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* Email Verification Modal */}
      {showVerificationModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 md:p-8 w-full max-w-md shadow-lg relative">
            <h2 className="text-xl md:text-2xl font-bold mb-4 text-text-light dark:text-text-dark">
              Verify Your Email
            </h2>
            <p className="text-xs md:text-sm mb-6 text-text-light dark:text-text-dark">
              Enter the 6-digit code sent to your email.
            </p>

            <div className="flex justify-between gap-2 mb-4">
              {verificationCode.map((digit, index) => (
                <input
                  key={index}
                  id={`verify-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={(e) =>
                    handleVerificationCodeChange(index, e.target.value)
                  }
                  className="w-10 h-10 md:w-12 md:h-12 text-center text-lg md:text-xl rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ))}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={handleResendCode}
                className="text-xs md:text-sm text-primary hover:underline"
              >
                Resend Code
              </button>
              <button
                onClick={handleVerifyCode}
                className="bg-gradient-to-r from-primary to-primary-hover px-6 py-2 rounded-lg text-white font-semibold text-sm md:text-base hover:shadow-lg transition-all"
              >
                Verify
              </button>
            </div>

            <button
              onClick={() => setShowVerificationModal(false)}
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

export default Register;
