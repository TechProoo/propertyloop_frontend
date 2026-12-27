import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, FileText, Handshake, Scale, Download } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";

const ease = [0.23, 1, 0.32, 1] as const;

interface Section { id: string; title: string; content: string[]; list?: string[]; after?: string[] }

const legalContent: Record<string, { title: string; icon: React.ReactNode; updated: string; sections: Section[]; download?: { href: string; label: string } }> = {
  privacy: {
    title: "Privacy Policy",
    icon: <ShieldCheck className="w-6 h-6" />,
    updated: "July 27, 2026",
    download: { href: "/privacy-policy.pdf", label: "Download PDF" },
    sections: [
      { id: "collection", title: "1. Information We Collect", content: [
        "We collect information you provide directly: name, email, phone number, and address when you create an account. For agents we also collect business details: agency name, business address and company registration (RC) number.",
        "We automatically collect usage data including IP address, browser type, pages visited, search queries, and property interactions to improve our platform and personalise your experience.",
        "We do not collect face data. PropertyLoop does not perform facial recognition, face mapping, face matching, liveness checks or any other biometric analysis, and never asks you to photograph your face. Photographs you choose to upload, such as a profile picture or property images, are stored and displayed as ordinary images and are never used for biometric identification. Because no face data is collected, none is stored, shared or retained.",
      ]},
      { id: "usage", title: "2. How We Use Your Information", content: [
        "We use your information to provide and improve PropertyLoop services, match you with verified agents and vendors, send relevant property alerts, and comply with legal obligations.",
        "Agent verification is a business check only. We confirm that an agency is a real, registered business using the agency name, business address and RC registration number the agent provides, checked against public company records. It does not involve biometric or face data.",
      ]},
      { id: "sharing", title: "3. Information Sharing", content: [
        "We share your contact information with agents when you enquire about a listing and with vendors when you book a service. We never sell your personal data to third parties.",
        "We do not share face data with any third party, because we do not collect it. No biometric or identity-verification vendor receives data from PropertyLoop.",
        "We may disclose information when required by Nigerian law, to protect PropertyLoop's rights, or to prevent fraud and abuse on the platform.",
      ]},
      { id: "cookies", title: "4. Cookies & Tracking", content: [
        "We use cookies and similar technologies to remember your preferences, analyse platform usage via PostHog, and deliver relevant content. You can manage cookie preferences in your browser settings.",
      ]},
      { id: "rights", title: "5. Your Rights", content: [
        "You have the right to access, correct, or delete your personal data. You can update your information in your dashboard settings or contact us at privacy@propertyloop.ng. Account deletion requests are processed within 30 days.",
      ]},
      { id: "security", title: "6. Data Security", content: [
        "We implement industry-standard security measures including encryption in transit (TLS), secure storage, and regular security audits.",
      ]},
    ],
  },
  terms: {
    title: "Terms of Service",
    icon: <FileText className="w-6 h-6" />,
    updated: "December 26, 2026",
    download: { href: "/terms-of-service.pdf", label: "Download PDF" },
    sections: [
      { id: "acceptance", title: "1. Acceptance of Terms", content: [
        "By accessing or using PropertyLoop, you agree to be bound by these Terms of Service. If you do not agree, you may not use the platform. These terms apply to all users: buyers, renters, agents, and marketplace sellers.",
      ]},
      { id: "accounts", title: "2. User Accounts", content: [
        "You must provide accurate information when creating an account. You are responsible for maintaining the security of your account credentials. PropertyLoop reserves the right to suspend accounts that violate these terms.",
        "Agent accounts require KYC verification through Smile Identity before they can list properties. Providing false verification information will result in permanent account suspension.",
      ]},
      { id: "listings", title: "3. Property Listings", content: [
        "All property listings must be submitted by KYC-verified agents. Individual landlord listings are not permitted. Agents are responsible for the accuracy of listing information, pricing, and property images.",
        "PropertyLoop reserves the right to remove listings that contain misleading information, inflated pricing, or violate Nigerian property law.",
      ]},
      { id: "liability", title: "4. Limitation of Liability", content: [
        "PropertyLoop provides a marketplace platform. We do not own, manage, or inspect properties. While we verify agent identities, we are not liable for the condition of properties, the quality of products bought from marketplace sellers, or disputes between users.",
      ]},
      { id: "termination", title: "5. Termination", content: [
        "Either party may terminate the relationship at any time. Upon termination, your data will be handled according to our Privacy Policy.",
      ]},
    ],
  },
  "refund-policy": {
    title: "Refund & Escrow Policy",
    icon: <Scale className="w-6 h-6" />,
    updated: "July 9, 2026",
    download: { href: "/refund-policy.pdf", label: "Download PDF" },
    sections: [
      { id: "escrow-payment", title: "1. Escrow Payment", content: [
        "When a customer books a service through PropertyLoop, payment is made upfront and securely held in escrow. The vendor is notified immediately that payment has been secured and may commence the agreed service.",
        "Funds held in escrow remain under PropertyLoop's control until the transaction is successfully completed or resolved through our dispute process.",
      ]},
      { id: "completion", title: "2. Completion of Service", content: [
        "After the vendor completes the requested service, the customer will be asked to confirm one of the following:",
      ], list: [
        "Accept that the service has been completed satisfactorily and authorize the release of funds to the vendor.",
        "Raise a dispute if the customer believes the service was not delivered as agreed.",
      ], after: ["Until one of these actions occurs, the payment remains in escrow."]},
      { id: "release", title: "3. Release of Funds", content: [
        "PropertyLoop will release escrow funds to the vendor when:",
      ], list: [
        "The customer confirms satisfactory completion of the service.",
        "A dispute investigation concludes that the vendor fulfilled the agreed service obligations.",
        "The customer does not respond within the specified confirmation period after receiving reminders, where applicable under PropertyLoop's operating procedures.",
      ]},
      { id: "disputes", title: "4. Dispute Resolution", content: [
        "If a customer is dissatisfied with the service provided, they may submit a dispute through the PropertyLoop platform or website before the escrow funds are released.",
        "Both the customer and vendor may be required to provide supporting evidence, including but not limited to:",
      ], list: [
        "Photographs or videos",
        "Written communication",
        "Proof of work completed",
        "Any other relevant documentation",
      ], after: ["PropertyLoop will review all available evidence fairly and impartially before making a decision."]},
      { id: "eligibility", title: "5. Refund Eligibility", content: [
        "A customer may be eligible for a full or partial refund if PropertyLoop determines that:",
      ], list: [
        "The agreed service was not delivered.",
        "The vendor failed to perform the work within the agreed scope without reasonable justification.",
        "The completed work significantly failed to meet the agreed specifications.",
        "The vendor abandoned the project without acceptable cause.",
        "Fraudulent or misleading conduct occurred.",
      ], after: ["Approved refunds will be returned to the customer's original payment method, where applicable."]},
      { id: "not-granted", title: "6. When Refunds Will Not Be Granted", content: [
        "Refund requests may be declined where:",
      ], list: [
        "The customer approved the release of escrow funds before raising concerns.",
        "The dispute evidence shows that the vendor completed the agreed service satisfactorily.",
        "The dissatisfaction relates to issues outside the original scope of work.",
        "The customer prevented or delayed completion of the service.",
        "The dispute is submitted after the applicable dispute period has expired.",
      ]},
      { id: "role", title: "7. PropertyLoop's Role", content: [
        "PropertyLoop acts solely as a neutral escrow and dispute resolution platform. While we carefully review evidence submitted by both parties, we do not perform or supervise the services ourselves and cannot guarantee the quality of any vendor's work.",
        "Our responsibility is to facilitate secure payments and provide a fair process for resolving disputes.",
      ]},
      { id: "decisions", title: "8. Dispute Decisions", content: [
        "After reviewing all submitted evidence, PropertyLoop may decide to:",
      ], list: [
        "Release the full escrow payment to the vendor.",
        "Refund the full escrow amount to the customer.",
        "Issue a partial refund and release the remaining balance to the vendor where appropriate and supported by the evidence.",
      ], after: ["All decisions are made in good faith based on the information available."]},
      { id: "processing", title: "9. Processing Time", content: [
        "Dispute reviews generally begin once all required information has been received. Refunds, where approved, will be processed within a reasonable timeframe, although the exact time for funds to appear may depend on the customer's payment provider or financial institution.",
      ]},
      { id: "contact", title: "10. Contact Us", content: [
        "For questions regarding refunds or escrow transactions, please contact PropertyLoop Customer Support through the contact details provided on our website or mobile application.",
      ]},
    ],
  },
  "agent-agreement": {
    title: "Agent Agreement",
    icon: <Handshake className="w-6 h-6" />,
    updated: "March 1, 2026",
    sections: [
      { id: "eligibility", title: "1. Eligibility & KYC", content: [
        "To list properties on PropertyLoop, you must be a registered real estate agent or work for a registered agency. All agents must complete KYC verification through Smile Identity, providing a valid government-issued ID, proof of address, and agency registration documents.",
        "Verification typically takes 24-48 hours. Your agent badge will be activated once verification is complete. You must update your KYC annually.",
      ]},
      { id: "standards", title: "2. Listing Standards", content: [
        "All listings must include accurate pricing, genuine property photographs (no stock photos), correct address and specifications, and valid property documents (C of O, survey plan, etc.).",
        "Agents must not inflate prices, misrepresent property conditions, or list properties they are not authorised to sell or rent. Violations result in listing removal and potential account suspension.",
      ]},
      { id: "commission", title: "3. Commission & Fees", content: [
        "PropertyLoop does not charge agents to list properties. We earn through service fees on completed transactions (5% on sales, 5% on rental deposits). Agents set their own agency fees separately.",
      ]},
      { id: "crm", title: "4. Agent CRM & Tools", content: [
        "An active ₦5,000 monthly subscription is required for agent access on the website and app. The subscription renews monthly through Paystack until you turn off automatic renewal. You retain access until the end of the period you have paid for.",
      ]},
      { id: "conduct", title: "5. Professional Conduct", content: [
        "Agents must respond to enquiries within 24 hours, maintain accurate availability, conduct viewings professionally, and comply with all Nigerian real estate regulations.",
        "PropertyLoop monitors agent response rates and client reviews. Agents with consistently low ratings or slow response times may have their visibility reduced.",
      ]},
      { id: "termination", title: "6. Termination", content: [
        "Either party may terminate this agreement with 30 days notice. Active listings will remain until their natural expiry.",
        "PropertyLoop may immediately suspend agents who engage in fraud, misrepresentation, or illegal activity.",
      ]},
    ],
  },
};

