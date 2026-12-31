import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBookmarks } from "../../context/BookmarkContext";
import { useAuth } from "../../context/AuthContext";

const typeMap = {
  property: "PROPERTY",
  service: "SERVICE",
  product: "PRODUCT",
} as const;

interface Props {
  id: string;
  type: "property" | "service" | "product";
  className?: string;
  size?: "sm" | "md";
}

const BookmarkButton = ({ id, type, className = "", size = "md" }: Props) => {
  const { isLoggedIn } = useAuth();
  const { isBookmarked, toggle } = useBookmarks();
  const navigate = useNavigate();

  const apiType = typeMap[type];
  const active = isLoggedIn && isBookmarked(id, apiType);
  const sizeClass = size === "sm" ? "w-9 h-9" : "w-10 h-10";
  const iconSize = size === "sm" ? "w-4 h-4" : "w-[18px] h-[18px]";

  const label = !isLoggedIn
    ? "Log in to save"
    : active
      ? "Remove bookmark"
      : "Save";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isLoggedIn) {
          navigate("/login");
          return;
        }
        toggle(id, apiType);
      }}
      className={`${sizeClass} rounded-full flex items-center justify-center transition-all duration-200 ${
        active
          ? "bg-white text-[#ef5350]"
          : "bg-white/95 text-ink hover:text-[#ef5350]"
      } ${className}`}
      aria-label={label}
      aria-pressed={active}
    >
      <Heart className={`${iconSize} ${active ? "fill-current" : ""}`} aria-hidden="true" />
    </button>
  );
};

export default BookmarkButton;
