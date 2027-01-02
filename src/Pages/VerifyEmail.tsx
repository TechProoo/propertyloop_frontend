import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, Mail, ArrowRight } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import authService from "../api/services/auth";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../lib/afterSignIn";

const ease = [0.23, 1, 0.32, 1] as const;
type VerificationStatus = "verifying" | "success" | "error" | "invalid";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [status, setStatus] = useState<VerificationStatus>("verifying");
  const [errorMessage, setErrorMessage] = useState("");
  // An agent without a plan pays next. The server says so, because the link is
  // often opened in a browser that isn't signed in.
  const [needsPlan, setNeedsPlan] = useState(false);
  const [needsMembership, setNeedsMembership] = useState(false);
  const token = searchParams.get("token");
  // Tagged on the link by the backend when the account signed up in the
  // mobile app (see AuthService.sendEmailVerification). This page is what
  // opens from the emailed link regardless of platform, so a mobile signup
  // needs to be sent back into the app instead of the website's login page.
  const isMobileSignup = searchParams.get("platform") === "mobile";
  const APP_LOGIN_DEEP_LINK = "propertyloopmobile://login";

  // ─── Resend-link form (shown on expired/invalid states) ───────────────
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendDone, setResendDone] = useState(false);
  const [resendError, setResendError] = useState("");

  const handleResend = async () => {
    const email = resendEmail.trim();
    if (!email) {
      setResendError("Enter the email you signed up with.");
      return;
    }
    setResending(true);
    setResendError("");
    try {
      await authService.resendVerificationPublic(email);
      setResendDone(true);
    } catch (e: any) {
      setResendError(
        e?.response?.data?.message ??
          "Couldn't send a new link right now. Try again in a minute.",
      );
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      setErrorMessage("Verification link is missing or invalid.");
      return;
    }

    const verifyToken = async () => {
      try {
        const result = await authService.verifyEmail(token);
        setNeedsPlan(!!result.needsPlan);
        setNeedsMembership(!!result.needsMembership);
        // Pull the now-verified user into auth state + cache. The SPA route
        // guards read emailVerifiedAt from in-memory state, so without this a
        // still-signed-in user keeps getting bounced back to "verify your
        // email" even though the server marked them verified. Harmless (no-op
        // on 401) when the link is opened on a device that isn't signed in.
        await refreshUser();
        setStatus("success");
        // A mobile signup should land back in the app, not the website's
        // login page. Attempt the deep link automatically; the button in
        // the success view below covers it if the auto-attempt is blocked
        // (some mobile browsers require a user gesture to open a custom
        // URL scheme).
        if (isMobileSignup) {
          window.location.href = APP_LOGIN_DEEP_LINK;
        }
      } catch (error: any) {
        setStatus("error");
        setErrorMessage(
          error?.response?.data?.message ||
          "Email verification failed. The link may have expired."
        );
      }
    };

    verifyToken();
  }, [token, isMobileSignup, refreshUser]);

  const next = needsPlan ? "/agent-access" : needsMembership ? "/membership" : user?.emailVerifiedAt ? homeFor(user) : "/login";
  const toPayment = next === "/agent-access" || next === "/membership";

  useEffect(() => {
    if (status !== "success" || isMobileSignup) return;
    const timer = setTimeout(() => navigate(next), 3000);
    return () => clearTimeout(timer);
  }, [status, isMobileSignup, next, navigate]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="w-full max-w-md"
        >
          <div className="bg-tile rounded-[28px] p-8 sm:p-12 text-center">
            {status === "verifying" && (
              <>
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 animate-pulse">
                  <Mail className="w-8 h-8 text-primary" />
                </div>
                <h1 className="font-display text-ink text-2xl mb-2">Verifying Email</h1>
                <p className="text-ink-2 text-sm mb-8">Please wait while we verify your email address...</p>
                <div className="flex gap-1 justify-center">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-primary"
                      style={{ animation: `bounce 1.4s infinite`, animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              </>
            )}

            {status === "success" && (
              <>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}
                  className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </motion.div>
                <h1 className="font-display text-ink text-2xl mb-2">Email Verified!</h1>
                <p className="text-ink-2 text-sm mb-8">
                  {isMobileSignup
                    ? "Your email has been successfully verified. Return to the PropertyLoop app to log in."
                    : toPayment
                      ? "One step left: pay ₦5,000 for your first month, and your account opens."
                      : next === "/login"
                        ? "Your email has been successfully verified. You can now log in to your account."
                        : "Your email has been successfully verified. Your account is ready."}
                </p>
                <div className="p-4 rounded-2xl bg-green-50 border border-green-200 mb-8">
                  <p className="text-green-700 text-xs font-medium">
                    {isMobileSignup
                      ? "Opening the PropertyLoop app..."
                      : toPayment
                        ? "Taking you to payment..."
                        : next === "/login"
                          ? "Taking you to login..."
                          : "Opening your account..."}
                  </p>
                </div>
                <button
                  onClick={() =>
                    isMobileSignup
                      ? (window.location.href = APP_LOGIN_DEEP_LINK)
                      : navigate(next)
                  }
                  className="w-full h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-stage transition-colors inline-flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  {isMobileSignup
                    ? "Open PropertyLoop app"
                    : toPayment
                      ? "Continue to payment"
                      : next === "/login"
                        ? "Go to Login"
                        : "Continue"}
                </button>
              </>
            )}

            {(status === "error" || status === "invalid") && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
                    status === "error" ? "bg-red-50" : "bg-amber-50"
                  }`}
                >
                  <AlertCircle
                    className={`w-8 h-8 ${
                      status === "error" ? "text-red-600" : "text-amber-600"
                    }`}
                  />
                </motion.div>
                <h1 className="font-display text-ink text-2xl mb-2">
                  {status === "error" ? "Verification Failed" : "Invalid Link"}
                </h1>
                <p className="text-ink-2 text-sm mb-2">
                  {status === "error"
                    ? errorMessage
                    : "The verification link is missing or invalid."}
                </p>
                <p className="text-ink-2 text-xs mb-6">
                  Enter the email you signed up with and we'll send a fresh
                  verification link.
                </p>

                {resendDone ? (
                  <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-left flex items-start gap-2 mb-6">
                    <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-green-700 text-xs leading-relaxed">
                      If an account with that email exists and isn't verified
                      yet, a new link is on its way. Check your inbox (and spam
                      folder).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 mb-6">
                    <input
                      type="email"
                      value={resendEmail}
                      onChange={(e) => {
                        setResendEmail(e.target.value);
                        if (resendError) setResendError("");
                      }}
                      placeholder="you@example.com"
                      disabled={resending}
                      className="w-full h-11 px-4 rounded-full bg-white border border-line text-sm text-ink placeholder:text-ink-3 focus:outline-none focus:border-primary disabled:opacity-60"
                    />
                    {resendError && (
                      <p className="text-red-500 text-xs ml-1 text-left">
                        {resendError}
                      </p>
                    )}
                    <button
                      onClick={handleResend}
                      disabled={resending}
                      className="w-full h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-stage transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Mail className="w-4 h-4" />
                      {resending ? "Sending…" : "Send me a new link"}
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    onClick={() => navigate("/login")}
                    className="w-full h-11 px-6 rounded-full border border-line text-ink text-sm font-medium hover:border-primary hover:text-primary transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <ArrowRight className="w-4 h-4" /> Go to Login
                  </button>
                  <button
                    onClick={() => navigate("/")}
                    className="w-full h-11 px-6 rounded-full text-ink-2 text-sm font-medium hover:text-primary transition-colors"
                  >
                    Go Home
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="mt-8 text-center">
            <p className="text-ink-2 text-xs">
              Questions? <a href="/help" className="text-primary hover:underline">Contact support</a>
            </p>
          </div>
        </motion.div>
      </main>
      <Footer />
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
};

export default VerifyEmail;
