import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  LogOut,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import avenue from "../../assets/hero_img_2.jpg";
import Logo from "../../assets/logo_lockup.webp";
import { ARTISAN_CORNER, PRODUCT_MARKETPLACE } from "../../config/features";
import { useAuth } from "../../context/AuthContext";
import { useStoreCart } from "../../context/StoreCartContext";
import SocialLinks from "./SocialLinks";
import "./site.css";

const SEARCH_CATEGORIES = [
  { label: "All", path: "/buy" },
  { label: "Buy", path: "/buy" },
  { label: "Rent", path: "/rent" },
  { label: "Shortlet", path: "/shortlet" },
] as const;

interface MenuLink {
  label: string;
  href: string;
  about: string;
}

const MAIN_LINKS: MenuLink[] = [
  { label: "Buy", href: "/buy", about: "Houses, apartments and land for sale across Nigeria." },
  { label: "Rent", href: "/rent", about: "Homes to rent, with the agent one message away." },
  { label: "Shortlets", href: "/shortlet", about: "Places to stay, priced by the night." },
  { label: "Sell", href: "/sell", about: "Put your property in front of people who are looking." },
  ...(PRODUCT_MARKETPLACE
    ? [{ label: "Marketplace", href: "/marketplace", about: "Furniture, lighting and building materials for the home." }]
    : []),
  { label: "Find an agent", href: "/find-agent", about: "Look up an agent and see what they have listed." },
  { label: "Feed", href: "/feed", about: "Posts and new homes from people on PropertyLoop." },
];

const MORE_LINKS = [
  { label: "Facility management", href: "/facility-management" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Advertise", href: "/advertise" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Saved searches", href: "/saved-searches" },
];

const BAR_LINKS = MAIN_LINKS.filter((link) =>
  ["/buy", "/rent", "/shortlet", "/marketplace", "/find-agent"].includes(link.href),
);

