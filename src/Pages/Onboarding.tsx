import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import RoleSelection from "../components/Onboarding/RoleSelection";
import Signup from "../components/Onboarding/Signup";
import ProfileSetup from "../components/Onboarding/ProfileSetup";
import FirstService, {
  type FirstServiceDraft,
} from "../components/Onboarding/FirstService";
import Welcome from "../components/Onboarding/Welcome";
import { NewYearHero } from "../components/Onboarding/NewYear";
import { throwConfetti } from "../lib/confetti";
import Seo from "../components/Seo";
import Logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext";
import uploadService from "../api/services/upload";
import usersService from "../api/services/users";
import waitlistService from "../api/services/waitlist";
import vendorServicesService from "../api/services/vendorServices";
import {
  holdOnboardingRoute,
  releaseOnboardingRoute,
} from "../lib/onboardingFlag";
import { PRODUCT_MARKETPLACE } from "../config/features";

export type UserRole = "buyer" | "agent" | "vendor";

export interface OnboardingData {
  role: UserRole | null;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  profilePhoto?: string;
  profilePhotoFile?: File;
  // Vendor-specific
  serviceCategory?: string;
  yearsExperience?: string;
  serviceArea?: string;
}

type Step = "role" | "signup" | "setup" | "service" | "welcome";

/**
 * Artisan Corner vendors posted a first bookable service during onboarding.
 * Marketplace vendors skip that — they set up their storefront and products in
 * their dashboard after signing in — so they go straight to welcome.
 */
const stepsForRole = (role: UserRole | null): Step[] =>
  role === "vendor" && !PRODUCT_MARKETPLACE
    ? ["role", "signup", "setup", "service", "welcome"]
    : role === "vendor"
      ? ["role", "signup", "setup", "welcome"]
      : // The rest of a buyer's or agent's profile is asked for once they are in.
        ["role", "signup", "welcome"];

const roleMap = { buyer: "BUYER", agent: "AGENT", vendor: "VENDOR" } as const;

