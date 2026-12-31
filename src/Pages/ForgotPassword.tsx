import { useState } from "react";
import { Link } from "react-router-dom";
import authService from "../api/services/auth";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  
  
} from "lucide-react";
import Logo from "../assets/logo.png";
import { StageLight } from "../components/ui/stage";

const ease = [0.23, 1, 0.32, 1] as const;

type Step = "email" | "code" | "reset" | "success";

const ForgotPassword = () => {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const handleSendCode = async () => {
    const next: Record<string, string> = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "Enter a valid email";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSending(true);
    try {
      await authService.forgotPassword(email);
      setStep("code");
    } catch (err: any) {
      setErrors({
        email: err?.response?.data?.message || "Something went wrong",
      });
    } finally {
      setSending(false);
    }
  };

  const handleVerifyCode = async () => {
    if (code.some((c) => !c)) {
      setErrors({ code: "Enter the complete 6-digit code" });
      return;
    }
    setErrors({});
    try {
      await authService.verifyResetCode(email, code.join(""));
      setStep("reset");
    } catch (err: any) {
      setErrors({
        code: err?.response?.data?.message || "Invalid or expired code",
      });
    }
  };

  const handleResetPassword = async () => {
    const next: Record<string, string> = {};
    if (!password) next.password = "Password is required";
    else if (password.length < 8) next.password = "Use at least 8 characters";
    if (password !== confirm) next.confirm = "Passwords don't match";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    try {
      await authService.resetPassword(email, code.join(""), password);
      setStep("success");
    } catch (err: any) {
      setErrors({ password: err?.response?.data?.message || "Reset failed" });
    }
  };

  const handleCodeChange = (i: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    if (val && !/^\d$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    if (val && i < 5) {
      const el = document.getElementById(`code-${i + 1}`);
      el?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-tile relative overflow-hidden flex flex-col">
      {/* Decorative background */}
      <div
        className="absolute top-0 right-0 w-150 h-150 rounded-full opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(31,111,67,0.08) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-100 h-100 rounded-full opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(31,111,67,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Top bar */}
      <div className="w-full gutter py-4 flex items-center justify-between relative z-10">
        <Link to="/">
          <img className="w-30" src={Logo} alt="PropertyLoop" />
        </Link>
        <Link
          to="/login"
          className="text-sm font-medium text-ink-2 hover:text-primary transition-colors"
        >
          Back to Sign In
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="w-full max-w-md"
        >
          <AnimatePresence mode="wait">
            {/* STEP 1 - EMAIL */}
            {step === "email" && (
              <motion.div
                key="email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease }}
              >
                <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_24px_70px_rgba(11,29,19,0.14)]">
<div className="stage rounded-b-[28px]! px-6 pb-8 pt-9 sm:px-8">
<StageLight />
<h1 className="font-display text-[2.25rem] leading-[1.1] text-white sm:text-[2.5rem]">Forgot your <em className="text-lime">password?</em></h1>
<p className="mt-2.5 text-[15px] leading-relaxed text-white/75">No worries - enter the email associated with your account
                    and we'll send you a reset code.</p>
</div>
<div className="p-6 sm:p-8">
                  <label className="text-sm font-semibold text-ink mb-1.5 block">
                    Email Address
                  </label>
                  <div
                    className={`relative flex items-center border rounded-full transition-all ${
                      errors.email
                        ? "bg-red-50/50 border-red-300"
                        : "bg-tile border-transparent focus-within:border-primary focus-within:bg-white"
                    }`}
                  >
                    <Mail className="absolute left-4 w-4 h-4 text-ink-3" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email)
                          setErrors((p) => ({ ...p, email: "" }));
                      }}
                      className="w-full bg-transparent text-[15px] text-ink placeholder-ink-3 outline-none py-3.5 pl-11 pr-4"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1 ml-1">
                      {errors.email}
                    </p>
                  )}

                  <motion.button
                    onClick={handleSendCode}
                    disabled={sending}
                    whileHover={{ scale: sending ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 w-full h-12 rounded-full bg-primary text-white font-heading font-bold text-sm hover:bg-primary-press transition-colors duration-300 inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {sending ? "Sending code..." : "Send Reset Code"}
                    {!sending && <ArrowRight className="w-4 h-4" />}
                  </motion.button>
                </div></div>

                <p className="text-center text-ink-2 text-sm mt-6">
                  Remember your password?{" "}
                  <Link
                    to="/login"
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </motion.div>
            )}

            {/* STEP 2 - CODE */}
            {step === "code" && (
              <motion.div
                key="code"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease }}
              >
                <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_24px_70px_rgba(11,29,19,0.14)]">
<div className="stage rounded-b-[28px]! px-6 pb-8 pt-9 sm:px-8">
<StageLight />
<h1 className="font-display text-[2.25rem] leading-[1.1] text-white sm:text-[2.5rem]">Check your <em className="text-lime">email</em></h1>
<p className="mt-2.5 text-[15px] leading-relaxed text-white/75">We sent a 6-digit code to{" "}<span className="font-medium text-white">
                      {email}
                    </span></p>
