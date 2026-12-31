import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import agentsService from "../../api/services/agents";
import listingsService from "../../api/services/listings";
import type { AgentPublic, Listing } from "../../api/types";
import avenue from "../../assets/hero_img_2.jpg";
import paystack from "../../assets/pt_2.png";
import redan from "../../assets/redan.png";
import ultramodern from "../../assets/ut_modern.jpeg";
import { sizedImage } from "../../lib/imageSize";
import AuthGate from "../ui/AuthGate";
import { calmTitle, recentListings, useLoad } from "./homeData";

/** Shown first when they are among the top performers. */
const FEATURED_EMAILS = [
  "omodolapookunlola@gmail.com",
  "danielsboluwatife@gmail.com",
];

const loadAgents = async (): Promise<AgentPublic[]> => {
  const { items } = await agentsService.list({
    limit: 100,
    sort: "top_performers",
  });
  const rank = (agent: AgentPublic) => {
    const place = FEATURED_EMAILS.indexOf((agent.email ?? "").toLowerCase());
    return place < 0 ? FEATURED_EMAILS.length : place;
  };
  return [...items].sort((a, b) => rank(a) - rank(b)).slice(0, 3);
};

const count = (total: number, one: string) =>
  `${total} ${total === 1 ? one : `${one}s`}`;

function Portrait({ agent }: { agent: AgentPublic }) {
  const [broken, setBroken] = useState(false);
  if (agent.avatarUrl && !broken)
    return (
      <img
        src={sizedImage(agent.avatarUrl, 640)}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
      />
    );
  const names = agent.name.trim().split(/\s+/);
  return (
    <div className="agents-initials" aria-hidden="true">
      {names.slice(0, 2).map((name) => name[0])}
    </div>
  );
}

export function Agents() {
  const { loading, failed, data: agents = [], retry } = useLoad(loadAgents);

  return (
    <section className="agents" aria-labelledby="agents-title">
      <div className="wrap agents-in">
        <div className="agents-words">
          <h2 id="agents-title" className="display" data-lines>
            Deal with someone <em>you can name</em>
          </h2>
          <p className="lede">
            Message an agent straight from the listing. A tick beside their name
            means they have passed our identity check.
          </p>
          <Link className="go" to="/find-agent">
            Find an agent <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        {failed ? (
          <div className="notice" role="alert">
            <p>Agents could not be loaded.</p>
            <button className="button" onClick={retry}>
              Try again
            </button>
          </div>
        ) : (
          <ul className="agents-list" aria-busy={loading}>
            {agents.map((agent) => (
              <li key={agent.id}>
                <AuthGate href={`/agent/${agent.id}`}>
                  <Portrait agent={agent} />
                  <h3>
                    {agent.name.trim()}
                    {agent.verified && (
                      <BadgeCheck size={18} role="img" aria-label="Verified" />
                    )}
                  </h3>
                  <p>{agent.agency}</p>
                  <p>
                    {agent.listingsCount > 0
                      ? count(agent.listingsCount, "active listing")
                      : agent.soldRentedCount > 0
                        ? count(agent.soldRentedCount, "closed deal")
                        : "New on PropertyLoop"}
                    {agent.rating > 0 && `, rated ${agent.rating.toFixed(1)}`}
                  </p>
                </AuthGate>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

interface Entry {
  home: Listing;
  event: string;
  when: Date;
}

const loadEntries = async (): Promise<Entry[]> => {
  const closed = (status: "SOLD" | "RENTED") =>
    listingsService
      .list({ status, limit: 6, sort: "newest" })
      .then((page) => page.items)
      .catch((): Listing[] => []);
  const [sold, rented, active] = await Promise.all([
    closed("SOLD"),
    closed("RENTED"),
    recentListings().catch((): Listing[] => []),
  ]);
  const seen = new Set<string>();
  return [...sold, ...rented, ...active.slice(0, 12)]
    .filter((home) => !seen.has(home.id) && seen.add(home.id))
    .map((home) => {
      const when = new Date(home.updatedAt ?? home.createdAt);
      const edited = +when - +new Date(home.createdAt) > 60_000;
      const event =
        home.status === "SOLD"
          ? "Sold"
          : home.status === "RENTED"
            ? "Rented"
            : edited
              ? "Updated"
              : "Listed";
      return { home, event, when };
    })
    .sort((a, b) => +b.when - +a.when)
    .slice(0, 5);
};

export function Logbook() {
  const { loading, data: entries = [] } = useLoad(loadEntries);

  return (
    <section className="wrap logbook" aria-labelledby="logbook-title">
      <div className="logbook-words">
        <h2 id="logbook-title" className="display" data-lines>
          Every home keeps a <em>logbook</em>
        </h2>
        <p className="lede">
          Listings, sales, rentals and repairs are written down against the
          property, so the next owner can read its history.
        </p>
        <Link className="go" to="/logbook/about">
          About logbooks <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <Link className="go" to="/logbook">
          Open the logbook <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <div>
        {!loading && entries.length === 0 ? (
          <p className="notice">New entries will appear here.</p>
        ) : (
          <ol className="logbook-page" aria-busy={loading}>
            {entries.map(({ home, event, when }) => (
              <li key={home.id}>
                <time dateTime={when.toISOString()}>
                  {when.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
                <b>{event}</b>
                <span>
                  {calmTitle(home.title)}
                  <small>{home.location}</small>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

const PARTNERS = [
  { name: "Ultramodern Engineering Limited", logo: ultramodern },
  { name: "Paystack", logo: paystack },
  {
    name: "REDAN, Real Estate Developers Association of Nigeria",
    logo: redan,
  },
];

export function Partners() {
  return (
    <section className="partners" aria-labelledby="partners-title">
      <div className="partners-photo">
        <img src={avenue} alt="" loading="lazy" />
        <h2 id="partners-title" className="display wrap" data-lines>
          Work with <em>PropertyLoop</em>
        </h2>
      </div>
      <ul className="partners-logos wrap" aria-label="Our partners">
        {PARTNERS.map((partner) => (
          <li key={partner.name}>
            <img
              src={partner.logo}
              alt={partner.name}
              loading="lazy"
            />
          </li>
        ))}
      </ul>
      <div className="partners-ways wrap">
        <div>
          <h3>Become a partner</h3>
          <p>
            We work with banks and mortgage providers, payment processors,
            insurers, building suppliers, legal and conveyancing firms, and
            government bodies. Partners can connect their services through our
            APIs and appear alongside PropertyLoop.
          </p>
          <Link className="go" to="/contact">
            Get in touch <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <a
            className="partners-mail"
            href="mailto:support.propertyloop@propertyloop.ng"
          >
            support.propertyloop@propertyloop.ng
          </a>
        </div>
        <div>
          <h3>Advertise here</h3>
          <p>
            Put your brand or development in front of buyers, renters, agents and
            owners while they are making property decisions.
          </p>
          <Link className="go" to="/advertise">
            View advertising packages{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
