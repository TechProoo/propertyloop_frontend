import { forwardRef, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import agentsService from "../api/services/agents";
import { useAuth } from "../context/AuthContext";
import { INDEPENDENT_AGENT } from "../lib/signupRules";
import listingsService from "../api/services/listings";
import type { ListingType } from "../api/types";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import axios from "axios";
import api from "../api/client";
import { toast } from "../lib/toast";
import RichTextEditor from "../components/ui/RichTextEditor";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Bath,
  Bed,
  Building2,
  CalendarDays,
  Check,
  FileText,
  Home,
  KeyRound,
  LandPlot,
  Link2,
  MapPin,
  Maximize,
  Moon,
  Navigation,
  PenLine,
  Phone,
  Plus,
  Sparkles,
  Store,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import { HouseLights, LiveField, Shake, SubmitButton } from "../components/Onboarding/live";
import ListingPreview, { type Draft } from "../components/form/ListingPreview";
import {
  Badge,
  Chip,
  Group,
  Note,
  PhotoDrop,
  Segmented,
  Stepper,
} from "../components/form/kit";
import { SPRING, nairaWords, scrollToField, toNumber, withCommas } from "../lib/formKit";

/* ─── Types ─── */

interface PropertyForm {
  listingType: "sale" | "rent" | "shortlet";
  propertyType: string;
  title: string;
  address: string;
  location: string;
  beds: string;
  baths: string;
  size: string;
  yearBuilt: string;
  price: string;
  description: string;
  features: string[];
  virtualTourUrl: string;
  videoUrls: string[];
}

const PRESET_FEATURES = [
  "24hr Power",
  "Borehole Water",
  "Swimming Pool",
  "Gym",
  "Air Conditioning",
  "Balcony",
  "Parking Space",
  "Security",
  "CCTV",
  "Furnished",
  "WiFi / Internet",
  "Elevator",
  "Generator",
  "Solar Power",
  "Garden",
  "Servant Quarters",
  "Smart Home",
  "Fireplace",
];

const initialForm: PropertyForm = {
  listingType: "sale",
  propertyType: "",
  title: "",
  address: "",
  location: "",
  beds: "",
  baths: "",
  size: "",
  yearBuilt: "",
  price: "",
  description: "",
  features: [],
  virtualTourUrl: "",
  videoUrls: [],
};

/* ─── Data ─── */

const MAX_PHOTOS = 10;

const listingTypes = [
  { value: "sale" as const, label: "For sale", icon: Home },
  { value: "rent" as const, label: "For rent", icon: KeyRound },
  { value: "shortlet" as const, label: "Shortlet", icon: Moon },
];

const propertyTypes = [
  { icon: Building2, label: "Flat / Apartment" },
  { icon: Home, label: "House" },
  { icon: LandPlot, label: "Land" },
  { icon: Store, label: "Commercial" },
];

const locations = [
  "Lekki, Lagos",
  "Victoria Island, Lagos",
  "Ikoyi, Lagos",
  "Banana Island, Lagos",
  "Ajah, Lagos",
  "Gbagada, Lagos",
  "Surulere, Lagos",
  "Ikeja, Lagos",
  "Maryland, Lagos",
  "Yaba, Lagos",
  "Magodo, Lagos",
  "Ojodu, Lagos",
];

const steps = ["details", "photos", "review"] as const;
type Step = (typeof steps)[number];

const stepLabels = { details: "Details", photos: "Photos", review: "Publish" };

const plainText = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const countOf = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

/* ─── Component ─── */

const AddProperty = () => {
  const [currentStep, setCurrentStep] = useState<Step>("details");
  const [form, setForm] = useState<PropertyForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  // Signup does not ask for these, so the first listing does.
  const { user, refreshUser } = useAuth();
  const askPhone = !user?.phone;
  const askAgency = !!user?.agentProfile && !user.agentProfile.agencyName;
  const [phone, setPhone] = useState("");
  const [agency, setAgency] = useState("");
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [pendingPhotoFiles, setPendingPhotoFiles] = useState<File[]>([]);
  const [uploadingPhotoIndex, setUploadingPhotoIndex] = useState<number | null>(
    null,
  );
  const [pendingDocFiles, setPendingDocFiles] = useState<File[]>([]);
  const [photoUploadError, setPhotoUploadError] = useState("");
  const [docUploadError, setDocUploadError] = useState("");
  const docInputRef = useRef<HTMLInputElement>(null);
  const [videoUploadError, setVideoUploadError] = useState("");
  const [videoUploadPct, setVideoUploadPct] = useState<number | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [videoLink, setVideoLink] = useState("");
  const [pendingVideoFiles, setPendingVideoFiles] = useState<File[]>([]);
  // Goes up each time Continue is refused, so the fields at fault shake again.
  const [tries, setTries] = useState(0);
  const [way, setWay] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const [customFeature, setCustomFeature] = useState("");

  const addCustomFeature = () => {
    const value = customFeature.trim();
    if (!value) return;
    if (form.features.includes(value)) {
      setCustomFeature("");
      return;
    }
    setForm((prev) => ({ ...prev, features: [...prev.features, value] }));
    setCustomFeature("");
  };

  const stepIndex = steps.indexOf(currentStep);
  const isLand = form.propertyType === "Land";

  const show = (step: Step) => {
    setErrors({});
    setWay(steps.indexOf(step) > stepIndex ? 1 : -1);
    setCurrentStep(step);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateForm = (updates: Partial<PropertyForm>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  };

  const report = (found: Record<string, string>) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return true;
    setTries((n) => n + 1);
    scrollToField(first);
    return false;
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!form.propertyType) newErrors.propertyType = "Pick what kind of property it is";
    if (!form.title.trim()) newErrors.title = "Give it a title buyers will notice";
    if (!form.address.trim()) newErrors.address = "Enter the address";
    if (!form.location) newErrors.location = "Enter the area buyers will search for";
    if (!toNumber(form.price)) newErrors.price = "Enter the price";
    if (!plainText(form.description)) newErrors.description = "Tell buyers about the property";
    return report(newErrors);
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (pendingPhotoFiles.length === 0)
      newErrors.photos = "Add at least one photo to continue";
    return report(newErrors);
  };

  const validateStep3 = () => {
    const newErrors: Record<string, string> = {};
    if (askPhone && phone.replace(/\D/g, "").length < 10)
      newErrors.phone = "Enter your phone number";
    if (askAgency && !agency.trim())
      newErrors.agency = "Enter your agency name, or tick that you work independently";
    if (!agreedTerms) newErrors.terms = "Tick the box to publish";
    return report(newErrors);
  };

  const [submitError, setSubmitError] = useState("");
  const [afterNote, setAfterNote] = useState("");
  const [capError, setCapError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Turn an axios/network error into a sentence the user can act on.
  // Especially important on mobile where the only visible error is a toast.
  const describeUploadError = (err: any): string => {
    if (!err) return "That didn't go through. Please try again in a moment.";

    // Always log full details for desktop debugging; the toast is short.
    console.error("Upload error:", {
      code: err?.code,
      message: err?.message,
      url: err?.config?.url,
      method: err?.config?.method,
      status: err?.response?.status,
      data: err?.response?.data,
    });

    // A friendly, plain-language hint about which step ran into trouble.
    const url: string | undefined = err?.config?.url;
    const where = (() => {
      if (!url) return "";
      if (url.includes("/listings/upload/video/presign"))
        return " while preparing your video";
      if (url.includes("amazonaws.com") || url.includes("r2.cloudflarestorage"))
        return " while uploading your file";
      if (url.includes("/listings/upload/video")) return " while uploading your video";
      if (url.includes("/listings/upload/photo")) return " while uploading your photos";
      if (url.endsWith("/listings") || url.includes("/listings?"))
        return " while publishing your listing";
      if (url.includes("/listings/") && url.includes("/documents"))
        return " while attaching your document";
      return "";
    })();

    // Axios-style network failure (no HTTP response received)
    const code = err?.code as string | undefined;
    if (code === "ERR_NETWORK" || err?.message === "Network Error") {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return "You're offline - reconnect to the internet and try again. Nothing you entered was lost.";
      }
      return `The connection dropped${where}. Stay on this tab and give it another try - your details are still here.`;
    }
    if (code === "ECONNABORTED") {
      return `That took too long${where}. Try again on a stronger connection, or use a smaller photo/video.`;
    }

    const status = err?.response?.status as number | undefined;
    if (status === 401)
      return `Your session timed out${where}. Please sign in again - your details are saved, so you can pick up right where you left off.`;
    if (status === 403) {
      // Subscription / listing-cap rejections come back as a friendly 403
      // message from the backend - surface it instead of the file-type hint.
      const backendMsg = err?.response?.data?.message;
      if (backendMsg)
        return Array.isArray(backendMsg) ? backendMsg.join(", ") : backendMsg;
      return `We couldn't accept that${where}. The file type may not be supported - try a JPG, PNG, or MP4.`;
    }
    if (status === 413)
      return `That file is a little too large${where}. Please use a smaller photo or video and try again.`;
    if (status === 400 || status === 422) {
      // The backend now sends friendly, specific guidance for these.
      return (
        err?.response?.data?.message ||
        `Some details need a quick look${where}. Please review your entries and try again.`
      );
    }
    if (status && status >= 500)
      return `Something went wrong on our end${where} - don't worry, nothing you entered was lost. Please try again in a moment.`;

    // R2 sometimes returns plain XML - the body shows up as a string
    const data = err?.response?.data;
    if (typeof data === "string" && data.includes("<Error>")) {
      const codeMatch = data.match(/<Code>([^<]+)<\/Code>/);
      const msgMatch = data.match(/<Message>([^<]+)<\/Message>/);
      if (codeMatch || msgMatch) {
        return `Storage error (${codeMatch?.[1] ?? "Unknown"}): ${msgMatch?.[1] ?? "rejected by R2"}${where}`;
      }
    }

    return (
      err?.response?.data?.message ||
      `That didn't go through${where}. Please check your details and try again - nothing you entered was lost.`
    );
  };

  const goNext = async () => {
    if (currentStep === "details" && !validateStep1()) return;
    if (currentStep === "photos" && !validateStep2()) return;
    if (currentStep === "review") {
      if (!validateStep3()) return;
      setSubmitting(true);
      setSubmitError("");
      setAfterNote("");
      try {
        const typeMap: Record<string, ListingType> = {
          sale: "SALE",
          rent: "RENT",
          shortlet: "SHORTLET",
        };
        if (pendingPhotoFiles.length === 0) {
          setSubmitError("Please add at least one property photo");
          return;
        }

        if (askPhone || askAgency) {
          await agentsService.updateMe({
            ...(askPhone && { phone: phone.trim() }),
            ...(askAgency && { agencyName: agency.trim() }),
          });
          await refreshUser();
        }

        const uploadedUrls = await uploadPendingPhotos();

        let uploadedVideoUrls: string[] = [];
        if (pendingVideoFiles.length > 0) {
          try {
            uploadedVideoUrls = await uploadPendingVideos();
          } catch (videoErr: any) {
            const reason = describeUploadError(videoErr);
            console.error(
              "Video upload failed:",
              videoErr?.response?.data || videoErr,
            );
            setAfterNote(`Your video did not upload, so the listing went live without it. ${reason}`);
          }
        }
        const allVideoUrls = [
          ...uploadedVideoUrls,
          ...form.videoUrls,
        ].filter(Boolean);

        const created = await listingsService.create({
          title: form.title,
          type: typeMap[form.listingType] || "SALE",
          propertyType: form.propertyType,
          priceNaira: toNumber(form.price),
          period:
            form.listingType === "rent"
              ? "/year"
              : form.listingType === "shortlet"
                ? "/night"
                : undefined,
          address: form.address,
          location: form.location,
          beds: isLand ? 0 : parseInt(form.beds) || 0,
          baths: isLand ? 0 : parseInt(form.baths) || 0,
          sqft: form.size.trim() || undefined,
          yearBuilt: form.yearBuilt.trim() || undefined,
          description: form.description,
          features: form.features,
          coverImage: uploadedUrls[0],
          images: uploadedUrls,
          virtualTourUrl: form.virtualTourUrl || undefined,
          videoUrl: allVideoUrls[0] || undefined,
          videoUrls: allVideoUrls,
        });

        if (pendingDocFiles.length > 0) {
          // The listing already exists, so a failed document must not look like
          // a failed listing: trying again would post it twice.
          try {
            await uploadAndAttachDocs(created.id);
          } catch (docErr) {
            setAfterNote(`Your documents did not upload. ${describeUploadError(docErr)}`);
          }
        }

        setSubmitted(true);
      } catch (err: any) {
        const reason = describeUploadError(err);
        // A 403 about listings/plan is the subscription cap - surface a
        // dedicated upgrade banner rather than burying it in a toast.
        const msg = err?.response?.data?.message;
        if (
          err?.response?.status === 403 &&
          typeof msg === "string" &&
          /listing|subscription|plan|upgrade|subscribe/i.test(msg)
        ) {
          setCapError(msg);
        }
        setSubmitError(reason);
        toast.error(reason);
      } finally {
        setUploadingPhotoIndex(null);
        setSubmitting(false);
      }
      return;
    }
    const nextIndex = stepIndex + 1;
    if (nextIndex < steps.length) {
      show(steps[nextIndex]);
    }
  };

  const goBack = () => {
    const prevIndex = stepIndex - 1;
    if (prevIndex >= 0) {
      show(steps[prevIndex]);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setPendingPhotoFiles([]);
    setPendingDocFiles([]);
    setPendingVideoFiles([]);
    photoPreviews.forEach((url) => URL.revokeObjectURL(url));
    setPhotoPreviews([]);
    setSubmitted(false);
    setAgreedTerms(false);
    setCurrentStep("details");
    setErrors({});
    setVideoLink("");
    setCustomFeature("");
    setVideoUploadError("");
    setPhotoUploadError("");
    setDocUploadError("");
  };

  const uploadPendingPhotos = async (): Promise<string[]> => {
    const urls: string[] = [];
    // Direct-to-R2 via presigned URLs (same pattern as the video upload).
    // Bytes never touch our Render server, so the proxy's request timeout
    // can't kill long photo uploads on slow mobile networks.
    //
    // Sequential (not parallel): 3 simultaneous uploads on cellular caused
    // intermittent ERR_CONNECTION_RESET / "Network was reset" failures -
    // mobile radios don't like multiple concurrent long PUT streams. One
    // at a time is slower but vastly more reliable.
    //
    // Plus retry-once on transient network errors: a single packet drop
    // shouldn't cost the user the entire batch.
    const uploadOne = async (
      file: File,
      index: number,
      attempt = 0,
    ): Promise<string> => {
      try {
        setUploadingPhotoIndex(index);
        const { data: presign } = await api.post<{
          uploadUrl: string;
          fileUrl: string;
          key: string;
        }>("/listings/upload/photo/presign", {
          filename: file.name,
          contentType: file.type || "image/jpeg",
          size: file.size,
          folder: "listings",
        });
        await axios.put(presign.uploadUrl, file, {
          headers: { "Content-Type": file.type || "image/jpeg" },
          timeout: 10 * 60 * 1000,
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
        });
        return presign.fileUrl;
      } catch (err: any) {
        const code = err?.code as string | undefined;
        const transient =
          code === "ERR_NETWORK" ||
          code === "ECONNABORTED" ||
          err?.message === "Network Error";
        if (transient && attempt === 0) {
          // 1.5s backoff so the radio has a moment to recover
          await new Promise((r) => setTimeout(r, 1500));
          return uploadOne(file, index, 1);
        }
        throw err;
      }
    };

    for (let i = 0; i < pendingPhotoFiles.length; i++) {
      urls.push(await uploadOne(pendingPhotoFiles[i], i));
    }
    setUploadingPhotoIndex(pendingPhotoFiles.length);
    return urls;
  };

  const addPhotos = (files: File[]) => {
    const MAX = 10 * 1024 * 1024; // 10MB - matches backend cap
    const skipped: string[] = [];
    const good = files.filter((file) => {
      if (!file.type.startsWith("image/")) skipped.push(`${file.name} is not a photo`);
      else if (file.size > MAX) skipped.push(`${file.name} is over 10MB`);
      else return true;
      return false;
    });
    const room = MAX_PHOTOS - pendingPhotoFiles.length;
    if (good.length > room) skipped.push(`only ${MAX_PHOTOS} photos fit`);
    const taken = good.slice(0, Math.max(0, room));
    setPendingPhotoFiles((prev) => [...prev, ...taken]);
    setPhotoPreviews((prev) => [...prev, ...taken.map((file) => URL.createObjectURL(file))]);
    setPhotoUploadError(skipped.length ? `Left out: ${skipped.join(", ")}.` : "");
  };

  const makeCover = (index: number) => {
    const lead = <T,>(list: T[]) => [list[index], ...list.filter((_, i) => i !== index)];
    setPendingPhotoFiles(lead);
    setPhotoPreviews(lead);
  };

  const removePhoto = (index: number) => {
    setPendingPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed);
      return prev.filter((_, i) => i !== index);
    });
  };

  const triggerDocUpload = () => {
    docInputRef.current?.click();
  };

  const handleDocInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    setDocUploadError("");
    if (files) {
      const MAX = 10 * 1024 * 1024; // 10MB - matches backend cap
      const accepted: File[] = [];
      const rejected: string[] = [];
      Array.from(files).forEach((file) => {
        if (file.size > MAX) {
          rejected.push(
            `${file.name} (${(file.size / 1024 / 1024).toFixed(1)}MB > 10MB)`,
          );
          return;
        }
        accepted.push(file);
      });
      if (accepted.length) {
        setPendingDocFiles((prev) => [...prev, ...accepted]);
      }
      if (rejected.length) {
        setDocUploadError(`Left out: ${rejected.join(", ")}`);
      }
    }
    if (docInputRef.current) docInputRef.current.value = "";
  };

  const removeDoc = (index: number) => {
    setPendingDocFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const inferDocType = (
    name: string,
  ): "C_OF_O" | "SURVEY_PLAN" | "BUILDING_PERMIT" | "RECEIPT" => {
    const n = name.toLowerCase();
    if (n.includes("survey")) return "SURVEY_PLAN";
    if (n.includes("permit")) return "BUILDING_PERMIT";
    if (n.includes("receipt")) return "RECEIPT";
    return "C_OF_O";
  };

  const uploadAndAttachDocs = async (listingId: string) => {
    const uploadDocOnce = async (file: File, attempt = 0): Promise<string> => {
      try {
        const { data: presign } = await api.post<{
          uploadUrl: string;
          fileUrl: string;
          key: string;
        }>("/listings/upload/photo/presign", {
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          size: file.size,
          folder: "listing-docs",
        });
        await axios.put(presign.uploadUrl, file, {
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
          timeout: 10 * 60 * 1000,
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
        });
        return presign.fileUrl;
      } catch (err: any) {
        const code = err?.code as string | undefined;
        const transient =
          code === "ERR_NETWORK" ||
          code === "ECONNABORTED" ||
          err?.message === "Network Error";
        if (transient && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          return uploadDocOnce(file, 1);
        }
        throw err;
      }
    };

    for (const file of pendingDocFiles) {
      const fileUrl = await uploadDocOnce(file);
      await listingsService.addDocument(listingId, {
        name: file.name,
        type: inferDocType(file.name),
        url: fileUrl,
      });
    }
  };

  const uploadSingleVideo = async (file: File, idx: number, total: number): Promise<string> => {
    const { data: presign } = await api.post<{
      uploadUrl: string;
      fileUrl: string;
      key: string;
    }>("/listings/upload/video/presign", {
      filename: file.name,
      contentType: file.type || "video/mp4",
      size: file.size,
    });
    await axios.put(presign.uploadUrl, file, {
      headers: { "Content-Type": file.type || "video/mp4" },
      timeout: 30 * 60 * 1000,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      onUploadProgress: (e) => {
        if (e.total) {
          const base = (idx / total) * 100;
          const chunk = (e.loaded / e.total) * (100 / total);
          setVideoUploadPct(Math.round(base + chunk));
        }
      },
    });
    return presign.fileUrl;
  };

  const uploadPendingVideos = async (): Promise<string[]> => {
    if (!pendingVideoFiles.length) return [];
    setVideoUploadPct(0);
    try {
      const urls: string[] = [];
      for (let i = 0; i < pendingVideoFiles.length; i++) {
        const url = await uploadSingleVideo(pendingVideoFiles[i], i, pendingVideoFiles.length);
        urls.push(url);
      }
      return urls;
    } finally {
      setVideoUploadPct(null);
    }
  };

  const handleVideoInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files ?? []);
    setVideoUploadError("");
    const valid: File[] = [];
    for (const file of files) {
      if (!file.type.startsWith("video/")) {
        setVideoUploadError("Please choose video files only.");
        continue;
      }
      if (file.size > 50 * 1024 * 1024) {
        setVideoUploadError(`${file.name} is too large - max 50MB per video.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length) setPendingVideoFiles((prev) => [...prev, ...valid]);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const removePendingVideo = (idx: number) => {
    setPendingVideoFiles((prev) => prev.filter((_, i) => i !== idx));
    setVideoUploadError("");
  };

  const triggerVideoUpload = () => {
    videoInputRef.current?.click();
  };

  const removeVideo = (idx: number) => {
    updateForm({ videoUrls: form.videoUrls.filter((_, i) => i !== idx) });
    setVideoUploadError("");
  };

  const addVideoLink = () => {
    const link = videoLink.trim();
    if (!/^https?:\/\/\S*(youtu|vimeo)\S+$/i.test(link)) {
      setVideoUploadError("Paste a full YouTube or Vimeo link.");
      return;
    }
    if (!form.videoUrls.includes(link)) updateForm({ videoUrls: [...form.videoUrls, link] });
    setVideoLink("");
    setVideoUploadError("");
  };

  const price = toNumber(form.price);
  const saleWords = { sale: "For sale", rent: "For rent", shortlet: "Shortlet" }[form.listingType];
  const priceLabel = { sale: "Price", rent: "Rent per year", shortlet: "Price per night" }[form.listingType];
  const words = plainText(form.description).split(" ").filter(Boolean).length;
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const nudge = (field: string) => (errors[field] ? tries : 0);

  const basics = !!form.propertyType && !!form.title.trim();
  const place = !!form.address.trim() && !!form.location.trim();
  const story = price > 0 && words > 0;
  const lit = [basics, place, story, photoPreviews.length > 0];
  const ready =
    currentStep === "details"
      ? basics && place && story
      : currentStep === "photos"
        ? photoPreviews.length > 0
        : agreedTerms && (!askPhone || phoneOk) && (!askAgency || !!agency.trim());
  const cheer = [
    "Start with the basics.",
    "Good start. Keep going.",
    "It’s taking shape.",
    "Nearly there.",
    "Everything buyers need is here.",
  ][lit.filter(Boolean).length];

  const draft: Draft = {
    photo: photoPreviews[0],
    photoCount: photoPreviews.length,
    status: saleWords,
    price,
    per: { sale: "", rent: "/ year", shortlet: "/ night" }[form.listingType],
    title: form.title,
    area: form.location,
    beds: isLand ? 0 : Number(form.beds) || 0,
    baths: isLand ? 0 : Number(form.baths) || 0,
    size: form.size.trim(),
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!submitting) void goNext();
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#f5f0eb]">
      <AnimatePresence>
        {submitting && (
          <Uploading
            photos={photoPreviews}
            at={uploadingPhotoIndex}
            videoPct={videoUploadPct}
          />
        )}
      </AnimatePresence>

      <Navbar />

      <main className="w-full px-4 sm:px-6 md:px-12 lg:px-20 pt-5 pb-20">
        <div ref={top} className="max-w-6xl mx-auto scroll-mt-28">
          {capError && (
            <div className="mb-5 rounded-[22px] bg-[#fbeee6] p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#b4632a]" />
              <div className="flex-1 min-w-0">
                <b className="block text-[14px] font-bold text-[#7a3f1a]">Listing limit reached</b>
                <span className="text-[13px] text-[#8a5638]">{capError}</span>
                <Link
                  to="/agent-dashboard/subscription"
                  className="mt-2.5 table px-4 h-9 leading-9 rounded-full text-[13px] font-bold text-white bg-primary"
                >
                  View plans
                </Link>
              </div>
              <button type="button" onClick={() => setCapError(null)} aria-label="Dismiss" className="text-[#b4632a]">
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {submitted ? (
            <Live draft={draft} note={afterNote} onAgain={handleReset} />
          ) : (
            <>
              <motion.header
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING}
                className="rounded-[32px] bg-[#0b1d13] text-white px-6 sm:px-9 pt-7 pb-5"
              >
                <div className="flex items-end justify-between gap-5">
                  <div>
                    <h1 className="font-display text-[34px] sm:text-[46px] leading-[1.05]">
                      List your <em className="text-[#a3e635]">property</em>
                    </h1>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={cheer}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="mt-2.5 text-[15px] text-white/70"
                      >
                        {cheer}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <HouseLights lit={lit} />
                </div>
                <ol className="mt-6 grid grid-cols-3 gap-2">
                  {steps.map((s, i) => (
                    <li key={s}>
                      <button
                        type="button"
                        disabled={i >= stepIndex}
                        aria-current={i === stepIndex ? "step" : undefined}
                        onClick={() => show(s)}
                        className="w-full text-left enabled:hover:opacity-80 transition-opacity"
                      >
                        <span className="block h-1.5 rounded-full bg-white/15 overflow-hidden">
                          <motion.span
                            className="block h-full rounded-full bg-[#a3e635] origin-left"
                            initial={false}
                            animate={{ scaleX: i < stepIndex ? 1 : i === stepIndex ? 0.5 : 0 }}
                            transition={{ type: "spring", stiffness: 120, damping: 20 }}
                          />
                        </span>
                        <span
                          className={`mt-2 flex items-center gap-1.5 font-heading font-semibold text-[13.5px] transition-colors ${i <= stepIndex ? "text-white" : "text-white/50"}`}
                        >
                          {i < stepIndex && <Check className="w-4 h-4 text-[#a3e635]" strokeWidth={3} />}
                          {stepLabels[s]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </motion.header>

              <div className="mt-5 grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING, delay: 0.1 }}
                  className="lg:hidden"
                >
                  <ListingPreview draft={draft} compact />
                </motion.div>

                <form noValidate onSubmit={submit} className="rounded-[32px] bg-white p-5 sm:p-8 overflow-hidden">
                  <AnimatePresence mode="wait" custom={way} initial={false}>
                    <motion.div
                      key={currentStep}
                      custom={way}
                      variants={{
                        in: (d: number) => ({ opacity: 0, x: d * 70 }),
                        on: { opacity: 1, x: 0 },
                        out: (d: number) => ({ opacity: 0, x: d * -70 }),
                      }}
                      initial="in"
                      animate="on"
                      exit="out"
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-9"
                    >
                      {currentStep === "details" && (
                        <>
                          <Group title="What are you listing?" at={0}>
                            <Segmented
                              label="Listing type"
                              options={listingTypes}
                              value={form.listingType}
                              onChange={(listingType) => updateForm({ listingType })}
                            />
                            <div data-field="propertyType">
                              <Shake nudge={nudge("propertyType")}>
                                <div className="flex flex-wrap gap-2">
                                  {propertyTypes.map((pt) => (
                                    <Chip
                                      key={pt.label}
                                      icon={pt.icon}
                                      on={form.propertyType === pt.label}
                                      onClick={() => updateForm({ propertyType: pt.label })}
                                    >
                                      {pt.label}
                                    </Chip>
                                  ))}
                                </div>
                              </Shake>
                              <Note bad>{!form.propertyType && errors.propertyType}</Note>
                            </div>
                            <div data-field="title">
                              <LiveField
                                label="Title"
                                icon={PenLine}
                                value={form.title}
                                valid={!!form.title.trim()}
                                nudge={nudge("title")}
                                placeholder="Luxury 4-bed duplex in Lekki"
                                onChange={(e) => updateForm({ title: e.target.value })}
                              />
                              <Note bad>{!form.title.trim() && errors.title}</Note>
                            </div>
                          </Group>

                          <Group title="Where is it?" at={1}>
                            <div data-field="address">
                              <LiveField
                                label="Full address"
                                icon={MapPin}
                                value={form.address}
                                valid={!!form.address.trim()}
                                nudge={nudge("address")}
                                placeholder="12 Admiralty Way, Lekki Phase 1"
                                onChange={(e) => updateForm({ address: e.target.value })}
                              />
                              <Note bad>{!form.address.trim() && errors.address}</Note>
                            </div>
                            <div data-field="location">
                              <LiveField
                                label="Area"
                                icon={Navigation}
                                list="areas"
                                value={form.location}
                                valid={!!form.location.trim()}
                                nudge={nudge("location")}
                                placeholder="Lekki, Lagos"
                                onChange={(e) => updateForm({ location: e.target.value })}
                              />
                              <datalist id="areas">
                                {locations.map((area) => (
                                  <option key={area} value={area} />
                                ))}
                              </datalist>
                              <Note bad>{!form.location.trim() && errors.location}</Note>
                            </div>
                          </Group>

                          <Group title="How much?" at={2}>
                            <div data-field="price">
                              <LiveField
                                label={`${priceLabel} (₦)`}
                                icon={Banknote}
                                inputMode="numeric"
                                value={form.price}
                                valid={price > 0}
                                nudge={nudge("price")}
                                placeholder="185,000,000"
                                onChange={(e) => updateForm({ price: withCommas(e.target.value) })}
                              />
                              <Note bad={!price && !!errors.price}>
                                {price ? nairaWords(price) : errors.price}
                              </Note>
                            </div>
                          </Group>

                          <Group title="The details" at={3}>
                            <AnimatePresence initial={false}>
                              {!isLand && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="grid sm:grid-cols-2 gap-3 overflow-hidden"
                                >
                                  <Stepper label="Bedrooms" icon={Bed} value={Number(form.beds) || 0} onChange={(n) => updateForm({ beds: String(n) })} />
                                  <Stepper label="Bathrooms" icon={Bath} value={Number(form.baths) || 0} onChange={(n) => updateForm({ baths: String(n) })} />
                                </motion.div>
                              )}
                            </AnimatePresence>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <LiveField
                                label="Size in m² (optional)"
                                icon={Maximize}
                                inputMode="numeric"
                                value={form.size}
                                valid={!!form.size.trim()}
                                placeholder="320"
                                onChange={(e) => updateForm({ size: withCommas(e.target.value) })}
                              />
                              <LiveField
                                label="Year built (optional)"
                                icon={CalendarDays}
                                inputMode="numeric"
                                value={form.yearBuilt}
                                valid={form.yearBuilt.length === 4}
                                placeholder="2022"
                                onChange={(e) => updateForm({ yearBuilt: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                              />
                            </div>
                          </Group>

                          <Group title="What does it have?" hint="Tap everything that applies, or add your own." at={4}>
                            <div className="flex flex-wrap gap-2">
                              {[...PRESET_FEATURES, ...form.features.filter((f) => !PRESET_FEATURES.includes(f))].map((f) => {
                                const on = form.features.includes(f);
                                return (
                                  <Chip
                                    key={f}
                                    on={on}
                                    onClick={() =>
                                      updateForm({
                                        features: on ? form.features.filter((x) => x !== f) : [...form.features, f],
                                      })
                                    }
                                  >
                                    {f}
                                  </Chip>
                                );
                              })}
                            </div>
                            <AddLine
                              label="Something else"
                              icon={Sparkles}
                              placeholder="Boys’ quarters"
                              value={customFeature}
                              onChange={setCustomFeature}
                              onAdd={addCustomFeature}
                            />
                          </Group>

                          <Group title="Describe it" hint="The layout, the finish, the street, what is close by." at={5}>
                            <div data-field="description">
                              <Shake nudge={nudge("description")}>
                                <div
                                  className={`rounded-[22px] overflow-hidden border-[1.5px] transition-all duration-300 focus-within:border-primary focus-within:shadow-[0_12px_28px_rgba(31,111,67,0.16)] ${
                                    errors.description && !words ? "border-red-400" : "border-[#e2e8de]"
                                  }`}
                                >
                                  <RichTextEditor
                                    className="pl-rte-plain"
                                    value={form.description}
                                    onChange={(description) => updateForm({ description })}
                                    placeholder="Sunlit living room, all rooms en suite, five minutes from…"
                                  />
                                </div>
                              </Shake>
                              <Note bad={!words && !!errors.description}>
                                {words ? countOf(words, "word") : errors.description}
                              </Note>
                            </div>
                          </Group>
                        </>
                      )}

                      {currentStep === "photos" && (
                        <>
                          <Group title="Photos" hint="Bright, level shots work best. The first one is the cover." at={0}>
                            <div data-field="photos">
                              <PhotoDrop
                                photos={photoPreviews}
                                max={MAX_PHOTOS}
                                nudge={nudge("photos")}
                                onFiles={addPhotos}
                                onRemove={removePhoto}
                                onCover={makeCover}
                              />
                              <Note bad>{photoUploadError || (!photoPreviews.length && errors.photos)}</Note>
                              <Note>
                                {photoPreviews.length > 0 && `${photoPreviews.length} of ${MAX_PHOTOS} added`}
                              </Note>
                            </div>
                          </Group>

                          <Group title="Video (optional)" hint="Upload a walkthrough of up to 50MB, or paste a link." at={1}>
                            <input
                              ref={videoInputRef}
                              type="file"
                              accept="video/*"
                              multiple
                              aria-label="Add videos"
                              onChange={handleVideoInput}
                              className="hidden"
                            />
                            <Files>
                              {pendingVideoFiles.map((file, i) => (
                                <FileRow key={file.name + file.lastModified} icon={Video} name={file.name} onRemove={() => removePendingVideo(i)} />
                              ))}
                              {form.videoUrls.map((url, i) => (
                                <FileRow key={url} icon={Link2} name={url} onRemove={() => removeVideo(i)} />
                              ))}
                            </Files>
                            <AddFile icon={Video} label="Choose a video" onClick={triggerVideoUpload} />
                            <AddLine
                              label="YouTube or Vimeo link"
                              icon={Link2}
                              placeholder="https://youtu.be/…"
                              value={videoLink}
                              onChange={setVideoLink}
                              onAdd={addVideoLink}
                            />
                            <Note bad>{videoUploadError}</Note>
                            <LiveField
                              label="Virtual tour link"
                              icon={Navigation}
                              type="url"
                              value={form.virtualTourUrl}
                              valid={/^https?:\/\/\S+\.\S+/.test(form.virtualTourUrl)}
                              placeholder="https://my360tour.com/…"
                              onChange={(e) => updateForm({ virtualTourUrl: e.target.value })}
                            />
                          </Group>

                          <Group title="Documents (optional)" hint="C of O, survey plan, permits or receipts. PDF, JPG or PNG, up to 10MB each." at={2}>
                            <input
                              ref={docInputRef}
                              type="file"
                              multiple
                              accept=".pdf,image/jpeg,image/png"
                              aria-label="Add documents"
                              onChange={handleDocInput}
                              className="hidden"
                            />
                            <Files>
                              {pendingDocFiles.map((file, i) => (
                                <FileRow key={file.name + file.lastModified} icon={FileText} name={file.name} onRemove={() => removeDoc(i)} />
                              ))}
                            </Files>
                            <AddFile icon={FileText} label="Choose documents" onClick={triggerDocUpload} />
                            <Note bad>{docUploadError}</Note>
                          </Group>
                        </>
                      )}

                      {currentStep === "review" && (
                        <>
                          <Group title="Have a last look" hint="Tap a line to go back and change it." at={0}>
                            <div>
                              {(
                                [
                                  { label: "Property", value: `${form.propertyType}, ${saleWords.toLowerCase()}`, to: "details" },
                                  { label: "Address", value: form.address, to: "details" },
                                  { label: "Area", value: form.location, to: "details" },
                                  { label: "Year built", value: form.yearBuilt, to: "details" },
                                  { label: "Features", value: form.features.join(", "), to: "details" },
                                  { label: "Photos", value: countOf(photoPreviews.length, "photo"), to: "photos" },
                                  {
                                    label: "Video",
                                    value:
                                      pendingVideoFiles.length + form.videoUrls.length > 0
                                        ? countOf(pendingVideoFiles.length + form.videoUrls.length, "video")
                                        : "",
                                    to: "photos",
                                  },
                                  {
                                    label: "Documents",
                                    value: pendingDocFiles.length ? countOf(pendingDocFiles.length, "document") : "",
                                    to: "photos",
                                  },
                                ] as { label: string; value: string; to: Step }[]
                              )
                                .filter((row) => row.value)
                                .map((row, i) => (
                                  <motion.button
                                    key={row.label}
                                    type="button"
                                    onClick={() => show(row.to)}
                                    initial={{ opacity: 0, x: 24 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ ...SPRING, delay: 0.12 + i * 0.05 }}
                                    className="group w-full flex items-center gap-4 py-3 px-2 -mx-2 rounded-xl text-left hover:bg-[#f1f4ee] transition-colors"
                                  >
                                    <span className="w-24 shrink-0 text-[14px] text-[#5d655e]">{row.label}</span>
                                    <span className="flex-1 min-w-0 truncate font-heading font-semibold text-[15px] text-[#1a2120]">{row.value}</span>
                                    <PenLine className="w-4 h-4 shrink-0 text-[#b9c2b8] group-hover:text-primary transition-colors" />
                                  </motion.button>
                                ))}
                            </div>
                            <div className="pl-prose rounded-[22px] bg-[#f1f4ee] p-5" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.description) }} />
                          </Group>

                          {(askPhone || askAgency) && (
                            <Group title="Before your first listing" hint="Buyers see these on your listings. You only add them once." at={1}>
                              {askPhone && (
                                <div data-field="phone">
                                  <LiveField
                                    label="Phone number"
                                    icon={Phone}
                                    type="tel"
                                    autoComplete="tel"
                                    value={phone}
                                    valid={phoneOk}
                                    nudge={nudge("phone")}
                                    placeholder="0803 123 4567"
                                    onChange={(e) => setPhone(e.target.value)}
                                  />
                                  <Note bad>{!phoneOk && errors.phone}</Note>
                                </div>
                              )}
                              {askAgency && (
                                <div data-field="agency" className="space-y-2.5">
                                  {agency !== INDEPENDENT_AGENT && (
                                    <LiveField
                                      label="Agency name"
                                      icon={Building2}
                                      value={agency}
                                      valid={!!agency.trim()}
                                      nudge={nudge("agency")}
                                      placeholder="Lekki Premier Realty"
                                      onChange={(e) => setAgency(e.target.value)}
                                    />
                                  )}
                                  <Chip
                                    on={agency === INDEPENDENT_AGENT}
                                    onClick={() => setAgency(agency === INDEPENDENT_AGENT ? "" : INDEPENDENT_AGENT)}
                                  >
                                    I work independently
                                  </Chip>
                                  <Note bad>{!agency.trim() && errors.agency}</Note>
                                </div>
                              )}
                            </Group>
                          )}

                          <div data-field="terms">
                            <Shake nudge={nudge("terms")}>
                              <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={agreedTerms}
                                  onChange={(e) => setAgreedTerms(e.target.checked)}
                                  className="peer sr-only"
                                />
                                <motion.span
                                  aria-hidden
                                  animate={{ scale: agreedTerms ? [1, 1.25, 1] : 1 }}
                                  transition={{ duration: 0.3 }}
                                  className={`mt-0.5 w-6 h-6 shrink-0 rounded-[7px] grid place-items-center transition-colors peer-focus-visible:ring-2 ring-primary ring-offset-2 ${
                                    agreedTerms ? "bg-primary" : errors.terms ? "bg-white ring-[1.5px] !ring-red-400 !ring-offset-0" : "bg-[#e2e8de]"
                                  }`}
                                >
                                  {agreedTerms && <Check className="w-4 h-4 text-white" strokeWidth={3.5} />}
                                </motion.span>
                                <span className="text-[14.5px] leading-relaxed text-[#4d524f]">
                                  Everything here is accurate, and I agree to the{" "}
                                  <a href="/legal/terms" target="_blank" rel="noopener" className="text-primary font-semibold hover:underline">
                                    Terms of Service
                                  </a>{" "}
                                  and{" "}
                                  <a href="/legal/agent-agreement" target="_blank" rel="noopener" className="text-primary font-semibold hover:underline">
                                    Agent Agreement
                                  </a>
                                  .
                                </span>
                              </label>
                            </Shake>
                            <Note bad>{!agreedTerms && errors.terms}</Note>
                          </div>

                          {submitError && (
                            <motion.div
                              role="alert"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex items-start gap-3 rounded-[22px] bg-red-50 p-4"
                            >
                              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <b className="block text-[14px] text-red-700">Couldn’t publish your listing</b>
                                <span className="text-[13.5px] text-red-600">{submitError}</span>
                              </div>
                              <button type="button" onClick={() => setSubmitError("")} aria-label="Dismiss" className="text-red-400 hover:text-red-600">
                                <X className="w-5 h-5" />
                              </button>
                            </motion.div>
                          )}
                        </>
                      )}

                      <div className="flex items-center gap-3">
                        {stepIndex > 0 && (
                          <motion.button
                            type="button"
                            aria-label="Back"
                            onClick={goBack}
                            whileTap={{ scale: 0.9 }}
                            className="w-[60px] h-[60px] shrink-0 rounded-full bg-[#f1f4ee] text-primary grid place-items-center hover:bg-[#e4ecdf] transition-colors"
                          >
                            <ArrowLeft className="w-5 h-5" />
                          </motion.button>
                        )}
                        <div className="flex-1">
                          <SubmitButton
                            label={currentStep === "review" ? "Publish listing" : "Continue"}
                            busyLabel="Publishing your listing"
                            ready={ready}
                            busy={submitting}
                          />
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </form>

                <motion.aside
                  initial={{ opacity: 0, x: 30, rotate: 2 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  transition={{ ...SPRING, delay: 0.2 }}
                  className="hidden lg:block sticky top-28"
                >
                  <p className="mb-3 pl-2 font-heading font-semibold text-[14px] text-[#5d655e]">What buyers will see</p>
                  <ListingPreview draft={draft} />
                </motion.aside>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
    </MotionConfig>
  );
};

/* ─── Small parts ─── */

function Files({ children }: { children: ReactNode }) {
  return <AnimatePresence initial={false}>{children}</AnimatePresence>;
}

const FileRow = forwardRef<HTMLDivElement, { icon: LucideIcon; name: string; onRemove: () => void }>(
  function FileRow({ icon, name, onRemove }, ref) {
    return (
      <motion.div
        ref={ref}
        layout
        initial={{ opacity: 0, y: -14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, x: 60 }}
        transition={SPRING}
        className="flex items-center gap-3 h-[60px] pl-2.5 pr-4 rounded-[22px] bg-[#f1f4ee]"
      >
        <Badge icon={icon} good />
        <span className="flex-1 min-w-0 truncate font-heading font-semibold text-[14.5px] text-[#1a2120]">{name}</span>
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className="text-[#7f857f] hover:text-red-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </motion.div>
    );
  },
);

function AddFile({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="group w-full h-[60px] rounded-[22px] border-2 border-dashed border-[#cfd8cb] flex items-center justify-center gap-2.5 font-heading font-semibold text-[15px] text-primary hover:border-primary hover:bg-[#f1f4ee] transition-colors"
    >
      <Icon className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
      {label}
    </motion.button>
  );
}

/** A field with its own Add button. */
function AddLine({
  label,
  icon,
  placeholder,
  value,
  onChange,
  onAdd,
}: {
  label: string;
  icon: LucideIcon;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
}) {
  const on = !!value.trim();
  return (
    <div className="flex gap-2.5">
      <div className="flex-1 min-w-0">
        <LiveField
          label={label}
          icon={icon}
          value={value}
          valid={false}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (on) onAdd();
          }}
        />
      </div>
      <motion.button
        type="button"
        aria-label={`Add ${label.toLowerCase()}`}
        disabled={!on}
        onClick={onAdd}
        whileTap={{ scale: 0.88 }}
        animate={{ rotate: on ? 90 : 0 }}
        transition={SPRING}
        className={`w-[66px] h-[66px] shrink-0 rounded-[22px] grid place-items-center transition-colors ${on ? "bg-primary text-white" : "bg-[#f1f4ee] text-[#a3aaa3]"}`}
      >
        <Plus className="w-6 h-6" />
      </motion.button>
    </div>
  );
}

/** Each photo lights up as it reaches the server. */
function Uploading({ photos, at, videoPct }: { photos: string[]; at: number | null; videoPct: number | null }) {
  const sent = at ?? 0;
  const now =
    videoPct !== null
      ? `Sending your video, ${videoPct}%`
      : at !== null && at < photos.length
        ? `Sending photo ${at + 1} of ${photos.length}`
        : sent
          ? "Putting it live"
          : "Getting ready";
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-100 bg-[#0b1d13]/85 backdrop-blur-sm grid place-items-center px-6"
    >
      <motion.div initial={{ y: 40, scale: 0.94 }} animate={{ y: 0, scale: 1 }} transition={SPRING} className="w-full max-w-md text-center">
        <div className="flex flex-wrap justify-center gap-2.5">
          {photos.map((src, i) => (
            <motion.span
              key={src}
              animate={{ opacity: i < sent ? 1 : 0.35, y: i === at ? [0, -8, 0] : 0 }}
              transition={i === at ? { y: { duration: 0.8, repeat: Infinity } } : { duration: 0.3 }}
              className="relative w-16 h-16 rounded-2xl overflow-hidden"
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
              {i < sent && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={SPRING} className="absolute inset-0 grid place-items-center bg-primary/45">
                  <Check className="w-6 h-6 text-white" strokeWidth={3} />
                </motion.span>
              )}
            </motion.span>
          ))}
        </div>
        <p role="status" className="mt-7 font-display text-[28px] text-white">{now}</p>
        <p className="mt-2 text-[14.5px] text-white/70">Please keep this page open.</p>
        <div className="mt-6 h-2 rounded-full bg-white/15 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-[#a3e635]"
            initial={{ width: "4%" }}
            animate={{ width: `${Math.max(4, videoPct ?? (sent / Math.max(1, photos.length)) * 100)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Live({ draft, note, onAgain }: { draft: Draft; note: string; onAgain: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "start" });
  }, []);
  return (
    <div ref={box} className="scroll-mt-28 rounded-[32px] bg-[#0b1d13] px-6 py-12 sm:py-16 flex flex-col items-center text-center">
      <motion.div
        initial={{ y: 120, scale: 0.7, rotate: -8, opacity: 0 }}
        animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 150, damping: 13 }}
        className="relative w-full max-w-[320px] text-left"
      >
        <ListingPreview draft={draft} />
        <motion.span
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ ...SPRING, delay: 0.55 }}
          className="absolute -top-4 -right-4 w-14 h-14 rounded-full bg-[#a3e635] text-[#12301c] grid place-items-center"
        >
          <Check className="w-7 h-7" strokeWidth={3} />
        </motion.span>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <h1 className="mt-10 font-display text-[36px] sm:text-[44px] leading-tight text-white">
          Your listing is <em className="text-[#a3e635]">live</em>
        </h1>
        <p className="mt-2 text-[15px] text-white/70">Buyers can find it now. You can edit it from your dashboard.</p>
        {note && <p className="mt-4 mx-auto max-w-md rounded-[18px] bg-white/10 px-4 py-3 text-[14px] text-white">{note}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/agent-dashboard/listings"
            className="h-[52px] px-7 rounded-full bg-[#a3e635] text-[#12301c] font-heading font-bold flex items-center hover:brightness-110 transition"
          >
            See my listings
          </Link>
          <button
            type="button"
            onClick={onAgain}
            className="h-[52px] px-7 rounded-full bg-white/10 text-white font-heading font-bold hover:bg-white/20 transition-colors"
          >
            Add another
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default AddProperty;
