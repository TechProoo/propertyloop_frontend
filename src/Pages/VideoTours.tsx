import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bed,
  Bath,
  Maximize,
  Play,
  X,
  
  Eye,
  MapPin,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import listingsService from "../api/services/listings";
import type { Listing } from "../api/types";
import { Stage, StageSearch } from "../components/ui/stage";

const VideoTours = () => {
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    const loadVideoListings = async () => {
      try {
        const result = await listingsService.list({ limit: 100 });
        const videosOnly = result.items.filter(
          (l) => l.videoUrl && l.status !== "SOLD" && l.status !== "RENTED",
        );
        setListings(videosOnly);
      } catch (error) {
        console.error("Failed to load video listings:", error);
        setListings([]);
      }
    };
    loadVideoListings();
  }, []);

  const filtered = listings.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.location.toLowerCase().includes(q) ||
      v.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
<Stage title="Walk through *before you visit*" body="Video tours filmed by the agents who list the homes."><StageSearch value={searchQuery} onChange={setSearchQuery} placeholder="Property or area" /></Stage>

      <main className="w-full gutter pt-8 lg:pt-12 pb-0">
        <div className="max-w-7xl mx-auto">
                    

                    

          {/* Results */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
            <p className="text-ink-2 text-sm">
              Showing{" "}
              <span className="font-bold text-ink">
                {filtered.length}
              </span>{" "}
              video tours
            </p>
            
          </div>

          {/* ─── Video Grid ─── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-20">
            {filtered.map((tour, i) => {
              const categoryLabel =
                tour.type === "SALE"
                  ? "For Sale"
                  : tour.type === "RENT"
                    ? "For Rent"
                    : "Shortlet";
              const categoryStyles =
                tour.type === "SALE"
                  ? "bg-primary text-white"
                  : tour.type === "RENT"
                    ? "bg-blue-500 text-white"
                    : "bg-amber-500 text-white";
              const period = tour.period && tour.period.replace(/^\//, "");
              return (
                <div
                  key={tour.id}
                  className="group relative overflow-hidden bg-tile rounded-[24px] hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Video / Thumbnail */}
                  <div className="relative h-56 sm:h-64 overflow-hidden rounded-t-[20px] bg-black">
                    {/* Category pill */}
                    <span
                      className={`absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${categoryStyles}`}
                    >
                      {categoryLabel}
                    </span>
                    {playingIdx === i && tour.videoUrl ? (
                      <>
                        {tour.videoUrl.includes("youtu") ||
                        tour.videoUrl.includes("vimeo") ? (
                          <iframe
                            src={`${tour.videoUrl}?autoplay=1`}
                            title={tour.title}
                            allow="autoplay; encrypted-media"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        ) : (
                          <video
                            src={tour.videoUrl}
                            autoPlay
                            controls
                            className="w-full h-full"
                          />
                        )}
                        <button
                          onClick={() => setPlayingIdx(null)}
                          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <img
                          src={tour.coverImage}
                          alt={tour.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />

                        {/* Play button */}
                        <button
                          onClick={() => setPlayingIdx(i)}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-300">
                            <Play className="w-7 h-7 text-ink fill-stage ml-0.5" />
                          </div>
                        </button>

                        <div className="absolute top-3 right-3 flex items-center gap-2">
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                            <Eye className="w-3 h-3" />
                            {tour.viewsCount >= 1000
                              ? `${(tour.viewsCount / 1000).toFixed(1)}k`
                              : tour.viewsCount}
                            {" views"}
                          </span>
                          <Link
                            to={`/property/${tour.id}`}
                            className="w-10 h-10 bg-stage rounded-full flex items-center justify-center group-hover:bg-primary transition-colors duration-300"
                          >
                            <ArrowUpRight className="w-4 h-4 text-white" />
                          </Link>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Glass content */}
                  <Link
                    to={`/property/${tour.id}`}
                    className="relative z-10 px-5 pb-5 pt-4 block"
                  >
                    <p className="font-heading font-bold text-ink text-[18px]">
                      {tour.priceLabel}
                      {period && (
                        <span className="text-ink-3 text-[13px] font-normal ml-1">
                          /{period}
                        </span>
                      )}
                    </p>
                    <h3 className="font-heading font-bold text-ink text-[15px] leading-snug mt-1 truncate">
                      {tour.title}
                    </h3>
                    <p className="text-ink-2 text-xs mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {tour.address}
                    </p>

                    <div className="h-px bg-line mt-3 mb-3" />

                    <div className="flex items-center gap-4 text-ink-2 text-xs pr-10">
                      {tour.beds > 0 && (<span className="flex items-center gap-1.5">
                        <Bed className="w-3.5 h-3.5" />
                        {tour.beds} Beds
                      </span>)}
                      {tour.baths > 0 && (<span className="flex items-center gap-1.5">
                        <Bath className="w-3.5 h-3.5" />
                        {tour.baths} Baths
                      </span>)}
                      {tour.sqft && (<span className="flex items-center gap-1.5">
                        <Maximize className="w-3.5 h-3.5" />
                        {/[a-z²]/i.test(tour.sqft) ? tour.sqft : `${tour.sqft} m²`}
                      </span>)}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VideoTours;
