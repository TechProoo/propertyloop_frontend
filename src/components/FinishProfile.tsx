import { Link } from "react-router-dom";
import { Camera, Phone, SlidersHorizontal } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/** Lists only what a buyer still has to add, and disappears once nothing is. */
export default function FinishProfile() {
  const { user } = useAuth();
  if (user?.role !== "BUYER") return null;

  const gaps = [
    {
      icon: SlidersHorizontal,
      title: "What you’re looking for",
      detail: "Rent or buy, your areas and budget",
      missing: !user.buyerProfile?.lookingFor && !user.buyerProfile?.preferredLocations,
    },
    {
      icon: Phone,
      title: "Phone number",
      detail: "Agents use it to confirm viewings",
      missing: !user.phone?.trim(),
    },
    {
      icon: Camera,
      title: "Profile photo",
      detail: "So agents know who they’re meeting",
      missing: !user.avatarUrl,
    },
  ].filter((g) => g.missing);
  if (gaps.length === 0) return null;

  return (
    <section className="mb-8 rounded-[24px] bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-base font-bold text-primary-dark">Finish your profile</h2>
        <span className="rounded-full bg-[#0b1d13] px-3 py-1 font-heading text-xs font-bold text-[#a3e635]">
          {gaps.length} left
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {gaps.map(({ icon: Icon, title, detail }) => (
          <Link
            key={title}
            to="/settings"
            className="flex items-center gap-3 rounded-2xl bg-[#f1f4ee] p-3.5 transition-all hover:-translate-y-0.5 hover:bg-[#e3efe7]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-primary">
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block font-heading text-sm font-bold text-primary-dark">{title}</span>
              <span className="block font-heading text-xs text-[#6b726c]">{detail}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
