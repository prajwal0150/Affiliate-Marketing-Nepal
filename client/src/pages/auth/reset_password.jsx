import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../config/axios_config";
import { sanitizeInputStandard, isValidEmail } from "../../utils/sanitize";
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [passwords, setPasswords] = useState({
    password: "",
    confirm_password: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: Send verification code
  const handleSendCode = async (e) => {
    e.preventDefault();

    // Validate email format
    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/user/password_reset_req", {
        email,
      });

      if (response.data.success) {
        toast.success("Verification code sent to your email!");
        setCurrentStep(2);
      }
    } catch (error) {
      console.error("Send code error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify code
  const handleVerifyCode = async () => {
    const code = verificationCode.join("");
    if (code.length !== 6) {
      toast.error("Please enter complete 6-digit code");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/user/password_reset_verify", {
        email,
        code,
      });

      if (response.data.success) {
        toast.success("Code verified successfully!");
        setResetToken(response.data.token);
        setCurrentStep(3);
      }
    } catch (error) {
      console.error("Verify code error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Resend verification code
  const handleResendCode = async () => {
    try {
      const response = await api.post(
        "/api/auth/user/password_reset_code_resend",
        { email },
      );

      if (response.data.success) {
        toast.success("Verification code resent!");
        setVerificationCode(["", "", "", "", "", ""]);
      }
    } catch (error) {
      console.error("Resend code error:", error);
    }
  };

  // Step 3: Reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (passwords.password !== passwords.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/user/password_reset_final", {
        password: passwords.password,
        confirm_password: passwords.confirm_password,
        token: resetToken,
      });

      if (response.data.success) {
        toast.success("Password reset successfully!");
        setCurrentStep(4);
      }
    } catch (error) {
      console.error("Reset password error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (index, value) => {
    if (value.length > 1) value = value[0];
    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`code-${index + 1}`)?.focus();
    }
  };

  const updateStepIndicator = (step) => {
    return step <= currentStep
      ? "bg-green-500"
      : "bg-gray-300 dark:bg-gray-600";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-light to-back-light dark:from-background-dark dark:to-card-dark flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex flex-col md:flex-row rounded-2xl overflow-hidden shadow-elevated">
        {/* Left Card: Info */}
        <div className="md:flex md:flex-1 bg-primary dark:bg-primary/80 text-white flex-col justify-center p-8 md:p-12 space-y-6">
          <h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight leading-tight">
            Reset Your Password
          </h1>
          <p className="text-sm md:text-base font-medium opacity-80 max-w-sm">
            Follow the simple steps to recover your account and regain access to
            your affiliate marketing dashboard. Stay protected and in control.
          </p>
          <div className="space-y-3 flex flex-col">
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full ${updateStepIndicator(1)} flex items-center justify-center font-bold text-white`}
              >
                1
              </div>
              <span className="text-sm md:text-base">Email Verification</span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full ${updateStepIndicator(2)} flex items-center justify-center font-bold text-white`}
              >
                2
              </div>
              <span className="text-sm md:text-base">Code Verification</span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full ${updateStepIndicator(3)} flex items-center justify-center font-bold text-white`}
              >
                3
              </div>
              <span className="text-sm md:text-base">Set New Password</span>
            </div>
          </div>
        </div>

        {/* Right Card: Form */}
        <div className="flex-1 bg-card-light dark:bg-card-dark p-6 md:p-12 space-y-6">
          {/* Step 1: Enter Email */}
          {currentStep === 1 && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-xl md:text-2xl font-bold text-text-light dark:text-text-dark text-center mb-4 tracking-tight">
                Step 1: Enter Email
              </h2>
              <p className="text-sm text-center text-muted dark:text-text-dark mb-6">
                Enter your email to send verification code.
              </p>
              <form
                onSubmit={handleSendCode}
                className="space-y-3 md:space-y-4"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(sanitizeInputStandard(e.target.value))
                  }
                  placeholder="Email Address"
                  required
                  className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-lg transition-all duration-300 mt-4 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? "Sending..." : "Send Verification Code"}
                </button>
                <div className="text-center mt-6">
                  <Link
                    to="/login"
                    className="text-xs md:text-sm text-muted hover:text-primary transition-colors flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to sign in
                  </Link>
                </div>
              </form>
            </div>
          )}

          {/* Step 2: Verify Code */}
          {currentStep === 2 && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-xl md:text-2xl font-bold text-text-light dark:text-text-dark text-center mb-4 tracking-tight">
                Step 2: Verify Code
              </h2>
              <p className="text-sm text-muted dark:text-text-dark text-center mb-6">
                A 6-digit code was sent to{" "}
                <span className="font-semibold text-primary">{email}</span>
              </p>
              <div className="flex justify-center gap-2">
                {verificationCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    className="w-10 h-10 md:w-12 md:h-12 text-center text-lg md:text-xl rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                ))}
              </div>
              <div className="flex flex-col sm:flex-row justify-between gap-2">
                <button
                  onClick={handleVerifyCode}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg transition-all duration-300 hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? "Verifying..." : "Verify Code"}
                </button>
                <button
                  onClick={handleResendCode}
                  className="flex-1 py-3 md:py-4 text-xs font-bold uppercase tracking-widest rounded-xl border border-primary text-primary transition-all hover:bg-primary/5 active:scale-95"
                >
                  Resend Code
                </button>
              </div>
              <button
                onClick={() => setCurrentStep(1)}
                className="w-full py-2.5 md:py-3 text-sm md:text-base rounded-lg text-primary border border-primary font-semibold hover:bg-primary/10 transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            </div>
          )}

          {/* Step 3: New Password */}
          {currentStep === 3 && (
            <div className="space-y-4 md:space-y-6">
              <h2 className="text-xl md:text-2xl font-bold text-text-light dark:text-text-dark text-center mb-4 tracking-tight">
                Step 3: New Password
              </h2>
              <form
                onSubmit={handleResetPassword}
                className="space-y-3 md:space-y-4"
              >
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={passwords.password}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        password: sanitizeInputStandard(e.target.value),
                      })
                    }
                    placeholder="New Password"
                    required
                    autoComplete="new-password"
                    className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted dark:text-text-dark hover:text-primary transition-all"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={passwords.confirm_password}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirm_password: sanitizeInputStandard(e.target.value),
                      })
                    }
                    placeholder="Confirm Password"
                    required
                    autoComplete="new-password"
                    className="w-full px-4 py-2.5 md:py-3 text-sm md:text-base rounded-lg border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary transition-all pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted dark:text-text-dark hover:text-primary transition-all"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg transition-all duration-300 mt-4 hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? "Resetting..." : "Reset Password"}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="w-full py-2.5 md:py-3 text-sm md:text-base rounded-lg text-primary border border-primary font-semibold hover:bg-primary/10 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              </form>
            </div>
          )}

          {/* Success Message */}
          {currentStep === 4 && (
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 md:w-20 md:h-20 text-green-500 mx-auto" />
              <h2 className="text-xl md:text-2xl font-semibold text-text-light dark:text-text-dark">
                Password Reset Successfully!
              </h2>
              <p className="text-xs md:text-base text-muted dark:text-text-dark">
                Your password has been updated. You can now log in and access
                your affiliate marketing dashboard. Keep your password secure!
              </p>
              <Link
                to="/login"
                className="inline-block w-full bg-gradient-to-r from-primary to-primary-hover text-white px-5 py-3.5 md:py-4 text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg transition-all duration-300 hover:shadow-primary/20 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Go to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
