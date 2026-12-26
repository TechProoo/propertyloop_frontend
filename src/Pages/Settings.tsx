import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Lock,
  Bell,
  CreditCard,
  Shield,
  Globe,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  CheckCircle,
  Trash2,
  Home,
  Briefcase,
  Wrench,
  ChevronRight,
  Save,
  Gift,
  Copy,
  Users,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import authService from "../api/services/auth";
import uploadService from "../api/services/upload";
import usersService, { type ReferralInfo } from "../api/services/users";
import type { Session } from "../api/types";
import ProfilePictureUpload from "../components/Settings/ProfilePictureUpload";
import FallbackImg from "../assets/fallback.png";

const ease = [0.23, 1, 0.32, 1] as const;

type Tab =
  | "profile"
  | "security"
  | "notifications"
  | "payments"
  | "referrals"
  | "privacy"
  | "preferences";

// Same bands as the app.
const BUDGETS: Record<string, string[]> = {
  "Rent a home": ["Under ₦1M / yr", "₦1M – ₦3M / yr", "₦3M – ₦10M / yr", "₦10M+ / yr"],
  "Buy a home": ["Under ₦50M", "₦50M – ₦100M", "₦100M – ₦200M", "₦200M+"],
};

function Choices({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(value === o ? "" : o)}
          className={`h-10 px-4 rounded-full text-sm font-heading font-semibold transition-colors ${
            value === o ? "bg-primary text-white" : "bg-[#f1f4ee] text-primary-dark hover:bg-[#e3efe7]"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

const Settings = () => {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("profile");
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState(FallbackImg);

  // Buyers only. Asked for here rather than at signup.
  const [lookingFor, setLookingFor] = useState("");
  const [areas, setAreas] = useState("");
  const [budget, setBudget] = useState("");

  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSms, setNotifSms] = useState(true);
  const [notifMarketing, setNotifMarketing] = useState(false);
  const [notifMessages, setNotifMessages] = useState(true);

  // Payment methods (localStorage persisted)
  const [paymentMethods, setPaymentMethods] = useState<
    {
      id: string;
      type: "card" | "bank";
      label: string;
      last4: string;
      brand?: string;
      bankName?: string;
      isDefault: boolean;
    }[]
  >(() => {
    try {
      return JSON.parse(localStorage.getItem("pl_payment_methods") || "[]");
    } catch {
      return [];
    }
  });
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [paymentType, setPaymentType] = useState<"card" | "bank">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [notifPriceAlerts, setNotifPriceAlerts] = useState(true);

  const [twoFactor, setTwoFactor] = useState(false);
  const [profileVisible, setProfileVisible] = useState(true);
  const [shareActivity, setShareActivity] = useState(false);

  // Security - password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Active sessions
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsLoaded, setSessionsLoaded] = useState(false);

  const [language, setLanguage] = useState("English");
  const [currency, setCurrency] = useState("NGN (₦)");

  // Referral program
  const [referralInfo, setReferralInfo] = useState<ReferralInfo | null>(null);
  const [referralError, setReferralError] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (tab !== "referrals" || referralInfo) return;
    usersService
      .getMyReferrals()
      .then(setReferralInfo)
      .catch(() => setReferralError(true));
  }, [tab, referralInfo]);

  const copyReferralLink = async () => {
    if (!referralInfo) return;
    try {
      await navigator.clipboard.writeText(referralInfo.referralLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      /* clipboard unavailable - the link is visible and selectable anyway */
    }
  };

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      navigate("/onboarding");
      return;
    }
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone ?? "");
      setLocation(user.location ?? "");
      setBio(user.bio ?? "");
      if (user.avatarUrl) setAvatar(user.avatarUrl);
      setLookingFor(user.buyerProfile?.lookingFor ?? "");
      setAreas(user.buyerProfile?.preferredLocations ?? "");
      setBudget(user.buyerProfile?.budgetRange ?? "");
    }
  }, [user, isLoggedIn, loading, navigate]);

  // ─── Handle profile picture upload ──────────────────────────────────────────
  const handleProfilePictureUpload = async (file: File): Promise<string> => {
    try {
      const { url } = await uploadService.uploadProfilePicture(file);
      setAvatar(url);
      await api.patch("/users/me", { avatarUrl: url });
      setTimeout(() => window.location.reload(), 800);
      return url;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "Failed to upload profile picture");
    }
  };

  const handleSave = async () => {
    try {
      await api.patch("/users/me", {
        name,
        phone: phone.trim() || undefined,
        location,
        bio,
      });
      if (user?.role === "BUYER") {
        await usersService.updateBuyerPreferences({
          lookingFor,
          preferredLocations: areas.trim(),
          budgetRange: budget,
        });
      }
      await api.patch("/users/me/settings", {
        notifEmail,
        notifSms,
        notifMessages,
        notifPriceAlerts,
        notifMarketing,
        profileVisible,
        shareActivity,
        language,
        currency,
        twoFactorEnabled: twoFactor,
      });
      setSaved(true);
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      /* ignore - show error toast in the future */
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This cannot be undone.",
      )
    ) {
      try {
        await api.delete("/users/me");
      } catch {
        /* ignore */
      }
      await logout();
      navigate("/");
    }
  };

  if (loading) return null;

  const roleInfo: Record<
    string,
    { label: string; icon: React.ReactNode; color: string }
  > = {
    BUYER: {
      label: "Buyer / Renter",
      icon: <Home className="w-4 h-4" />,
      color: "bg-primary/10 text-primary",
    },
    AGENT: {
      label: "Agent",
      icon: <Briefcase className="w-4 h-4" />,
      color: "bg-amber-100 text-amber-700",
    },
    VENDOR: {
      label: "Vendor",
      icon: <Wrench className="w-4 h-4" />,
      color: "bg-blue-100 text-blue-700",
    },
  };

  const currentRole = user ? roleInfo[user.role] : roleInfo.BUYER;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "profile", label: "Profile", icon: <User className="w-4 h-4" /> },
    { key: "security", label: "Security", icon: <Lock className="w-4 h-4" /> },
    {
      key: "notifications",
      label: "Notifications",
      icon: <Bell className="w-4 h-4" />,
    },
    {
      key: "referrals",
      label: "Refer & Earn",
      icon: <Gift className="w-4 h-4" />,
    },
    { key: "privacy", label: "Privacy", icon: <Shield className="w-4 h-4" /> },
    {
      key: "preferences",
      label: "Preferences",
      icon: <Globe className="w-4 h-4" />,
    },
  ];

  const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`relative w-11 h-6 rounded-full transition-colors ${on ? "bg-primary" : "bg-border-light"}`}
    >
      <span
        className={`absolute top-0.5 ${on ? "left-5.5" : "left-0.5"} w-5 h-5 rounded-full bg-white shadow transition-all`}
      />
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      <Navbar />
      <main className="w-full px-6 md:px-12 lg:px-20 pt-5 pb-0">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-text-secondary text-sm mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-primary-dark font-medium">Settings</span>
          </div>

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-heading text-[1.8rem] sm:text-[2.4rem] font-bold text-primary-dark leading-tight tracking-tight">
                Account Settings
              </h1>
              <p className="text-text-secondary text-sm mt-2">
                Manage your profile, preferences, and account security.
              </p>
            </div>
            <AnimatePresence>
              {saved && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium"
                >
                  <CheckCircle className="w-4 h-4" /> Changes saved
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 mb-20">
            {/* Sidebar */}
            <aside className="lg:w-65 shrink-0">
              <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-5 sticky top-8">
                <div className="flex items-center gap-3 pb-4 border-b border-border-light">
                  <img
                    src={avatar}
                    alt={name}
                    onError={(e) => { e.currentTarget.src = FallbackImg; }}
                    className="w-12 h-12 rounded-full object-cover border border-border-light"
                  />
                  <div className="min-w-0">
                    <p className="font-heading font-bold text-primary-dark text-sm truncate">
                      {name || "Your account"}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${currentRole.color}`}
                    >
                      {currentRole.icon}
                      {currentRole.label}
                    </span>
                  </div>
                </div>
                <nav className="flex flex-col gap-1 mt-4">
                  {tabs.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => setTab(t.key)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        tab === t.key
                          ? "bg-primary text-white shadow-[0_4px_12px_rgba(31,111,67,0.25)]"
                          : "text-text-secondary hover:bg-bg-accent hover:text-primary-dark"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {t.icon}
                        {t.label}
                      </span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 ${tab === t.key ? "text-white" : "text-text-subtle"}`}
                      />
                    </button>
                  ))}
                  <div className="h-px bg-border-light my-2" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:bg-red-50 hover:text-red-500 transition-all"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </nav>
              </div>
            </aside>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease }}
                  className="bg-white/70 backdrop-blur-md border border-white/40 rounded-3xl shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 sm:p-8"
                >
                  {/* PROFILE */}
                  {tab === "profile" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Profile Information
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        This information is visible to other users on the
                        platform.
                      </p>

                      <div className="mb-6 pb-6 border-b border-border-light">
                        <ProfilePictureUpload
                          currentImage={avatar}
                          onUpload={handleProfilePictureUpload}
                          label="Profile Picture"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Full Name
                          </label>
                          <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Phone Number
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Location
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="text"
                              value={location}
                              onChange={(e) => setLocation(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Bio
                          </label>
                          <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                            placeholder="Tell others a bit about yourself..."
                            className="w-full px-4 py-3 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors resize-none"
                          />
                        </div>
                      </div>

                      {user?.role === "BUYER" && (
                        <div id="looking-for" className="mt-6 pt-6 border-t border-border-light">
                          <h3 className="font-heading font-bold text-primary-dark text-base mb-4">
                            What you’re looking for
                          </h3>
                          <Choices
                            options={["Buy a home", "Rent a home", "Shortlet stay", "Just browsing"]}
                            value={lookingFor}
                            onChange={(v) => {
                              setLookingFor(v);
                              setBudget("");
                            }}
                          />
                          <label className="block mt-4 text-xs font-heading font-semibold text-primary-dark">
                            Areas you like
                            <input
                              type="text"
                              value={areas}
                              maxLength={300}
                              onChange={(e) => setAreas(e.target.value)}
                              placeholder="e.g. Lekki, Ikoyi, Victoria Island"
                              className="mt-1.5 w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-sm font-normal focus:outline-none focus:border-primary"
                            />
                          </label>
                          {BUDGETS[lookingFor] && (
                            <>
                              <p className="mt-4 mb-2 text-xs font-heading font-semibold text-primary-dark">
                                {lookingFor === "Rent a home" ? "Yearly budget" : "Budget"}
                              </p>
                              <Choices options={BUDGETS[lookingFor]} value={budget} onChange={setBudget} />
                            </>
                          )}
                        </div>
                      )}

                      <div className="flex justify-end mt-6 pt-6 border-t border-border-light">
                        <button
                          onClick={handleSave}
                          className="h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)]"
                        >
                          <Save className="w-4 h-4" /> Save changes
                        </button>
                      </div>
                    </>
                  )}

                  {/* SECURITY */}
                  {tab === "security" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Security
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Keep your account safe with a strong password and
                        two-factor authentication.
                      </p>

                      <div className="flex flex-col gap-5">
                        {passwordSuccess && (
                          <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex items-center gap-2 text-green-700 text-sm">
                            <CheckCircle className="w-4 h-4" /> Password updated
                            successfully. All other sessions have been signed
                            out.
                          </div>
                        )}
                        {passwordError && (
                          <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-red-600 text-sm">
                            {passwordError}
                          </div>
                        )}
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Current Password
                          </label>
                          <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type={showPassword ? "text" : "password"}
                              value={currentPassword}
                              onChange={(e) =>
                                setCurrentPassword(e.target.value)
                              }
                              placeholder="Enter current password"
                              className="w-full h-11 pl-10 pr-11 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-subtle hover:text-primary"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                              New Password
                            </label>
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="At least 8 characters"
                              className="w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                              Confirm Password
                            </label>
                            <input
                              type="password"
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Re-enter new password"
                              className="w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm placeholder:text-text-subtle focus:outline-none focus:border-primary transition-colors"
                            />
                          </div>
                        </div>

                        <div className="bg-bg-accent rounded-2xl border border-border-light p-5 flex items-center justify-between">
                          <div>
                            <p className="font-heading font-bold text-primary-dark text-sm">
                              Two-factor authentication
                            </p>
                            <p className="text-text-secondary text-xs mt-1">
                              Add an extra layer of security to your account.
                            </p>
                          </div>
                          <Toggle
                            on={twoFactor}
                            onClick={() => setTwoFactor(!twoFactor)}
                          />
                        </div>

                        <div className="flex justify-end pt-6 border-t border-border-light">
                          <button
                            onClick={async () => {
                              setPasswordError("");
                              setPasswordSuccess(false);
                              if (!currentPassword || !newPassword) {
                                setPasswordError(
                                  "Please fill in all password fields.",
                                );
                                return;
                              }
                              if (newPassword.length < 8) {
                                setPasswordError(
                                  "New password must be at least 8 characters.",
                                );
                                return;
                              }
                              if (newPassword !== confirmPassword) {
                                setPasswordError("New passwords do not match.");
                                return;
                              }
                              setChangingPassword(true);
                              try {
                                await authService.changePassword(
                                  currentPassword,
                                  newPassword,
                                );
                                setPasswordSuccess(true);
                                setCurrentPassword("");
                                setNewPassword("");
                                setConfirmPassword("");
                                setTimeout(
                                  () => setPasswordSuccess(false),
                                  5000,
                                );
                              } catch (err: any) {
                                setPasswordError(
                                  err?.response?.data?.message ||
                                    "Failed to update password.",
                                );
                              }
                              setChangingPassword(false);
                            }}
                            disabled={changingPassword}
                            className="h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)] disabled:opacity-50"
                          >
                            <Save className="w-4 h-4" />{" "}
                            {changingPassword ? "Updating…" : "Update password"}
                          </button>
                        </div>

                        {/* Active Sessions */}
                        <div className="mt-2 border-t border-border-light pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="font-heading font-bold text-primary-dark text-sm">
                                Active Sessions
                              </h3>
                              <p className="text-text-secondary text-xs mt-0.5">
                                Devices currently signed into your account.
                              </p>
                            </div>
                            <button
                              onClick={async () => {
                                try {
                                  const data = await authService.listSessions();
                                  setSessions(data);
                                  setSessionsLoaded(true);
                                } catch {
                                  /* ignore */
                                }
                              }}
                              className="text-xs text-primary font-medium hover:underline"
                            >
                              {sessionsLoaded ? "Refresh" : "Load sessions"}
                            </button>
                          </div>
                          {sessionsLoaded && (
                            <div className="flex flex-col gap-2">
                              {sessions.length === 0 ? (
                                <p className="text-text-secondary text-xs text-center py-4">
                                  No active sessions found.
                                </p>
                              ) : (
                                sessions.map((s) => (
                                  <div
                                    key={s.id}
                                    className="flex items-center gap-3 bg-bg-accent rounded-2xl border border-border-light px-4 py-3"
                                  >
                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                      <Shield className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-primary-dark text-xs font-medium truncate">
                                        {s.deviceLabel ||
                                          s.userAgent ||
                                          "Unknown device"}
                                      </p>
                                      <p className="text-text-subtle text-[11px]">
                                        {s.ipAddress ?? ""} · Last seen{" "}
                                        {new Date(
                                          s.lastSeenAt,
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <button
                                      onClick={async () => {
                                        try {
                                          await authService.revokeSession(s.id);
                                          setSessions((prev) =>
                                            prev.filter((ss) => ss.id !== s.id),
                                          );
                                        } catch {
                                          /* ignore */
                                        }
                                      }}
                                      className="text-red-500 text-[11px] font-medium hover:underline shrink-0"
                                    >
                                      Revoke
                                    </button>
                                  </div>
                                ))
                              )}
                              <button
                                onClick={async () => {
                                  try {
                                    await authService.logoutAll();
                                    setSessions([]);
                                  } catch {
                                    /* ignore */
                                  }
                                }}
                                className="mt-2 text-xs text-red-500 font-medium hover:underline self-end"
                              >
                                Sign out all devices
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {/* NOTIFICATIONS */}
                  {tab === "notifications" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Notifications
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Choose what you want to hear about and how.
                      </p>

                      <div className="flex flex-col gap-3">
                        {[
                          {
                            label: "Email notifications",
                            desc: "Booking confirmations, message replies, and important account alerts.",
                            on: notifEmail,
                            set: setNotifEmail,
                          },
                          {
                            label: "SMS notifications",
                            desc: "Get text messages for time-sensitive updates only.",
                            on: notifSms,
                            set: setNotifSms,
                          },
                          {
                            label: "New messages",
                            desc: "When agents or vendors send you a message.",
                            on: notifMessages,
                            set: setNotifMessages,
                          },
                          {
                            label: "Price alerts",
                            desc: "When properties on your shortlist drop in price.",
                            on: notifPriceAlerts,
                            set: setNotifPriceAlerts,
                          },
                          {
                            label: "Marketing & newsletters",
                            desc: "Market reports, product updates, occasional offers.",
                            on: notifMarketing,
                            set: setNotifMarketing,
                          },
                        ].map((n) => (
                          <div
                            key={n.label}
                            className="flex items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-bg-accent border border-border-light"
                          >
                            <div className="min-w-0">
                              <p className="font-heading font-bold text-primary-dark text-sm">
                                {n.label}
                              </p>
                              <p className="text-text-secondary text-xs mt-1 leading-relaxed">
                                {n.desc}
                              </p>
                            </div>
                            <Toggle on={n.on} onClick={() => n.set(!n.on)} />
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end mt-6 pt-6 border-t border-border-light">
                        <button
                          onClick={handleSave}
                          className="h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)]"
                        >
                          <Save className="w-4 h-4" /> Save preferences
                        </button>
                      </div>
                    </>
                  )}

                  {/* PAYMENTS */}
                  {tab === "payments" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Payment Methods
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Cards, bank accounts, and payout details.
                      </p>

                      {paymentMethods.length === 0 && !showAddPayment ? (
                        <div className="bg-bg-accent rounded-2xl border border-border-light p-10 text-center">
                          <div className="w-14 h-14 rounded-full bg-white border border-border-light flex items-center justify-center mx-auto mb-4">
                            <CreditCard className="w-6 h-6 text-text-subtle" />
                          </div>
                          <p className="font-heading font-bold text-primary-dark text-sm">
                            No payment methods yet
                          </p>
                          <p className="text-text-secondary text-xs mt-1.5 max-w-sm mx-auto">
                            Save a card for quicker future checkout.
                          </p>
                          <button
                            onClick={() => setShowAddPayment(true)}
                            className="mt-5 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
                          >
                            Add payment method
                          </button>
                        </div>
                      ) : (
                        <>
                          {/* Saved methods */}
                          {paymentMethods.length > 0 && (
                            <div className="flex flex-col gap-3 mb-6">
                              {paymentMethods.map((pm) => (
                                <div
                                  key={pm.id}
                                  className="flex items-center gap-4 bg-bg-accent rounded-2xl border border-border-light px-5 py-4"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                    <CreditCard className="w-5 h-5" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-heading font-bold text-primary-dark text-sm flex items-center gap-2">
                                      {pm.type === "card"
                                        ? `${pm.brand ?? "Card"} •••• ${pm.last4}`
                                        : `${pm.bankName ?? "Bank"} •••• ${pm.last4}`}
                                      {pm.isDefault && (
                                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">
                                          Default
                                        </span>
                                      )}
                                    </p>
                                    <p className="text-text-secondary text-xs mt-0.5">
                                      {pm.label}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    {!pm.isDefault && (
                                      <button
                                        onClick={() => {
                                          const updated = paymentMethods.map(
                                            (p) => ({
                                              ...p,
                                              isDefault: p.id === pm.id,
                                            }),
                                          );
                                          setPaymentMethods(updated);
                                          localStorage.setItem(
                                            "pl_payment_methods",
                                            JSON.stringify(updated),
                                          );
                                        }}
                                        className="text-xs text-primary font-medium hover:underline"
                                      >
                                        Set default
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        const updated = paymentMethods.filter(
                                          (p) => p.id !== pm.id,
                                        );
                                        if (pm.isDefault && updated.length > 0)
                                          updated[0].isDefault = true;
                                        setPaymentMethods(updated);
                                        localStorage.setItem(
                                          "pl_payment_methods",
                                          JSON.stringify(updated),
                                        );
                                      }}
                                      className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add form */}
                          <AnimatePresence>
                            {showAddPayment && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3, ease }}
                                className="overflow-hidden"
                              >
                                <div className="bg-bg-accent rounded-2xl border border-border-light p-6 mb-6">
                                  <div className="flex items-center justify-between mb-5">
                                    <h3 className="font-heading font-bold text-primary-dark text-sm">
                                      Add Payment Method
                                    </h3>
                                    <button
                                      onClick={() => setShowAddPayment(false)}
                                      className="text-text-subtle hover:text-primary-dark"
                                    >
                                      <span className="text-xs">Cancel</span>
                                    </button>
                                  </div>

                                  {/* Type selector */}
                                  <div className="flex gap-2 mb-5">
                                    {(["card", "bank"] as const).map((t) => (
                                      <button
                                        key={t}
                                        onClick={() => setPaymentType(t)}
                                        className={`h-9 px-5 rounded-full text-xs font-medium transition-all ${
                                          paymentType === t
                                            ? "bg-primary text-white shadow-lg shadow-glow/30"
                                            : "bg-white/70 border border-border-light text-text-secondary hover:border-primary/40"
                                        }`}
                                      >
                                        {t === "card" ? "Card" : "Bank Account"}
                                      </button>
                                    ))}
                                  </div>

                                  {paymentType === "card" ? (
                                    <div className="flex flex-col gap-3">
                                      <input
                                        value={cardName}
                                        onChange={(e) =>
                                          setCardName(e.target.value)
                                        }
                                        placeholder="Name on card"
                                        className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                      />
                                      <input
                                        value={cardNumber}
                                        onChange={(e) =>
                                          setCardNumber(
                                            e.target.value
                                              .replace(/\D/g, "")
                                              .slice(0, 16),
                                          )
                                        }
                                        placeholder="Card number"
                                        className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                      />
                                      <div className="grid grid-cols-2 gap-3">
                                        <input
                                          value={cardExpiry}
                                          onChange={(e) => {
                                            let v = e.target.value
                                              .replace(/\D/g, "")
                                              .slice(0, 4);
                                            if (v.length > 2)
                                              v =
                                                v.slice(0, 2) +
                                                "/" +
                                                v.slice(2);
                                            setCardExpiry(v);
                                          }}
                                          placeholder="MM/YY"
                                          className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                        />
                                        <input
                                          value={cardCvv}
                                          onChange={(e) =>
                                            setCardCvv(
                                              e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 4),
                                            )
                                          }
                                          placeholder="CVV"
                                          type="password"
                                          className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col gap-3">
                                      <input
                                        value={bankName}
                                        onChange={(e) =>
                                          setBankName(e.target.value)
                                        }
                                        placeholder="Bank name"
                                        className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                      />
                                      <input
                                        value={accountNumber}
                                        onChange={(e) =>
                                          setAccountNumber(
                                            e.target.value
                                              .replace(/\D/g, "")
                                              .slice(0, 10),
                                          )
                                        }
                                        placeholder="Account number"
                                        className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                      />
                                      <input
                                        value={accountName}
                                        onChange={(e) =>
                                          setAccountName(e.target.value)
                                        }
                                        placeholder="Account holder name"
                                        className="h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                                      />
                                    </div>
                                  )}

                                  <button
                                    onClick={() => {
                                      const isFirst =
                                        paymentMethods.length === 0;
                                      const newMethod =
                                        paymentType === "card"
                                          ? {
                                              id: crypto.randomUUID(),
                                              type: "card" as const,
                                              label: cardName || "Card",
                                              last4: cardNumber.slice(-4),
                                              brand: cardNumber.startsWith("4")
                                                ? "Visa"
                                                : cardNumber.startsWith("5")
                                                  ? "Mastercard"
                                                  : "Card",
                                              isDefault: isFirst,
                                            }
                                          : {
                                              id: crypto.randomUUID(),
                                              type: "bank" as const,
                                              label: accountName || "Account",
                                              last4: accountNumber.slice(-4),
                                              bankName: bankName,
                                              isDefault: isFirst,
                                            };
                                      const updated = [
                                        ...paymentMethods,
                                        newMethod,
                                      ];
                                      setPaymentMethods(updated);
                                      localStorage.setItem(
                                        "pl_payment_methods",
                                        JSON.stringify(updated),
                                      );
                                      setShowAddPayment(false);
                                      setCardNumber("");
                                      setCardExpiry("");
                                      setCardCvv("");
                                      setCardName("");
                                      setBankName("");
                                      setAccountNumber("");
                                      setAccountName("");
                                    }}
                                    disabled={
                                      paymentType === "card"
                                        ? cardNumber.length < 15
                                        : accountNumber.length < 10
                                    }
                                    className="mt-5 h-10 w-full rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-glow/30"
                                  >
                                    Save{" "}
                                    {paymentType === "card"
                                      ? "card"
                                      : "bank account"}
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {!showAddPayment && (
                            <button
                              onClick={() => setShowAddPayment(true)}
                              className="h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors inline-flex items-center gap-2"
                            >
                              <CreditCard className="w-4 h-4" /> Add another
                              method
                            </button>
                          )}
                        </>
                      )}
                    </>
                  )}

                  {/* PRIVACY */}
                  {tab === "privacy" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Privacy
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Control what other users can see about you.
                      </p>

                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-bg-accent border border-border-light">
                          <div className="min-w-0">
                            <p className="font-heading font-bold text-primary-dark text-sm">
                              Public profile
                            </p>
                            <p className="text-text-secondary text-xs mt-1 leading-relaxed">
                              Allow agents and vendors to view your basic
                              profile when you contact them.
                            </p>
                          </div>
                          <Toggle
                            on={profileVisible}
                            onClick={() => setProfileVisible(!profileVisible)}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-bg-accent border border-border-light">
                          <div className="min-w-0">
                            <p className="font-heading font-bold text-primary-dark text-sm">
                              Share activity
                            </p>
                            <p className="text-text-secondary text-xs mt-1 leading-relaxed">
                              Help us improve recommendations by sharing
                              anonymised browsing activity.
                            </p>
                          </div>
                          <Toggle
                            on={shareActivity}
                            onClick={() => setShareActivity(!shareActivity)}
                          />
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-border-light">
                        <h3 className="font-heading font-bold text-primary-dark text-sm mb-2">
                          Danger Zone
                        </h3>
                        <p className="text-text-secondary text-xs mb-4">
                          Permanently delete your account and all associated
                          data. This cannot be undone.
                        </p>
                        <button
                          onClick={handleDelete}
                          className="h-11 px-6 rounded-full bg-red-50 border border-red-200 text-red-500 text-sm font-bold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all inline-flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" /> Delete account
                        </button>
                      </div>
                    </>
                  )}

                  {/* REFERRALS */}
                  {tab === "referrals" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Refer & Earn
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Share your personal link with friends. Every signup
                        through it is tracked to your account for rewards.
                      </p>

                      {referralError ? (
                        <p className="text-red-500 text-sm">
                          Couldn't load your referral details. Please refresh
                          and try again.
                        </p>
                      ) : !referralInfo ? (
                        <p className="text-text-secondary text-sm">Loading…</p>
                      ) : (
                        <>
                          {/* Link + copy */}
                          <div className="px-5 py-4 rounded-2xl bg-bg-accent border border-border-light mb-4">
                            <p className="text-xs font-heading font-semibold text-primary-dark mb-2">
                              Your referral link
                            </p>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                readOnly
                                value={referralInfo.referralLink}
                                onFocus={(e) => e.currentTarget.select()}
                                className="flex-1 h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                              />
                              <button
                                onClick={copyReferralLink}
                                className="h-11 px-5 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors inline-flex items-center justify-center gap-2 shrink-0"
                              >
                                {linkCopied ? (
                                  <>
                                    <CheckCircle className="w-4 h-4" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" /> Copy link
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 mt-3">
                              <span className="text-xs text-text-secondary">
                                Code:{" "}
                                <span className="font-mono font-bold text-primary-dark tracking-widest">
                                  {referralInfo.referralCode}
                                </span>
                              </span>
                              <a
                                href={`https://wa.me/?text=${encodeURIComponent(
                                  `Join me on PropertyLoop - find homes and verified agents in one place. Sign up with my link: ${referralInfo.referralLink}`,
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-primary hover:text-primary-dark transition-colors"
                              >
                                Share on WhatsApp →
                              </a>
                            </div>
                          </div>

                          {/* Stats + referred users */}
                          <div className="px-5 py-4 rounded-2xl bg-bg-accent border border-border-light">
                            <div className="flex items-center gap-2 mb-3">
                              <Users className="w-4 h-4 text-primary" />
                              <p className="text-sm font-heading font-bold text-primary-dark">
                                {referralInfo.totalReferrals}{" "}
                                {referralInfo.totalReferrals === 1
                                  ? "person has"
                                  : "people have"}{" "}
                                joined with your link
                              </p>
                            </div>
                            {referralInfo.referrals.length === 0 ? (
                              <p className="text-text-secondary text-xs">
                                No referrals yet - share your link to start
                                earning rewards.
                              </p>
                            ) : (
                              <div className="flex flex-col divide-y divide-border-light">
                                {referralInfo.referrals.map((r) => (
                                  <div
                                    key={r.id}
                                    className="flex items-center gap-3 py-2.5"
                                  >
                                    <img
                                      src={r.avatarUrl || FallbackImg}
                                      alt=""
                                      onError={(e) => {
                                        e.currentTarget.src = FallbackImg;
                                      }}
                                      className="w-8 h-8 rounded-full object-cover border border-border-light"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-medium text-primary-dark truncate">
                                        {r.name}
                                      </p>
                                      <p className="text-[11px] text-text-secondary">
                                        {r.role.charAt(0) +
                                          r.role.slice(1).toLowerCase()}{" "}
                                        · joined{" "}
                                        {new Date(
                                          r.createdAt,
                                        ).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}

                  {/* PREFERENCES */}
                  {tab === "preferences" && (
                    <>
                      <h2 className="font-heading font-bold text-primary-dark text-xl mb-1">
                        Preferences
                      </h2>
                      <p className="text-text-secondary text-sm mb-6">
                        Set your language, currency, and regional defaults.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Language
                          </label>
                          <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                          >
                            <option>English</option>
                            <option>Yoruba</option>
                            <option>Igbo</option>
                            <option>Hausa</option>
                            <option>French</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-heading font-semibold text-primary-dark mb-1.5 block">
                            Currency
                          </label>
                          <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="w-full h-11 px-4 rounded-2xl bg-white/80 border border-border-light text-primary-dark text-sm focus:outline-none focus:border-primary transition-colors"
                          >
                            <option>NGN (₦)</option>
                            <option>USD ($)</option>
                            <option>GBP (£)</option>
                            <option>EUR (€)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end mt-6 pt-6 border-t border-border-light">
                        <button
                          onClick={handleSave}
                          className="h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)]"
                        >
                          <Save className="w-4 h-4" /> Save preferences
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Settings;
