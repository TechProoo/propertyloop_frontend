import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useListings } from "../api/hooks";
import {
  
  
  
  
  
  Search,
  LayoutGrid,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import EmptyState from "../components/ui/EmptyState";
import AdSlot from "../components/ui/AdSlot";
import SaveSearchButton from "../components/ui/SaveSearchButton";
import {
  listingFiltersFromQuery,
  savedSearchQuery,
} from "../api/services/savedSearches";
import HomeCard, { HomeCardSkeleton } from "../components/ui/HomeCard";
import { listingToTile } from "../components/Home/tileData";
import type { Listing } from "../api/types";
import { Stage } from "../components/ui/stage";

const SearchResultsContent = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeFilters = listingFiltersFromQuery(searchParams);
  const searchQuery = activeFilters.search || "";
  const [heroQuery, setHeroQuery] = useState(searchQuery);
  const [area, setArea] = useState(activeFilters.location || "");
  const [minimum, setMinimum] = useState(searchParams.get("minPrice") || "");
  const [maximum, setMaximum] = useState(searchParams.get("maxPrice") || "");
  const [bedrooms, setBedrooms] = useState(searchParams.get("minBeds") || "");
  const [preference, setPreference] = useState(activeFilters.type || "");
  const [filterError, setFilterError] = useState("");

  const {
    items: listings,
    loading,
    page,
    pages,
    nextPage,
  } = useListings({
    ...activeFilters,
    limit: 20,
  });


  const card = (home: Listing) => (
    <HomeCard key={home.id} data={listingToTile(home)} rating={home.rating} />
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (minimum && maximum && Number(minimum) > Number(maximum)) {
      setFilterError("Minimum budget cannot exceed maximum budget.");
      return;
    }
    const query = new URLSearchParams(savedSearchQuery(activeFilters));
    for (const [key, value] of Object.entries({
      search: heroQuery.trim(),
      location: area.trim(),
      minPrice: minimum,
      maxPrice: maximum,
      minBeds: bedrooms,
      type: preference,
    })) {
      if (value) query.set(key, value);
      else query.delete(key);
    }
    navigate(`/search?${query.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title={searchQuery ? `Homes for “*${searchQuery.replaceAll("*", "")}*”` : "Search *every home*"}><form
              onSubmit={handleSearch}
              className="flex flex-wrap items-end gap-3 rounded-[28px] bg-white p-5"
            >
              <label className="min-w-[180px] flex-1 text-xs font-semibold text-ink">
                Keyword
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search by location, LGA, or keyword..."
                  className="mt-1.5 block h-12 w-full rounded-full bg-tile px-4 text-[15px] font-normal"
                />
              </label>
              <label className="min-w-[150px] flex-1 text-xs font-semibold text-ink">
                Location
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Lekki"
                  maxLength={200}
                  className="mt-1.5 block h-12 w-full rounded-full bg-tile px-4 text-[15px] font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-ink">
                Preference
                <select
                  aria-label="Preference"
                  value={preference}
                  onChange={(e) =>
                    setPreference(e.target.value as typeof preference)
                  }
                  className="mt-1.5 block h-12 rounded-full bg-tile px-4 text-[15px] font-normal"
                >
                  <option value="">Rent or buy</option>
                  <option value="RENT">Rent</option>
                  <option value="SALE">Buy</option>
                  <option value="SHORTLET">Shortlet</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-ink">
                Min budget (₦)
                <input
                  type="number"
                  min={0}
                  step={1}
                  max={Number.MAX_SAFE_INTEGER}
                  value={minimum}
                  onChange={(e) => setMinimum(e.target.value)}
                  placeholder="Any"
                  className="mt-1.5 block h-12 w-32 rounded-full bg-tile px-4 text-[15px] font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-ink">
                Max budget (₦)
                <input
                  type="number"
                  min={0}
                  step={1}
                  max={Number.MAX_SAFE_INTEGER}
                  value={maximum}
                  onChange={(e) => setMaximum(e.target.value)}
                  placeholder="Any"
                  className="mt-1.5 block h-12 w-32 rounded-full bg-tile px-4 text-[15px] font-normal"
                />
              </label>
              <label className="text-xs font-semibold text-ink">
                Bedrooms
                <select
                  aria-label="Bedrooms"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="mt-1.5 block h-12 rounded-full bg-tile px-4 text-[15px] font-normal"
                >
                  <option value="">Any</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}+
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="h-12 rounded-full bg-primary px-6 text-[15px] font-bold text-white inline-flex items-center gap-2 transition-colors hover:bg-primary-press"
              >
                <Search className="w-4 h-4 text-white" /> Search
              </button>
            </form>{filterError && (
              <p role="alert" className="mt-3 text-sm font-semibold text-red-300">
                {filterError}
              </p>
            )}</Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-16 flex-1">
        <div className="max-w-7xl mx-auto">
          {!loading && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-bold text-ink">
                {listings.length} {listings.length === 1 ? "home" : "homes"}
              </p>
              <SaveSearchButton filters={activeFilters} />
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="homes-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <HomeCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Results Grid */}
          {!loading && listings.length > 0 && (
            <>
              <div className="homes-grid">
              {listings.slice(0, 2).map(card)}
              {listings.length > 2 && <AdSlot placement="SEARCH_INLINE" variant="card" />}
              {listings.slice(2).map(card)}
            </div>

              {/* Load More Button */}
              {!!page && !!pages && page < pages && (
                <div className="mt-12 text-center">
                  <button
                    onClick={nextPage}
                    disabled={loading}
                    className="h-11 px-8 rounded-full bg-white border border-line text-ink text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Loading..." : "Load more results"}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Empty State */}
          {!loading && listings.length === 0 && (
            <EmptyState
              icon={<Search className="w-10 h-10" />}
              title="No Properties Found"
              description={
                searchQuery
                  ? `No properties match "${searchQuery}". Try adjusting your search terms.`
                  : "Enter a search query to find properties."
              }
              actions={[
                {
                  label: "Browse All Properties",
                  icon: <LayoutGrid className="w-4 h-4" />,
                  onClick: () => navigate("/buy"),
                  variant: "primary",
                },
              ]}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default function SearchResults() {
  const [params] = useSearchParams();
  return <SearchResultsContent key={params.toString()} />;
}
