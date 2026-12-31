import { useCallback, useEffect, useRef, useState } from "react";
import {
  
  
  
  
  
  WifiOff,
  RotateCcw,
  LayoutGrid,
} from "lucide-react";
import Seo from "../components/Seo";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import EmptyState from "../components/ui/EmptyState";
import listingsService from "../api/services/listings";
import type { Listing } from "../api/types";
import HomeCard, { HomeCardSkeleton } from "../components/ui/HomeCard";
import { listingToTile } from "../components/Home/tileData";
import { Stage } from "../components/ui/stage";

const PAGE_SIZE = 12;

const FeaturedProperties = () => {
  const [homes, setHomes] = useState<Listing[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchPage = useCallback((pageToLoad: number) => {
    const isFirst = pageToLoad === 1;
    if (isFirst) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(false);

    listingsService
      .list({ limit: PAGE_SIZE, page: pageToLoad, sort: "newest" })
      .then((res) => {
        const fresh = res.items.filter(
          (l) => l.type === "SALE" || l.type === "RENT",
        );
        setHomes((prev) => {
          if (isFirst) return fresh;
          // Guard against duplicates if the same page loads twice
          const seen = new Set(prev.map((h) => h.id));
          return [...prev, ...fresh.filter((h) => !seen.has(h.id))];
        });
        setPage(res.page);
        setPages(res.pages);      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        setLoading(false);
        setLoadingMore(false);
      });
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  // Infinite scroll - load the next page when the sentinel enters the viewport
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    if (loading || loadingMore || error) return;
    if (page >= pages) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPage(page + 1);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [page, pages, loading, loadingMore, error, fetchPage]);

  const hasMore = page < pages;

  return (
    <div className="min-h-screen bg-white">
      <Seo
        title="Featured Properties"
        description="The newest homes for sale and to rent on PropertyLoop."
        path="/featured"
        keywords="featured properties Nigeria, verified listings, buy property, rent property Lagos"
      />
      <Navbar />
<Stage title="Featured *properties*" body="The newest homes for sale and to rent." />

      <main className="w-full gutter pt-8 lg:pt-12 pb-16">
        <div className="max-w-7xl mx-auto">
                    

          {/* Loading (initial) */}
          {loading && (
            <div className="homes-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <HomeCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-4">
                <WifiOff className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="font-heading font-bold text-ink text-lg">
                Couldn’t load properties
              </h3>
              <p className="text-ink-2 text-sm mt-2 max-w-sm">
                Check your internet connection and try again.
              </p>
              <button
                onClick={() => fetchPage(page > 0 ? page : 1)}
                className="mt-6 h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-stage transition-colors inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && homes.length === 0 && (
            <EmptyState
              icon={<LayoutGrid className="w-10 h-10" />}
              title="Featured Properties Coming Soon"
              description="Our agents are curating the best properties for you. Check back soon to discover hand-picked homes."
              actions={[]}
            />
          )}

          {/* Grid */}
          {!loading && !error && homes.length > 0 && (
            <>
              <div className="homes-grid">
              {homes.map((home) => (
                <HomeCard key={home.id} data={listingToTile(home)} rating={home.rating} />
              ))}
            </div>

              {/* Infinite-scroll sentinel + loading indicator */}
              <div ref={sentinelRef} className="h-10" />
              {loadingMore && (
                <div className="mt-8 flex justify-center">
                  <div className="inline-flex items-center gap-2 text-ink-2 text-sm">
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Loading more properties…
                  </div>
                </div>
              )}
              {!hasMore && !loadingMore && (
                <p className="mt-12 text-center text-ink-2 text-sm">
                  You’ve seen them all.
                </p>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FeaturedProperties;
