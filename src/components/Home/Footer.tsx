import { Link } from "react-router-dom";
import SocialLinks from "./SocialLinks";
import "./site.css";

const footerLinks = {
  Explore: [
    { label: "Buy", href: "/buy" },
    { label: "Rent", href: "/rent" },
    { label: "Shortlet", href: "/shortlet" },
    // { label: "New Developments", href: "/new-developments" },
    { label: "Find Agent", href: "/find-agent" },
    { label: "Property Logbook", href: "/logbook" },
  ],
  // Artisan Corner is hidden (src/config/features.ts). The new marketplace
  // and facility management are now the active commerce links in this
  // column. Nothing is deleted so a flag flip restores the trades links.
  Marketplace: [
    { label: "Browse marketplace", href: "/marketplace" },
    { label: "All products", href: "/marketplace/products" },
    { label: "Your cart", href: "/marketplace/cart" },
    { label: "Sell on PropertyLoop", href: "/onboarding?role=vendor" },
    { label: "Facility Management", href: "/facility-management" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "How It Works", href: "/how-it-works" },
    { label: "Careers", href: "/careers" },
    { label: "Blog", href: "/blog" },
    { label: "Advertise with Us", href: "/advertise" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/legal/privacy" },
    { label: "Terms of Service", href: "/legal/terms" },
    { label: "Refund & Escrow Policy", href: "/legal/refund-policy" },
    { label: "Agent Agreement", href: "/legal/agent-agreement" },
  ],
};

const toTop = () => window.scrollTo({ top: 0, left: 0 });

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer-in">
      <div className="site-footer-lead">
        <p>
          From first search to signed contract, and everything that happens after
          the keys are handed over.
        </p>
        <SocialLinks />
      </div>
      <nav className="site-footer-links" aria-label="Footer">
        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading}>
            <h2>{heading}</h2>
            <ul>
              {links.map((link) => (
                <li key={link.label}>
                  {/* ScrollToTop only fires on pathname *change*; the click
                      handler covers a link to the page you're already on. */}
                  <Link to={link.href} onClick={toTop}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
    <div className="site-footer-legal">
      <p>
        &copy; {new Date().getFullYear()} PropertyLoop. All rights reserved.
      </p>
      <p>
        <Link to="/legal/privacy" onClick={toTop}>
          Privacy
        </Link>
        <Link to="/legal/terms" onClick={toTop}>
          Terms
        </Link>
        <Link to="/legal/privacy" onClick={toTop}>
          Cookies
        </Link>
      </p>
    </div>
    <p className="site-footer-name" aria-hidden="true">
      Property<span>Loop</span>
    </p>
  </footer>
);

export default Footer;