</div>
<div className="p-6 sm:p-8">
                  <label className="text-xs font-heading font-semibold text-ink mb-3 block text-center">
                    Verification Code
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    {code.map((c, i) => (
                      <input
                        key={i}
                        id={`code-${i}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={c}
                        onChange={(e) => handleCodeChange(i, e.target.value)}
                        className={`w-11 h-13 sm:w-12 sm:h-14 text-center font-heading font-bold text-ink text-lg rounded-2xl bg-white border transition-all ${
                          errors.code
                            ? "border-red-300"
                            : "border-line focus:outline-none focus:border-primary"
                        }`}
                      />
                    ))}
                  </div>
                  {errors.code && (
                    <p className="text-red-500 text-xs mt-3 text-center">
                      {errors.code}
                    </p>
                  )}

                  <motion.button
                    onClick={handleVerifyCode}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 w-full h-12 rounded-full bg-primary text-white font-heading font-bold text-sm hover:bg-primary-press transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Verify Code <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <div className="flex items-center justify-between mt-5 text-xs">
                    <button
                      onClick={() => setStep("email")}
                      className="flex items-center gap-1 text-ink-2 hover:text-primary"
                    >
                      <ArrowLeft className="w-3 h-3" /> Change email
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await authService.forgotPassword(email);
                        } catch {
                          /* ignore */
                        }
                      }}
                      className="text-primary font-medium hover:underline"
                    >
                      Resend code
                    </button>
                  </div>
                </div></div>
              </motion.div>
            )}

            {/* STEP 3 - RESET */}
            {step === "reset" && (
              <motion.div
                key="reset"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease }}
              >
                <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_24px_70px_rgba(11,29,19,0.14)]">
<div className="stage rounded-b-[28px]! px-6 pb-8 pt-9 sm:px-8">
<StageLight />
<h1 className="font-display text-[2.25rem] leading-[1.1] text-white sm:text-[2.5rem]">Set a <em className="text-lime">new password</em></h1>
<p className="mt-2.5 text-[15px] leading-relaxed text-white/75">Choose a strong password you haven't used before.</p>
</div>
<div className="p-6 sm:p-8">
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="text-sm font-semibold text-ink mb-1.5 block">
                        New Password
                      </label>
                      <div
                        className={`relative flex items-center border rounded-full transition-all ${
                          errors.password
                            ? "bg-red-50/50 border-red-300"
                            : "bg-tile border-transparent focus-within:border-primary focus-within:bg-white"
                        }`}
                      >
                        <Lock className="absolute left-4 w-4 h-4 text-ink-3" />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="At least 8 characters"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password)
                              setErrors((p) => ({ ...p, password: "" }));
                          }}
                          className="w-full bg-transparent text-[15px] text-ink placeholder-ink-3 outline-none py-3 pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 text-ink-3 hover:text-primary"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-red-500 text-xs mt-1 ml-1">
                          {errors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-ink mb-1.5 block">
                        Confirm Password
                      </label>
                      <div
                        className={`relative flex items-center border rounded-full transition-all ${
                          errors.confirm
                            ? "bg-red-50/50 border-red-300"
                            : "bg-tile border-transparent focus-within:border-primary focus-within:bg-white"
                        }`}
                      >
                        <Lock className="absolute left-4 w-4 h-4 text-ink-3" />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Re-enter password"
                          value={confirm}
                          onChange={(e) => {
                            setConfirm(e.target.value);
                            if (errors.confirm)
                              setErrors((p) => ({ ...p, confirm: "" }));
                          }}
                          className="w-full bg-transparent text-[15px] text-ink placeholder-ink-3 outline-none py-3.5 pl-11 pr-4"
                        />
                      </div>
                      {errors.confirm && (
                        <p className="text-red-500 text-xs mt-1 ml-1">
                          {errors.confirm}
                        </p>
                      )}
                    </div>
                  </div>

                  <motion.button
                    onClick={handleResetPassword}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-6 w-full h-12 rounded-full bg-primary text-white font-heading font-bold text-sm hover:bg-primary-press transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Reset Password <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div></div>
              </motion.div>
            )}

            {/* STEP 4 - SUCCESS */}
            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, ease }}
                className=" bg-tile rounded-[28px] p-8 sm:p-10 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-5 shadow-lg shadow-glow/40"
                >
                  <CheckCircle className="w-8 h-8 text-white" />
                </motion.div>
                <h2 className="font-heading font-bold text-ink text-xl">
                  Password reset successful
                </h2>
                <p className="text-ink-2 text-sm mt-2">
                  You can now sign in with your new password.
                </p>
                <Link
                  to="/login"
                  className="mt-6 inline-flex items-center gap-2 h-11 px-8 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-press transition-colors shadow-lg shadow-glow/40"
                >
                  Continue to Sign In <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