const Navbar = () => {
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("All");
  const [pointedAt, setPointedAt] = useState<MenuLink>();
  const { pathname: path } = useLocation();
  const navigate = useNavigate();
  const { user, isLoggedIn, logoutWithRedirect, loggingOut } = useAuth();
  const { count: cartCount } = useStoreCart();
  const accountRef = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const isHome = path === "/";

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    const category = SEARCH_CATEGORIES.find((c) => c.label === searchCategory);
    const basePath = category?.path ?? "/buy";
    navigate(q ? `${basePath}?q=${encodeURIComponent(q)}` : basePath);
  }

  const openMenu = () => {
    setPointedAt(undefined);
    menu.current?.showModal();
  };
  const closeMenu = () => menu.current?.close();
  const current = (href: string) => (path === href ? "page" : undefined);

  const dashboardHref =
    user?.role === "AGENT"
      ? "/agent-dashboard"
      : user?.role === "VENDOR" && ARTISAN_CORNER
        ? "/vendor-dashboard"
        : "/dashboard";

  const initials = (user?.name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const cart = PRODUCT_MARKETPLACE && (
    <Link
      to="/marketplace/cart"
      className="site-icon"
      aria-label={
        cartCount > 0 ? `Marketplace cart, ${cartCount} items` : "Marketplace cart"
      }
      onClick={closeMenu}
    >
      <ShoppingBag size={20} aria-hidden="true" />
      {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
    </Link>
  );

  return (
    <header className={isHome ? "site-header is-home" : "site-header"}>
      <nav className="site-bar" aria-label="Main navigation">
        <Link to="/" className="site-logo">
          <img src={Logo} alt="PropertyLoop" width={480} height={159} />
        </Link>

        <div className="site-links">
          {BAR_LINKS.map((link) => (
            <Link key={link.href} to={link.href} aria-current={current(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>

        {!isHome && (
          <form className={`site-search${/^\/(buy|rent|shortlet|search|marketplace|marketplace\/products|find-agent|video-tours|new-developments)$/.test(path) ? " is-off" : ""}`} role="search" onSubmit={handleSearch}>
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              aria-label="Search category"
            >
              {SEARCH_CATEGORIES.map((c) => (
                <option key={c.label}>{c.label}</option>
              ))}
            </select>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Area, city or landmark"
              aria-label="Search properties"
            />
            <button type="submit" aria-label="Search">
              <Search size={18} aria-hidden="true" />
            </button>
          </form>
        )}

        <div className="site-actions">
          {cart}
          {isLoggedIn ? (
            <>
              {user?.role === "AGENT" && (
                <Link to="/add-property" className="site-wide">
                  <Plus size={18} aria-hidden="true" /> Add property
                </Link>
              )}
              <Link
                to={dashboardHref}
                className="site-wide"
                aria-current={current(dashboardHref)}
              >
                Dashboard
              </Link>
              <div ref={accountRef} className="site-account">
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-label="Account menu"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" />
                  ) : (
                    <span>{initials || "PL"}</span>
                  )}
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
                {accountOpen && (
                  <div className="site-account-menu">
                    <p>
                      <b>{user?.name}</b>
                      {user?.email}
                    </p>
                    <Link to="/saved-searches" onClick={() => setAccountOpen(false)}>
                      <Bookmark size={18} aria-hidden="true" /> Saved searches
                    </Link>
                    <Link to="/settings" onClick={() => setAccountOpen(false)}>
                      <Settings size={18} aria-hidden="true" /> Settings
                    </Link>
                    <button onClick={logoutWithRedirect} disabled={loggingOut}>
                      <LogOut size={18} aria-hidden="true" />
                      {loggingOut ? "Logging out…" : "Log out"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="site-wide">
                Sign in
              </Link>
              <Link to="/onboarding" className="site-wide site-join">
                Join free
              </Link>
            </>
          )}
          <button
            type="button"
            className="site-menu-button"
            onClick={openMenu}
            aria-haspopup="dialog"
          >
            Menu
            <i aria-hidden="true" />
          </button>
        </div>
      </nav>

      <dialog ref={menu} className="site-menu" aria-label="Menu">
        <div className="site-menu-side" aria-hidden="true">
          <img src={avenue} alt="" loading="lazy" />
          <p key={pointedAt?.href}>
            {pointedAt?.about ??
              "Buy it, rent it, stay the night, then furnish it."}
          </p>
        </div>
        <div className="site-menu-main">
          <div className="site-menu-top">
            {cart}
            <button type="button" onClick={closeMenu}>
              Close <X size={20} aria-hidden="true" />
            </button>
          </div>
          <ul className="site-menu-links">
            {MAIN_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  onClick={closeMenu}
                  onPointerEnter={() => setPointedAt(link)}
                  onFocus={() => setPointedAt(link)}
                  aria-current={current(link.href)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="site-menu-more">
            {MORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  onClick={closeMenu}
                  aria-current={current(link.href)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="site-menu-end">
            <div className="site-menu-account">
              {isLoggedIn ? (
                <>
                  <Link to={dashboardHref} onClick={closeMenu}>
                    Dashboard
                  </Link>
                  {user?.role === "AGENT" && (
                    <Link to="/add-property" onClick={closeMenu}>
                      Add property
                    </Link>
                  )}
                  <Link to="/settings" onClick={closeMenu}>
                    Settings
                  </Link>
                  <button
                    onClick={() => {
                      closeMenu();
                      logoutWithRedirect();
                    }}
                    disabled={loggingOut}
                  >
                    {loggingOut ? "Logging out…" : "Log out"}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/onboarding" onClick={closeMenu}>
                    Join free
                  </Link>
                  <Link to="/login" onClick={closeMenu}>
                    Sign in
                  </Link>
                </>
              )}
            </div>
            <SocialLinks />
          </div>
        </div>
      </dialog>
    </header>
  );
};

export default Navbar;
