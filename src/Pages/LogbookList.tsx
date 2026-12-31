import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  
  Bed,
  Bath,
  MapPin,
  ShieldCheck,
  Clock,
  Filter,
  Info,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import listingsService from "../api/services/listings";
import type { Listing } from "../api/types";
import { Stage, stageGhost } from "../components/ui/stage";

type StatusFilter = "ALL" | "SOLD" | "RENTED";

const LogbookList = () => {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const fetchByStatus = async () => {
      try {
        if (filter === "SOLD" || filter === "RENTED") {
          const res = await listingsService.list({
            status: filter,
            limit: 60,
            sort: "newest",
          });
          if (active) setItems(res.items || []);
          return;
        }
        // ALL - same blend the home-page section uses, so "View more" stays
        // consistent with what users saw on the home page:
        //   1. Closed sales (SOLD) and rentals (RENTED)
        //   2. Active listings that have been edited since posting
        //   3. Fallback to recent active listings when nothing else matches
        const [sold, rented, recent] = await Promise.all([
          listingsService
            .list({ status: "SOLD", limit: 60, sort: "newest" })
            .catch(() => ({ items: [] as Listing[] })),
          listingsService
            .list({ status: "RENTED", limit: 60, sort: "newest" })
            .catch(() => ({ items: [] as Listing[] })),
          listingsService
            .list({ limit: 60, sort: "newest" })
            .catch(() => ({ items: [] as Listing[] })),
        ]);

        // Active listings that have been edited (60s buffer for the
        // immediate-after-create write).
        const editedActive = (recent.items || []).filter((l) => {
          if (!l.updatedAt) return false;
          const created = new Date(l.createdAt).getTime();
          const updated = new Date(l.updatedAt).getTime();
          return updated - created > 60_000;
        });

        // Merge + dedupe by id (sold/rented win over edited-active).
        const seen = new Set<string>();
        const merged: Listing[] = [];
        for (const l of [
          ...(sold.items || []),
          ...(rented.items || []),
          ...editedActive,
        ]) {
          if (seen.has(l.id)) continue;
          seen.add(l.id);
          merged.push(l);
        }

        // Sort by most recent activity (updatedAt falling back to createdAt).
        merged.sort(
          (a, b) =>
            new Date(b.updatedAt ?? b.createdAt).getTime() -
            new Date(a.updatedAt ?? a.createdAt).getTime(),
        );

        // Last-ditch fallback for fresh deployments - if nothing else matched,
        // surface any active listings so the page isn't a wall of empty.
        const final =
          merged.length > 0 ? merged : recent.items || [];
        if (active) setItems(final);
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchByStatus();
    return () => {
      active = false;
    };
  }, [filter]);

  const soldCount = items.filter((p) => p.status === "SOLD").length;
  const rentedCount = items.filter((p) => p.status === "RENTED").length;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title="Every repair. *Every record.*" body="The history kept for each home on PropertyLoop."><Link to="/logbook/about" className={stageGhost}><Info className="h-4 w-4" aria-hidden="true" /> How logbooks work</Link></Stage>
      <main className="w-full gutter pt-8 lg:pt-12 pb-16">
        <div className="max-w-7xl mx-auto">
                    

                    

          {/* Stat strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
            <div className="bg-tile rounded-[24px] px-4 py-4 sm:px-5 sm:py-5">
              <p className="text-ink-2 text-xs">Total entries</p>
              <p className="font-heading font-bold text-ink text-xl sm:text-2xl mt-1">
                {items.length}
              </p>
            </div>
            <div className="bg-tile rounded-[24px] px-4 py-4 sm:px-5 sm:py-5">
              <p className="text-ink-2 text-xs">Sold</p>
              <p className="font-heading font-bold text-ink text-xl sm:text-2xl mt-1">
                {soldCount}
              </p>
            </div>
            <div className="bg-tile rounded-[24px] px-4 py-4 sm:px-5 sm:py-5">
              <p className="text-ink-2 text-xs">Rented</p>
              <p className="font-heading font-bold text-ink text-xl sm:text-2xl mt-1">
                {rentedCount}
              </p>
            </div>
          </div>

          {/* Filter chips */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
            <Filter className="w-4 h-4 text-ink-3 shrink-0" />
            {(["ALL", "SOLD", "RENTED"] as StatusFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`shrink-0 h-8 px-4 rounded-full text-xs font-medium border transition-all ${
                  filter === f
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-ink border-line hover:border-primary"
                }`}
              >
                {f === "ALL" ? "All" : f === "SOLD" ? "Sold" : "Rented"}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-tile rounded-[24px] overflow-hidden animate-pulse"
                >
                  <div className="h-40 bg-line" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 w-2/3 bg-line rounded-full" />
                    <div className="h-3 w-1/2 bg-line rounded-full" />
                    <div className="h-3 w-1/3 bg-line rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-tile rounded-[24px] py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-primary/60" />
              </div>
              <h3 className="font-heading font-bold text-ink text-lg">
                No logbook entries yet
              </h3>
              <p className="text-ink-2 text-sm mt-2 max-w-sm mx-auto">
                Listings move into the logbook after they're marked sold or
                rented. Check back soon - this page updates as deals close.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((p) => (
                <Link
                  key={p.id}
                  to={`/property/${p.id}`}
                  className="group relative bg-tile rounded-[24px] overflow-hidden hover:shadow-[0_8px_24px_rgba(31,111,67,0.15)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <div className="h-44 bg-primary-soft overflow-hidden relative">
                    {p.coverImage ? (
                      <img
                        src={p.coverImage}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : null}
                    <span
                      className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink"
                    >
                      {p.status === "SOLD" ? "Sold" : p.status === "RENTED" ? "Rented" : "Listed"}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading font-bold text-ink text-sm line-clamp-1">
                      {p.title}
                    </h3>
                    <div className="flex items-center gap-1 text-ink-2 text-xs mt-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{p.location}</span>
                    </div>
                    <div className="h-px bg-line my-3" />
                    <div className="flex items-center justify-between text-xs text-ink-2">
                      <span className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Bed className="w-3.5 h-3.5" />
                          {p.beds}
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="w-3.5 h-3.5" />
                          {p.baths}
                        </span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(p.createdAt).toLocaleDateString("en-NG", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LogbookList;
