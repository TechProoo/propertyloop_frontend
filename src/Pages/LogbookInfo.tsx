import { Link } from "react-router-dom";
import { ArrowRight, Shield, Clock, CheckCircle, Users } from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { Stage } from "../components/ui/stage";

const LogbookInfo = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage back={{ to: "/logbook", label: "Logbooks" }} title="Every repair. *Every record.*" body="Each home on PropertyLoop has a digital logbook for its sales, rentals, repairs and maintenance." />
      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
                

        {/* Benefits */}
        <section className="max-w-6xl mx-auto mb-20">
          <h2 className="font-display text-3xl text-ink mb-12 text-center">
            Why Property Logbooks Matter
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: <Shield className="w-6 h-6" />,
                title: "Build Trust",
                description:
                  "Verified service records prove property maintenance and condition. Buyers and tenants feel confident knowing the complete history.",
              },
              {
                icon: <Clock className="w-6 h-6" />,
                title: "Save Time",
                description:
                  "No more searching through receipts and documents. All maintenance records are organized and accessible in one place.",
              },
              {
                icon: <CheckCircle className="w-6 h-6" />,
                title: "Increase Value",
                description:
                  "Well-maintained properties with documented service history command higher prices and rent faster.",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Transparency",
                description:
                  "Share relevant logbook entries with buyers, tenants, and contractors. Full control over what information is visible.",
              },
            ].map((benefit, idx) => (
              <div
                key={idx}
                className="bg-tile rounded-2xl p-6 hover:shadow-[0_8px_24px_rgba(31,111,67,0.15)] transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                  {benefit.icon}
                </div>
                <h3 className="font-heading font-bold text-ink text-lg mb-2">
                  {benefit.title}
                </h3>
                <p className="text-ink-2 text-sm leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-4xl mx-auto mb-20">
          <h2 className="font-display text-3xl text-ink mb-12 text-center">
            How It Works
          </h2>
          <div className="space-y-6">
            {[
              {
                step: "1",
                title: "Property Listed",
                description:
                  "When you list a property on PropertyLoop, it automatically receives a unique digital logbook.",
              },
              {
                step: "2",
                title: "Service Recorded",
                description:
                  "Any maintenance, repair, or service is recorded with photos, dates, and costs.",
              },
              {
                step: "3",
                title: "Verified Entry",
                description:
                  "Each logbook entry is timestamped and verified for authenticity and accuracy.",
              },
              {
                step: "4",
                title: "Shared Securely",
                description:
                  "Share relevant entries with buyers, tenants, or contractors while maintaining privacy.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-6 items-start"
              >
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-heading font-bold text-lg shrink-0">
                  {item.step}
                </div>
                <div className="pt-2">
                  <h3 className="font-heading font-bold text-ink text-lg mb-2">
                    {item.title}
                  </h3>
                  <p className="text-ink-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto mb-20">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-[28px] p-12 text-center">
            <h2 className="font-display text-2xl sm:text-3xl text-ink mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-ink-2 mb-6 max-w-2xl mx-auto">
              Create your account and start building property logbooks for your listings today.
            </p>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-2 h-11 px-7 rounded-full bg-primary text-white text-sm font-bold hover:bg-stage transition-colors shadow-lg shadow-primary/30"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default LogbookInfo;
