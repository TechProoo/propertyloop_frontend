import { useState, useRef } from "react";
import { motion } from "framer-motion";
import type { OnboardingData } from "../../Pages/Onboarding";
import { STORE_CATEGORIES as vendorCategories } from "../../lib/storeCategories";
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  Store,
  Clock,
  Upload,
  Camera,
} from "lucide-react";
import { StageLight } from "../ui/stage";

/** The vendor sign-up's second step. Buyers and agents have none. */
interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onBack: () => void;
  onContinue: () => void | Promise<void>;
  error?: string;
  isLoading?: boolean;
}

const ProfileSetup = ({ data, updateData, onBack, onContinue, error, isLoading }: Props) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // A vendor whose saved category isn't in the predefined list means they
  // picked "Other" previously - keep the picker on "Other" and reveal the
  // free-text field pre-filled with their value so they can keep editing it.
  const presetCategories = vendorCategories.filter((c) => c !== "Other");
  const isCustomCategory =
    !!data.serviceCategory && !presetCategories.includes(data.serviceCategory);
  const [usingOther, setUsingOther] = useState(isCustomCategory);
  const [customCategory, setCustomCategory] = useState(
    isCustomCategory ? data.serviceCategory ?? "" : "",
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file (JPG, PNG, GIF)");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image must be under 5MB");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      updateData({
        profilePhoto: reader.result as string,
        profilePhotoFile: file,
      });
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (data.role === "vendor") {
      if (!data.serviceCategory)
        newErrors.serviceCategory = "Choose what you sell";
      if (!data.yearsExperience?.trim())
        newErrors.yearsExperience = "Tell us how long you've been selling";
      if (!data.serviceArea?.trim())
        newErrors.serviceArea = "Tell us where you deliver";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    setPhotoError("");
    if (validate()) onContinue();
  };

  const wrapperClass = (field: string) =>
    `relative flex items-center border rounded-full transition-all ${
      errors[field]
        ? "bg-red-50/50 border-red-300"
        : "bg-tile border-transparent focus-within:border-primary focus-within:bg-white"
    }`;

  const inputClass =
    "w-full bg-transparent text-[15px] text-ink placeholder-ink-3 outline-none py-3.5 pl-11 pr-4";

  return (
    <div className="max-w-md mx-auto pt-8 lg:pt-12">
      {/* Header */}
      <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_24px_70px_rgba(11,29,19,0.14)]">
<div className="stage rounded-b-[28px]! px-6 pb-8 pt-9 sm:px-8">
<StageLight />
<h1 className="font-display text-[2.25rem] leading-[1.1] text-white sm:text-[2.5rem]">Tell us about <em className="text-lime">your business</em></h1>
<p className="mt-2.5 text-[15px] leading-relaxed text-white/75">You'll open your store and add products right after this.</p>
</div>
<div className="p-6 sm:p-8">
        {/* Profile Photo Upload */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`w-20 h-20 rounded-full bg-primary-soft border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden transition-colors ${
                photoError
                  ? "border-red-400 bg-red-50/40"
                  : "border-line"
              }`}
            >
              {data.profilePhoto ? (
                <img
                  src={data.profilePhoto}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-6 h-6 text-ink-3" />
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-glow/40 hover:bg-primary-press transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-ink-3 mt-2">
            Profile picture (optional)
          </p>
        </div>
        {photoError && (
          <p className="text-xs text-red-600 text-center mb-4 -mt-2">
            {photoError}
          </p>
        )}

        {/* VENDOR FIELDS */}
        {data.role === "vendor" && (
          <div className="flex flex-col gap-4">
            {/* What they sell */}
            <div>
              <label className="text-sm font-semibold text-ink mb-1.5 block">
                What do you sell?
              </label>
              <div className={wrapperClass("serviceCategory")}>
                <Store className="absolute left-4 w-4 h-4 text-ink-3" />
                <select
                  aria-label="What do you sell?"
                  value={
                    usingOther
                      ? "Other"
                      : presetCategories.includes(data.serviceCategory || "")
                        ? data.serviceCategory || ""
                        : ""
                  }
                  onChange={(e) => {
                    const picked = e.target.value;
                    if (picked === "Other") {
                      setUsingOther(true);
                      // Persist whatever they may have typed before so they
                      // can continue editing it.
                      updateData({ serviceCategory: customCategory.trim() });
                    } else {
                      setUsingOther(false);
                      setCustomCategory("");
                      updateData({ serviceCategory: picked });
                    }
                    if (errors.serviceCategory)
                      setErrors((p) => ({ ...p, serviceCategory: "" }));
                  }}
                  className="w-full bg-transparent text-sm text-ink outline-none py-3.5 pl-11 pr-4 appearance-none"
                >
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {vendorCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              {usingOther && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCustomCategory(v);
                    updateData({ serviceCategory: v.trim() });
                    if (errors.serviceCategory)
                      setErrors((p) => ({ ...p, serviceCategory: "" }));
                  }}
                  placeholder="Type what you sell (e.g. Curtains, Art, Mattresses)"
                  maxLength={60}
                  className="w-full mt-2 h-11 px-4 rounded-xl bg-white border border-line text-sm text-ink placeholder:text-ink-3 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              )}
              {errors.serviceCategory && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {errors.serviceCategory}
                </p>
              )}
            </div>

            {/* Time in business */}
            <div>
              <label className="text-sm font-semibold text-ink mb-1.5 block">
                How long have you been selling?
              </label>
              <div className={wrapperClass("yearsExperience")}>
                <Clock className="absolute left-4 w-4 h-4 text-ink-3" />
                <input
                  type="text"
                  aria-label="How long have you been selling?"
                  placeholder="e.g. 5 years, or just starting"
                  value={data.yearsExperience || ""}
                  onChange={(e) => {
                    updateData({ yearsExperience: e.target.value });
                    if (errors.yearsExperience)
                      setErrors((p) => ({ ...p, yearsExperience: "" }));
                  }}
                  className={inputClass}
                />
              </div>
              {errors.yearsExperience && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {errors.yearsExperience}
                </p>
              )}
            </div>

            {/* Delivery area */}
            <div>
              <label className="text-sm font-semibold text-ink mb-1.5 block">
                Where do you deliver?
              </label>
              <div className={wrapperClass("serviceArea")}>
                <MapPin className="absolute left-4 w-4 h-4 text-ink-3" />
                <input
                  type="text"
                  aria-label="Where do you deliver?"
                  placeholder="e.g. Lekki, Ajah, or nationwide"
                  value={data.serviceArea || ""}
                  onChange={(e) => {
                    updateData({ serviceArea: e.target.value });
                    if (errors.serviceArea)
                      setErrors((p) => ({ ...p, serviceArea: "" }));
                  }}
                  className={inputClass}
                />
              </div>
              {errors.serviceArea && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {errors.serviceArea}
                </p>
              )}
            </div>

          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center justify-between mt-6">
          <motion.button
            onClick={onBack}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </motion.button>

          <motion.button
            onClick={handleContinue}
            disabled={isLoading}
            whileHover={{ scale: isLoading ? 1 : 1.03 }}
            whileTap={{ scale: isLoading ? 1 : 0.98 }}
            className="flex items-center gap-2 px-8 py-2.5 rounded-full bg-primary text-white font-heading font-semibold text-sm shadow-lg shadow-glow/40 hover:bg-primary-press transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>
        {error && (
          <p className="text-red-500 text-sm text-center mt-3">{error}</p>
        )}
      </div></div>
    </div>
  );
};

export default ProfileSetup;
