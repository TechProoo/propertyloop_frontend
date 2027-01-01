import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import type { OnboardingData } from "../../Pages/Onboarding";
import {
  CheckCircle2,
  Search,
  LayoutDashboard,
  Briefcase,
  ArrowRight,
  Store,
  Package,
  Wallet,
} from "lucide-react";

interface Props {
  data: OnboardingData;
}

const roleConfig = {
  buyer: {
    heading: "You're all set!",
    subheading: "Start exploring verified properties across Nigeria.",
    cta: "Verify Email",
    ctaHref: "/verify-email-required",
    features: [
      {
        icon: <Search className="w-5 h-5" />,
        title: "Search Properties",
        desc: "Browse thousands of verified listings with price history and neighbourhood data.",
      },
      {
        icon: <LayoutDashboard className="w-5 h-5" />,
        title: "Save & Compare",
        desc: "Save your favourite listings and get alerts when new matches appear.",
      },
      {
        icon: <Briefcase className="w-5 h-5" />,
        title: "Close the Deal",
        desc: "Make offers and connect directly with verified agents.",
      },
    ],
  },
  agent: {
    heading: "You're in!",
    subheading:
      "Confirm your email to open your dashboard. We'll ask for your phone and agency name when you add your first listing.",
    cta: "Verify Email",
    ctaHref: "/verify-email-required",
    features: [
      {
        icon: <LayoutDashboard className="w-5 h-5" />,
        title: "Agent CRM",
        desc: "Manage leads, track your pipeline, and view per-listing analytics.",
      },
      {
        icon: <Search className="w-5 h-5" />,
        title: "List Properties",
        desc: "Upload listings with photos, virtual tours, and verified documents.",
      },
      {
        icon: <Briefcase className="w-5 h-5" />,
        title: "Close Deals",
        desc: "Receive enquiries and offers from buyers in your inbox.",
      },
    ],
  },
  vendor: {
    heading: "Your account is ready!",
    subheading:
      "Confirm your email, then open your store and add your first product.",
    cta: "Verify Email",
    ctaHref: "/verify-email-required",
    features: [
      {
        icon: <Store className="w-5 h-5" />,
        title: "Open Your Store",
        desc: "Add your logo, banner and colours. Your store gets its own link to share.",
      },
      {
        icon: <Package className="w-5 h-5" />,
        title: "Add Your Products",
        desc: "Put up photos, prices and stock. Buyers can order as soon as they are listed.",
      },
      {
        icon: <Wallet className="w-5 h-5" />,
        title: "Get Paid to Your Bank",
        desc: "Add your bank details, and your share of each sale goes to your account.",
      },
    ],
  },
};

// A plain link would reload the page, and Safari drops the new session on reload.
const MotionLink = motion.create(Link);

const Welcome = ({ data }: Props) => {
  const config = roleConfig[data.role!];

  return (
    <div className="max-w-lg mx-auto pt-8 lg:pt-16">
      {/* Success Icon */}
      <div className="flex justify-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 20,
            delay: 0.1,
          }}
          className="w-20 h-20 rounded-full bg-primary flex items-center justify-center shadow-[0_8px_32px_rgba(31,111,67,0.3)]"
        >
          <CheckCircle2 className="w-10 h-10 text-white" />
        </motion.div>
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-8"
      >
        <h1 className="font-display text-[1.8rem] sm:text-[2.5rem] text-ink leading-tight">
          {config.heading}
        </h1>
        <p className="text-ink-2 font-body text-sm mt-2 max-w-sm mx-auto">
          {config.subheading}
        </p>
      </motion.div>

      {/* Welcome name */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-8"
      >
        <p className="text-ink font-heading font-semibold text-lg">
          Welcome, {data.fullName.split(" ")[0]}
        </p>
      </motion.div>

      {/* What's next cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className=" bg-tile rounded-[28px] p-6 sm:p-8"
      >
        <h3 className="font-heading font-bold text-ink text-sm mb-5">
          What you can do next
        </h3>

        <div className="flex flex-col gap-4">
          {config.features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex gap-4 items-start"
            >
              <div className="w-10 h-10 rounded-2xl bg-primary-soft border border-line flex items-center justify-center text-primary shrink-0">
                {feature.icon}
              </div>
              <div>
                <h4 className="font-heading font-semibold text-ink text-sm">
                  {feature.title}
                </h4>
                <p className="text-ink-2 text-xs mt-0.5 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex justify-center mt-8"
      >
        <MotionLink
          to={config.ctaHref}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-10 py-3 rounded-full bg-primary text-white font-heading font-semibold text-sm shadow-lg shadow-glow/40 hover:bg-stage transition-colors"
        >
          {config.cta}
          <ArrowRight className="w-4 h-4" />
        </MotionLink>
      </motion.div>
    </div>
  );
};

export default Welcome;