const Legal = () => {
  const { slug } = useParams<{ slug: string }>();
  const page = legalContent[slug || ""];

  if (!page) {
    return (
      <div className="min-h-screen bg-[#f5f0eb]">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 px-6">
          <h1 className="font-heading font-bold text-primary-dark text-2xl mb-2">Page not found</h1>
          <Link to="/" className="mt-4 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors">Back to Home</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      <Navbar />
      <main className="w-full px-6 md:px-12 lg:px-20 pt-5 pb-0">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-text-secondary text-sm mb-8">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-primary-dark font-medium">{page.title}</span>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 mb-20">
            {/* Sidebar TOC */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} className="lg:w-65 shrink-0 lg:sticky lg:top-[calc(2rem+var(--dl-bar-h))] lg:self-start">
              <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">{page.icon}</div>
                  <div>
                    <h2 className="font-heading font-bold text-primary-dark text-sm">{page.title}</h2>
                    <p className="text-text-subtle text-[11px]">Updated {page.updated}</p>
                  </div>
                </div>
                <div className="h-px bg-border-light mb-3" />
                <nav className="flex flex-col gap-1.5">
                  {page.sections.map((s) => (
                    <a key={s.id} href={`#${s.id}`} className="text-text-secondary text-xs hover:text-primary transition-colors py-1 truncate">{s.title}</a>
                  ))}
                </nav>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4, ease }} className="flex-1">
              <div className="bg-white/70 backdrop-blur-md border border-white/40 rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-2">
                  <h1 className="font-heading font-bold text-primary-dark text-2xl">{page.title}</h1>
                  {page.download && (
                    <a
                      href={page.download.href}
                      download
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
                    >
                      <Download className="w-4 h-4" /> {page.download.label}
                    </a>
                  )}
                </div>
                <p className="text-text-subtle text-xs mb-8">Last updated: {page.updated} · PropertyLoop Ltd.</p>

                <div className="flex flex-col gap-8">
                  {page.sections.map((section) => (
                    <div key={section.id} id={section.id}>
                      <h2 className="font-heading font-bold text-primary-dark text-base mb-3">{section.title}</h2>
                      {section.content.map((para, i) => (
                        <p key={i} className="text-text-secondary text-sm leading-relaxed mb-3 last:mb-0">{para}</p>
                      ))}
                      {section.list && (
                        <ul className="list-disc pl-5 mt-1 mb-3 flex flex-col gap-1.5">
                          {section.list.map((item, i) => (
                            <li key={i} className="text-text-secondary text-sm leading-relaxed marker:text-primary">{item}</li>
                          ))}
                        </ul>
                      )}
                      {section.after?.map((para, i) => (
                        <p key={i} className="text-text-secondary text-sm leading-relaxed mb-3 last:mb-0">{para}</p>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="h-px bg-border-light my-8" />
                <p className="text-text-subtle text-xs">
                  If you have questions about this policy, contact us at{" "}
                  <Link to="/contact" className="text-primary hover:underline">support.propertyloop@propertyloop.ng</Link>.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Legal;