/** `newYear` is the promo page at /2027: the same sign-up, dressed up. */
const Onboarding = ({ newYear = false }: { newYear?: boolean }) => {
  const { signup, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState<Step>(newYear ? "signup" : "role");
  const [signupError, setSignupError] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [isSavingService, setIsSavingService] = useState(false);
  const [wlId, setWlId] = useState<string | null>(null);
  const [fromWaitlist, setFromWaitlist] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    // "Start selling" links arrive with ?role=vendor, so that card is already picked.
    role:
      PRODUCT_MARKETPLACE && searchParams.get("role") === "vendor"
        ? "vendor"
        : newYear
          ? searchParams.get("role") === "agent"
            ? "agent"
            : "buyer"
          : null,
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  // Capture the referral code from a shared link (onboarding?ref=CODE) as
  // early as possible and stash it in localStorage - the user may wander off
  // to browse listings and come back before finishing signup, and the query
  // param would be gone by then.
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("pl_ref", ref.trim().toUpperCase());
  }, []);

  useEffect(() => {
    const token = searchParams.get("wl");
    if (!token) return;
    waitlistService.prefill(token).then((prefill) => {
      setData((prev) => ({
        ...prev,
        role: prefill.role as UserRole,
        fullName: prefill.name,
        email: prefill.email,
        phone: prefill.phone,
      }));
      setWlId(prefill.wlId);
      setFromWaitlist(true);
      setCurrentStep("signup");
    }).catch(() => {
      // Invalid token - fall through to normal flow
    });
  }, []);

  // Each step starts at its top, however far down the last button was.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentStep]);

  // New Year page: confetti as the door opens, and more once they have joined.
  const joined = currentStep === "welcome";
  useEffect(() => {
    if (!newYear) return;
    let stop = () => {};
    const wait = window.setTimeout(
      () => (stop = throwConfetti(joined ? 2600 : 1300)),
      joined ? 300 : 1100,
    );
    return () => {
      clearTimeout(wait);
      stop();
    };
  }, [newYear, joined]);

  // Release the route hold as soon as the wizard is left, so a logged-in user
  // returning to /onboarding is redirected normally.
  useEffect(() => releaseOnboardingRoute, []);

  const updateData = (updates: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const goTo = (step: Step) => setCurrentStep(step);

  const handleSignup = async () => {
    if (!data.role) return;
    setSignupError("");
    setIsSigningUp(true);
    // signup() authenticates us mid-wizard; keep the route from bouncing to
    // /verify-email-required before the remaining steps have rendered.
    holdOnboardingRoute();
    const apiRole = roleMap[data.role];
    try {
      const referralCode =
        searchParams.get("ref")?.trim().toUpperCase() ||
        localStorage.getItem("pl_ref") ||
        undefined;
      await signup({
        name: data.fullName,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
        role: apiRole,
        referralCode,
        ...(data.role === "vendor" && {
          vendor: {
            serviceCategory: data.serviceCategory!,
            yearsExperience: data.yearsExperience!,
            serviceArea: data.serviceArea!,
          },
        }),
      });

      // Upload profile photo (if provided) now that we have an auth token.
      // Failures here shouldn't block the signup - user can retry from settings.
      if (data.profilePhotoFile) {
        try {
          const { url } = await uploadService.uploadProfilePicture(
            data.profilePhotoFile,
          );
          await usersService.updateProfile({ avatarUrl: url });
          await refreshUser();
        } catch (uploadErr) {
          console.error("Profile photo upload failed:", uploadErr);
        }
      }

      if (wlId) {
        try {
          await waitlistService.activate(wlId);
        } catch (activateErr) {
          console.error("Waitlist activation failed:", activateErr);
        }
      }

      // The referral has been recorded server-side - don't credit the same
      // referrer again if another account signs up from this browser.
      localStorage.removeItem("pl_ref");

      // Artisan Corner vendors posted their first service before welcome.
      // Marketplace vendors skip straight to welcome and set up their store in
      // the dashboard, so only route to "service" when the marketplace is off.
      setCurrentStep(
        data.role === "vendor" && !PRODUCT_MARKETPLACE ? "service" : "welcome",
      );
    } catch (err: any) {
      const message = err?.response?.data?.message;
      setSignupError(
        (Array.isArray(message) ? message.join(", ") : message) ||
          "Signup failed. Please try again.",
      );
    } finally {
      setIsSigningUp(false);
    }
  };

  /**
   * Post the vendor's first service. A failure here must not strand them: the
   * account already exists, so surface the error and let them skip on to the
   * dashboard, which prompts for a service too.
   */
  const handleFirstService = async (draft: FirstServiceDraft) => {
    setServiceError("");
    setIsSavingService(true);
    try {
      await vendorServicesService.create(draft);
      setCurrentStep("welcome");
    } catch (err) {
      const msg = (
        err as { response?: { data?: { message?: string | string[] } } }
      )?.response?.data?.message;
      setServiceError(
        (Array.isArray(msg) ? msg.join(", ") : msg) ||
          "Couldn't save the service. You can add it from your dashboard.",
      );
    } finally {
      setIsSavingService(false);
    }
  };

  const visibleSteps = stepsForRole(data.role);
  const stepIndex = visibleSteps.indexOf(currentStep);
  // Dots for everything up to (but not including) the welcome screen.
  const progressSteps = visibleSteps.slice(0, -1);
  const party = newYear && currentStep === "signup";

  return (
    <div className={`min-h-screen relative overflow-hidden ${party ? "bg-[#0a1711]" : "bg-tile"}`}>
      {newYear && (
        <Seo
          title="Happy New Year 2027"
          description="Join PropertyLoop to find a home, list homes or sell home items. Agents pay ₦5,000 a month instead of ₦50,000."
          path="/2027"
          image="https://propertyloop.ng/new-year/2027.jpg"
        />
      )}
      {party && <NewYearHero />}
      {/* Decorative background shapes */}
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
      {!party && <div className="w-full gutter py-4 flex items-center justify-between relative z-10">
        <a href="/">
          <img className="w-30" src={Logo} alt="PropertyLoop" />
        </a>
        {currentStep !== "role" && currentStep !== "welcome" && (
          <div className="flex items-center gap-2">
            {progressSteps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-heading font-semibold transition-all ${
                    i <= stepIndex
                      ? "bg-primary text-white shadow-lg shadow-glow/40"
                      : "bg-white text-ink-2 border border-line"
                  }`}
                >
                  {i < stepIndex ? (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                {i < progressSteps.length - 1 && (
                  <div
                    className={`w-5 sm:w-12 h-0.5 rounded-full transition-all ${
                      i < stepIndex ? "bg-primary" : "bg-line"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        )}
        <a
          href="/"
          className="text-sm font-medium text-ink-2 hover:text-primary transition-colors"
        >
          Back to Home
        </a>
      </div>}

      {/* Step content */}
      <div className={`relative z-10 gutter pb-12 ${party ? "-mt-14 lg:mt-4" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            {currentStep === "role" && (
              <RoleSelection
                selectedRole={data.role}
                onSelectRole={(role) => updateData({ role })}
                onContinue={() => goTo("signup")}
              />
            )}
            {currentStep === "signup" && (
              <Signup
                data={data}
                updateData={updateData}
                onBack={() => goTo("role")}
                onPickRole={newYear ? (role) => updateData({ role }) : undefined}
                onContinue={() =>
                  data.role === "vendor" ? goTo("setup") : handleSignup()
                }
                fromWaitlist={fromWaitlist}
                error={signupError}
                isLoading={isSigningUp}
              />
            )}
            {currentStep === "setup" && (
              <ProfileSetup
                data={data}
                updateData={updateData}
                onBack={() => goTo("signup")}
                onContinue={handleSignup}
                error={signupError}
                isLoading={isSigningUp}
              />
            )}
            {currentStep === "service" && (
              <FirstService
                vendorCategory={data.serviceCategory}
                onBack={() => goTo("setup")}
                onSubmit={handleFirstService}
                onSkip={() => goTo("welcome")}
                error={serviceError}
                isLoading={isSavingService}
              />
            )}
            {currentStep === "welcome" && <Welcome data={data} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Onboarding;
