import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus } from "lucide-react";
import uploadService from "../../api/services/upload";
import { SPRING } from "../../lib/formKit";
import { Note } from "../form/kit";
import { Shake } from "../Onboarding/live";

/** One picture. Shows it straight away, then sweeps light over it while it uploads. */
export default function ImageDrop({
  label,
  hint,
  value,
  onChange,
  onBusy,
  shape,
  nudge = 0,
  error,
  compact = false,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (url: string) => void;
  onBusy?: (busy: boolean) => void;
  shape: string;
  nudge?: number;
  error?: string;
  /** A small tile: just the icon, with the label read out. */
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [local, setLocal] = useState("");
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");
  const src = local || value;

  const take = async (file?: File) => {
    if (!file || local) return;
    if (!file.type.startsWith("image/")) {
      setProblem("That file is not a photo.");
      return;
    }
    setProblem("");
    const preview = URL.createObjectURL(file);
    setLocal(preview);
    onBusy?.(true);
    try {
      const { url } = await uploadService.uploadProfilePicture(file);
      onChange(url);
    } catch {
      setProblem("The photo did not upload. Try again.");
    } finally {
      setLocal("");
      URL.revokeObjectURL(preview);
      onBusy?.(false);
    }
  };

  const wrong = problem || (!src ? error : "");
  return (
    <Shake nudge={nudge}>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label={label}
        className="hidden"
        onChange={(e) => {
          void take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <motion.button
        type="button"
        aria-busy={!!local}
        aria-label={compact ? label : undefined}
        onClick={() => !local && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void take(e.dataTransfer.files[0]);
        }}
        whileTap={{ scale: 0.98 }}
        animate={{ scale: over ? 1.02 : 1 }}
        className={`group relative w-full overflow-hidden rounded-[24px] grid place-items-center transition-colors duration-300 ${shape} ${
          src
            ? "bg-[#e4ecdf]"
            : `border-2 border-dashed ${over ? "border-primary bg-[#e3f3d3]" : wrong ? "border-red-400 bg-[#f1f4ee]" : "border-[#cfd8cb] bg-[#f1f4ee] hover:border-primary"}`
        }`}
      >
        <AnimatePresence initial={false}>
          {src ? (
            <motion.img
              key="photo"
              src={src}
              alt=""
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <motion.span key="ask" exit={{ opacity: 0, scale: 0.8 }} transition={SPRING} className={compact ? "" : "px-4 text-center"}>
              <motion.span
                animate={compact ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className={`mx-auto rounded-full bg-[#0b1d13] text-[#a3e635] grid place-items-center ${compact ? "w-10 h-10" : "w-14 h-14"}`}
              >
                <ImagePlus className={compact ? "w-5 h-5" : "w-6 h-6"} />
              </motion.span>
              {!compact && (
                <>
                  <span className="mt-3 block font-heading font-bold text-[15px] text-primary">{label}</span>
                  <span className="mt-0.5 block text-[13px] text-[#5d655e]">{hint}</span>
                </>
              )}
            </motion.span>
          )}
        </AnimatePresence>
        {local && (
          <>
            <motion.span
              className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/60 to-transparent"
              initial={{ left: "-50%" }}
              animate={{ left: "110%" }}
              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="absolute bottom-3 left-3 h-8 px-3.5 rounded-full bg-black/60 text-white flex items-center font-heading font-semibold text-[13px]">
              Uploading
            </span>
          </>
        )}
        {src && !local && (
          <span className="absolute bottom-3 right-3 h-8 px-3.5 rounded-full bg-white/90 text-primary flex items-center font-heading font-semibold text-[13px] transition-transform group-hover:scale-105">
            Change
          </span>
        )}
      </motion.button>
      <Note bad>{wrong}</Note>
    </Shake>
  );
}
