import { Link } from "react-router-dom";
import {
  Search,
  UserCheck,
  CalendarCheck,
  Shield,
  CheckCircle,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Lock,
  Handshake,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "@/components/Home/Footer";
import { ARTISAN_CORNER } from "../config/features";

/** Buying and renting homes: what the page explains today. */
const homes = {
  label: "How it works",
  title: "Find it, see it,",
  accent: "make it yours",
  intro:
    "Buy, rent or book a home by the night. You talk to the agent directly, and everything from the first message to the offer stays in one place.",
  badges: ["Verified agents", "Message directly", "A logbook for every home"],
  flowNote: "From search to moving in",
  flow: [
    {
      icon: <Search className="w-6 h-6" />,
      label: "Search",
      sub: "By place, price and size",
    },
    {
      icon: <CalendarCheck className="w-6 h-6" />,
      label: "Visit",
      sub: "Pick a time with the agent",
    },
    {
      icon: <Handshake className="w-6 h-6" />,
      label: "Offer",
      sub: "Send it from the listing",
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      label: "Move in",
      sub: "The logbook stays with the home",
    },
  ],
  stepsNote: "What happens at each stage",
  steps: [
    {
      icon: <Search className="w-5 h-5" />,
      title: "Search for a home",
      description:
        "Filter homes to buy, rent or book for a short stay by location, price and bedrooms. Save the ones you like.",
      image:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Check the details",
      description:
        "Go through the photos, and the video tour where there is one. See who the agent is and whether they are verified.",
      image:
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop",
    },
    {
      icon: <UserCheck className="w-5 h-5" />,
      title: "Message the agent",
      description:
        "Ask your questions from the listing. Your conversation with the agent is kept in your messages.",
      image:
        "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop",
    },
    {
      icon: <CalendarCheck className="w-5 h-5" />,
      title: "Book a viewing",
      description:
        "Choose a day and time that suits you. The agent confirms it, and you can both see it in your account.",
      image:
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=400&fit=crop",
    },
    {
      icon: <Handshake className="w-5 h-5" />,
      title: "Make an offer",
      description:
        "Send your price from the listing. The agent can accept it, decline it or come back with another figure.",
      image:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Keep the record",
      description:
        "Each home has a logbook. Repairs and upgrades added to it stay with the home after it changes hands.",
      image:
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop",
    },
  ],
  faqNote: "About finding a home on PropertyLoop",
  faqs: [
    {
      q: "Do I need an account?",
      a: "Not to look around. Create one when you want to save homes, message agents or make an offer.",
    },
    {
      q: "What does a verified agent mean?",
      a: "The agent sent us their identity documents and our team approved them. Look for the badge beside their name.",
    },
    {
      q: "Does PropertyLoop add to the price?",
      a: "No. You pay the price the agent lists. We add no mark-up.",
    },
    {
      q: "What if something looks wrong with a listing?",
      a: "Don't send any money. Tell us through the contact page with a link to the listing and we will look into it.",
    },
  ],
  cta: {
    title: "Ready to start looking?",
    text: "See the homes for sale now, or switch to rentals and short stays.",
    button: "Browse homes",
    href: "/buy",
  },
};

/** Artisan Corner: hiring a service provider (src/config/features.ts). */
const artisans = {
  label: "Artisan Corner",
  title: "Trust,",
  accent: "Verified",
  intro:
    "Every vendor on PropertyLoop is identity-verified before their profile goes live. Browse ratings, message directly, and book with confidence.",
  badges: ["KYC-verified vendors", "Public ratings & reviews", "Auto-logged history"],
  flowNote: "A trusted network, end to end",
  flow: [
    {
      icon: <UserCheck className="w-6 h-6" />,
      label: "Vendor Verified",
      sub: "KYC + ID checks complete",
    },
    {
      icon: <Lock className="w-6 h-6" />,
      label: "Profile Live",
      sub: "Ratings + reviews public",
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      label: "You Book",
      sub: "Message + schedule directly",
    },
    {
      icon: <Handshake className="w-6 h-6" />,
      label: "Job Done",
      sub: "Leave a review for the vendor",
    },
  ],
  stepsNote: "From finding a vendor to logging the completed job",
  steps: [
    {
      icon: <Search className="w-5 h-5" />,
      title: "Find a Service",
      description:
        "Browse verified vendors by category - plumbing, electrical, building, cleaning, and more. Filter by location, rating, and price.",
      image:
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop",
    },
    {
      icon: <UserCheck className="w-5 h-5" />,
      title: "Choose a Verified Vendor",
      description:
        "Every vendor on PropertyLoop is KYC-verified before they can accept jobs. Check their rating, job history, and reviews.",
      image:
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop",
    },
    {
      icon: <CalendarCheck className="w-5 h-5" />,
      title: "Message & Schedule",
      description:
        "Reach out directly through PropertyLoop messaging, share what you need, and agree on timing - all without leaving the platform.",
      image:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Verified, Trusted Vendors",
      description:
        "Every vendor passes KYC and shows a public rating, job history, and reviews so you know who's coming into your home.",
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=400&fit=crop",
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      title: "Confirm & Review",
      description:
        "Once the job is complete, leave a review for the vendor. Your feedback shapes the network and rewards reliable professionals.",
      image:
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop",
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Logged to Property Logbook",
      description:
        "Every completed service is automatically recorded against your property's permanent logbook - building verifiable history.",
      image:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
    },
  ],
  faqNote: "Everything you need to know about our service vendors",
  faqs: [
    {
      q: "How are vendors verified?",
      a: "Every vendor goes through KYC verification via Smile Identity or Dojah before their profile goes live on the platform.",
    },
    {
      q: "What if I'm not happy with the work?",
      a: "Reach out to the vendor directly first. If you can't resolve it, leave an honest review and contact our support team - your feedback shapes the network.",
    },
    {
      q: "How do I find the right vendor?",
      a: "Browse our vendor directory by category and location. Filter by rating, see job history, and message vendors directly to discuss your needs.",
    },
    {
      q: "Can I see a vendor's past work?",
      a: "Yes. Every vendor profile shows their rating, number of completed jobs, and reviews from real customers.",
    },
  ],
  cta: {
    title: "Ready to hire a verified vendor?",
    text: "Browse our network of KYC-verified plumbers, electricians, builders, and more - all rated and reviewed by real customers.",
    button: "Browse vendors",
    href: "/services",
  },
};

const page = ARTISAN_CORNER ? artisans : homes;
const badgeIcons = [UserCheck, Shield, BookOpen];
const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      <Navbar />

      <main className="w-full px-6 md:px-12 lg:px-20 pt-5 pb-16 ">
        <div className="max-w-7xl mx-auto">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-text-secondary text-sm hover:text-primary transition-colors mb-12"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          {/* ─── Hero ─── */}
          <div className="relative overflow-hidden bg-white/80 backdrop-blur-sm border border-border-light rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.06)] p-8 sm:p-12 lg:p-16 mb-20">
            {/* Decorative circles */}
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary/5" />
            <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-primary/5" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-primary text-sm font-medium tracking-wide uppercase mb-3">
                {page.label}
              </p>
              <h1 className="font-heading text-[2rem] sm:text-[2.5rem] lg:text-[3.5rem] leading-[1.1] font-bold text-primary-dark tracking-tight">
                {page.title}{" "}
                <span className="text-primary">{page.accent}</span>
              </h1>
              <p className="text-text-secondary text-base leading-relaxed mt-5 max-w-xl">
                {page.intro}
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                {page.badges.map((text, i) => {
                  const Icon = badgeIcons[i];
                  return (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-sm text-text-secondary bg-white/50 backdrop-blur-sm border border-white/40 rounded-full px-4 py-2"
                  >
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    {text}
                  </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ─── Trust Flow ─── */}
          <div className="mb-20">
            <div className="text-center mb-10 bg-white/50 backdrop-blur-sm border border-white/40 rounded-[20px] py-6 px-8 mx-auto max-w-md shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="font-heading font-bold text-primary-dark text-2xl sm:text-3xl">
                {ARTISAN_CORNER ? "How It Works" : "In short"}
              </h2>
              <p className="text-text-secondary text-sm mt-2">
                {page.flowNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {page.flow.map((item, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border border-border-light rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  {/* Step number - clipped circle top-right */}
                  <div className="w-16 h-16 bg-primary/10 rounded-full absolute -right-3 -top-3">
                    <span className="absolute bottom-4 left-5 font-heading font-bold text-primary text-lg">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="relative z-10">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                      {item.icon}
                    </div>
                    <h3 className="font-heading font-bold text-primary-dark text-lg mb-1">
                      {item.label}
                    </h3>
                    <p className="text-text-secondary text-sm">{item.sub}</p>
                  </div>

                  {i < 3 && (
                    <ArrowRight className="hidden lg:block absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-5 h-5 text-border z-20" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ─── Step-by-Step Cards ─── */}
          <div className="mb-20">
            <div className="text-center mb-10 bg-white/50 backdrop-blur-sm border border-white/40 rounded-[20px] py-6 px-8 mx-auto max-w-md shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="font-heading font-bold text-primary-dark text-2xl sm:text-3xl">
                Step by Step
              </h2>
              <p className="text-text-secondary text-sm mt-2">
                {page.stepsNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {page.steps.map((step, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border border-border-light rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="h-44 overflow-hidden rounded-t-[20px]">
                    <img
                      src={step.image}
                      alt={step.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Step badge */}
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-primary-dark text-xs font-medium">
                      Step {i + 1}
                    </span>
                  </div>

                  {/* Glass content panel */}
                  <div className="mx-3 mb-3 -mt-6 relative z-10 bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl px-5 pt-4 pb-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        {step.icon}
                      </div>
                      <h3 className="font-heading font-bold text-primary-dark text-[15px] leading-snug">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-text-secondary text-[13px] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ─── FAQs ─── */}
          <div className="mb-20">
            <div className="text-center mb-10 bg-white/50 backdrop-blur-sm border border-white/40 rounded-[20px] py-6 px-8 mx-auto max-w-md shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <h2 className="font-heading font-bold text-primary-dark text-2xl sm:text-3xl">
                Common Questions
              </h2>
              <p className="text-text-secondary text-sm mt-2">
                {page.faqNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {page.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border border-border-light rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300 p-6"
                >
                  {/* Q number - clipped circle top-right */}
                  <div className="w-16 h-16 bg-primary/10 rounded-full absolute -right-3 -top-3">
                    <span className="absolute bottom-4 left-5 font-heading font-bold text-primary text-lg">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-primary-dark text-[15px] pr-8 mb-3">
                    {faq.q}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ─── Bottom CTA ─── */}
          <div className="relative overflow-hidden bg-white/80 backdrop-blur-sm border border-border-light rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.06)] p-8 sm:p-12">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/5" />
            <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-primary/5" />

            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-heading font-bold text-primary-dark text-xl sm:text-2xl">
                  {page.cta.title}
                </h3>
                <p className="text-text-secondary text-sm mt-2 max-w-lg">
                  {page.cta.text}
                </p>
              </div>
              <Link
                to={page.cta.href}
                className="shrink-0 h-12 px-8 rounded-full bg-primary text-white font-medium hover:bg-primary-dark transition-colors duration-300 inline-flex items-center gap-2"
              >
                {page.cta.button}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorks;
