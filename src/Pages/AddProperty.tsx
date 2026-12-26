import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import agentsService from "../api/services/agents";
import { useAuth } from "../context/AuthContext";
import { INDEPENDENT_AGENT } from "../lib/signupRules";
import listingsService from "../api/services/listings";
import type { ListingType } from "../api/types";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import api from "../api/client";
import { toast } from "../lib/toast";
import RichTextEditor from "../components/ui/RichTextEditor";
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  Bed,
  Bath,
  Maximize,
  Camera,
  FileText,
  Video,
  X,
  CheckCircle,
  Home,
  Building2,
  LandPlot,
  Store,
  ShieldCheck,
  Image,
  Plus,
  AlertCircle,
  KeyRound,
  Moon,
} from "lucide-react";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";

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

const formatPriceInput = (value: string) => {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const listingTypes = [
  { value: "sale" as const, label: "For Sale" },
  { value: "rent" as const, label: "For Rent" },
  { value: "shortlet" as const, label: "Shortlet" },
];

const propertyTypes = [
  { icon: <Building2 className="w-4 h-4" />, label: "Flat / Apartment" },
  { icon: <Home className="w-4 h-4" />, label: "House" },
  { icon: <LandPlot className="w-4 h-4" />, label: "Land" },
  { icon: <Store className="w-4 h-4" />, label: "Commercial" },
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

const stepLabels = {
  details: "Property Details",
  photos: "Photos & Documents",
  review: "Review & Submit",
};

const ease = [0.23, 1, 0.32, 1] as const;

// Solid-white field styling from the "List Your Property" redesign.
const inputClass =
  "h-[50px] px-[15px] rounded-[13px] bg-white border-[1.5px] border-[#e1dcd3] text-[#1a2120] text-[14.5px] font-medium placeholder:text-[#7f857f] placeholder:font-normal focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_#e3efe7] hover:border-[#ddd5c9] transition-all w-full";

const selectClass =
  "h-[50px] px-[15px] rounded-[13px] bg-white border-[1.5px] border-[#e1dcd3] text-[#1a2120] text-[14.5px] font-medium focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_#e3efe7] hover:border-[#ddd5c9] transition-all appearance-none w-full";

const labelClass = "text-[13px] font-bold text-[#4d524f] mb-[7px] block";

// Uppercase green section header (design ".sec-title").
const secTitleClass =
  "text-[12px] font-extrabold text-primary uppercase tracking-[0.08em] mb-3.5 mt-1";

// Solid-white panel wrapper (design ".panel").
const panelClass =
  "bg-white border border-[#e1dcd3] rounded-[24px] p-6 sm:p-9 shadow-[0_1px_2px_rgba(0,0,0,0.03)]";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [, setUploadingVideo] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState("");
  const [videoUploadPct, setVideoUploadPct] = useState<number | null>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [, setVideoInputType] = useState<"url" | "file">("url");
  const [pendingVideoFiles, setPendingVideoFiles] = useState<File[]>([]);
  const [useCustomLocation, setUseCustomLocation] = useState(false);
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

  const updateForm = (updates: Partial<PropertyForm>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!form.propertyType) newErrors.propertyType = "Select a property type";
    if (!form.title.trim()) newErrors.title = "Property title is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    if (!form.location) newErrors.location = "Select a location";
    if (!form.price.trim()) newErrors.price = "Price is required";
    const descText = form.description.replace(/<[^>]*>/g, "").trim();
    if (!descText) newErrors.description = "Please describe your property";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (pendingPhotoFiles.length === 0)
      newErrors.photos = "Add at least one property photo to continue";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors: Record<string, string> = {};
    if (askPhone && phone.replace(/\D/g, "").length < 10)
      newErrors.phone = "Enter your phone number";
    if (askAgency && !agency.trim())
      newErrors.agency = "Enter your agency name, or tick that you work independently";
    if (!agreedTerms) newErrors.terms = "You must agree to the terms";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const [submitError, setSubmitError] = useState("");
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
            setVideoUploadError(
              `${reason} - listing was saved without the video.`,
            );
            toast.error(`Video upload failed: ${reason}`);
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
          priceNaira: parseInt(form.price.replace(/,/g, "")) || 0,
          period:
            form.listingType === "rent"
              ? "/year"
              : form.listingType === "shortlet"
                ? "/night"
                : undefined,
          address: form.address,
          location: form.location,
          beds: parseInt(form.beds) || 0,
          baths: parseInt(form.baths) || 0,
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
          await uploadAndAttachDocs(created.id);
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
        setSubmitting(false);
      }
      return;
    }
    const nextIndex = stepIndex + 1;
    if (nextIndex < steps.length) {
      setErrors({});
      setCurrentStep(steps[nextIndex]);
    }
  };

  const goBack = () => {
    const prevIndex = stepIndex - 1;
    if (prevIndex >= 0) {
      setErrors({});
      setCurrentStep(steps[prevIndex]);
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
  };

  const queuePhoto = (file: File) => {
    if (pendingPhotoFiles.length >= 10) return;
    const localPreview = URL.createObjectURL(file);
    setPhotoPreviews((prev) => [...prev, localPreview]);
    setPendingPhotoFiles((prev) => [...prev, file]);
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
    setUploadingPhotoIndex(null);
    return urls;
  };

  const handlePhotoInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    setPhotoUploadError("");
    if (errors.photos) setErrors((p) => ({ ...p, photos: "" }));
    if (files) {
      const MAX = 10 * 1024 * 1024; // 10MB - matches backend cap
      const rejected: string[] = [];
      Array.from(files).forEach((file) => {
        if (pendingPhotoFiles.length >= 10) return;
        if (!file.type.startsWith("image/")) {
          rejected.push(`${file.name} (not an image)`);
          return;
        }
        if (file.size > MAX) {
          rejected.push(
            `${file.name} (${(file.size / 1024 / 1024).toFixed(1)}MB > 10MB)`,
          );
          return;
        }
        queuePhoto(file);
      });
      if (rejected.length) {
        setPhotoUploadError(`Skipped: ${rejected.join(", ")}`);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerPhotoUpload = () => {
    fileInputRef.current?.click();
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
        setDocUploadError(`Skipped: ${rejected.join(", ")}`);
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
    setUploadingVideo(true);
    setVideoUploadPct(0);
    try {
      const urls: string[] = [];
      for (let i = 0; i < pendingVideoFiles.length; i++) {
        const url = await uploadSingleVideo(pendingVideoFiles[i], i, pendingVideoFiles.length);
        urls.push(url);
      }
      return urls;
    } finally {
      setUploadingVideo(false);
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

  const priceLabel =
    form.listingType === "sale"
      ? "Price (₦)"
      : form.listingType === "rent"
        ? "Annual Rent (₦)"
        : "Price per Night (₦)";

  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      {capError && (
        <div className="max-w-3xl mx-auto px-4 pt-4">
          <div
            className="rounded-2xl border p-4 flex items-start gap-3"
            style={{ background: "#fbeee6", borderColor: "#f0d6c4" }}
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "#b4632a" }} />
            <div className="flex-1 min-w-0">
              <b className="block text-[14px] font-bold" style={{ color: "#7a3f1a" }}>
                Listing limit reached
              </b>
              <span className="text-[13px]" style={{ color: "#8a5638" }}>
                {capError}
              </span>
              <div className="mt-2.5">
                <Link
                  to="/agent-dashboard/subscription"
                  className="inline-block px-4 h-9 leading-9 rounded-full text-[13px] font-bold text-white"
                  style={{ background: "#1f6f43" }}
                >
                  View plans
                </Link>
              </div>
            </div>
            <button
              onClick={() => setCapError(null)}
              className="text-[20px] leading-none px-1"
              style={{ color: "#b4632a" }}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}
      {submitting && (
        <div className="fixed inset-0 z-100 bg-black/40 backdrop-blur-sm flex items-center justify-center px-6">
          <div className="bg-white rounded-3xl shadow-2xl px-8 sm:px-10 py-8 flex flex-col items-center gap-5 max-w-sm">
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-3 h-3 rounded-full bg-primary"
                  style={{
                    animation: "ap-bounce 1s infinite ease-in-out",
                    animationDelay: `${i * 0.16}s`,
                  }}
                />
              ))}
            </div>
            <p className="text-primary-dark font-heading font-semibold text-sm">
              {videoUploadPct !== null
                ? `Uploading video - ${videoUploadPct}%`
                : "Submitting..."}
            </p>
            {pendingVideoFiles.length > 0 && videoUploadPct === null && (
              <p className="text-text-secondary text-xs text-center leading-relaxed">
                Preparing video upload…
                <br />
                Please don't close this tab.
              </p>
            )}
            {videoUploadPct !== null && (
              <div className="w-60 h-1.5 rounded-full bg-border-light overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${videoUploadPct}%` }}
                />
              </div>
            )}
          </div>
          <style>{`
            @keyframes ap-bounce {
              0%, 80%, 100% { transform: translateY(0); opacity: 0.6; }
              40% { transform: translateY(-10px); opacity: 1; }
            }
          `}</style>
        </div>
      )}

      <Navbar />

      <main className="w-full px-6 md:px-12 lg:px-20 pt-5 pb-0">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-text-secondary text-sm mb-8">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-primary-dark font-medium">Add Property</span>
          </div>

          {/* ─── Hero ─── */}
          <div className="relative overflow-hidden rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] mb-10">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1400&h=600&fit=crop)",
              }}
            />
            <div className="absolute inset-0 bg-linear-to-r from-primary-dark/90 via-primary-dark/75 to-primary-dark/40" />
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/5" />
            <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/5" />

            <div className="relative z-10 p-8 sm:p-10 lg:p-14">
              <h1 className="font-heading text-[2rem] sm:text-[2.5rem] lg:text-[3.5rem] leading-[1.1] font-bold text-white tracking-tight">
                List Your <span className="text-white/70">Property</span>
              </h1>
              <p className="text-white/60 text-sm leading-relaxed mt-3 max-w-xl">
                Create a professional listing on PropertyLoop. All listings are
                managed by KYC-verified agents and include price history, and
                verified documents.
              </p>

              <div className="flex flex-wrap gap-3 mt-6">
                {[
                  { value: "8,050+", label: "Properties" },
                  { value: "1,200+", label: "Agents" },
                  { value: "98%", label: "Verified" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-sm"
                  >
                    <span className="font-heading font-bold text-white">
                      {s.value}
                    </span>
                    <span className="text-white/50">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ─── Step Indicator ─── */}
          {!submitted && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-heading font-semibold transition-all ${
                      i <= stepIndex
                        ? "backdrop-blur-md bg-primary/90 text-white shadow-lg shadow-glow/40 border border-primary/40"
                        : "backdrop-blur-md bg-[#ece6df] text-text-secondary border border-[#e1dcd3]"
                    }`}
                  >
                    {i < stepIndex ? (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span
                    className={`hidden sm:inline text-xs font-medium ${
                      i <= stepIndex ? "text-primary-dark" : "text-text-subtle"
                    }`}
                  >
                    {stepLabels[s]}
                  </span>
                  {i < steps.length - 1 && (
                    <div
                      className={`w-8 sm:w-16 h-0.5 rounded-full transition-all ${
                        i < stepIndex ? "bg-primary/80" : "bg-[#ece6df]"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ─── Form Content ─── */}
          <div className="max-w-3xl mx-auto mb-20">
            <AnimatePresence mode="wait">
              {submitted ? (
                /* ─── Success State ─── */
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease }}
                  className={`${panelClass} !p-10 text-center`}
                >
                  <div className="w-16 h-16 rounded-full bg-primary/15 backdrop-blur-sm border border-primary/20 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-heading font-bold text-primary-dark text-xl">
                    Listing Submitted
                  </h3>
                  <p className="text-text-secondary text-sm mt-2 max-w-sm mx-auto">
                    Your property listing has been submitted for review. It will
                    appear on PropertyLoop once verified by our team, typically
                    within 24 hours.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                    <button
                      onClick={handleReset}
                      className="h-10 px-6 rounded-full border border-border-light bg-white/80 backdrop-blur-sm text-primary-dark text-sm font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300"
                    >
                      Add another property
                    </button>
                    <Link
                      to="/"
                      className="h-10 px-6 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors duration-300 inline-flex items-center gap-2"
                    >
                      Back to home
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease }}
                >
                  {/* ─── Step 1: Property Details ─── */}
                  {currentStep === "details" && (
                    <div className={panelClass}>
                      <div className="mb-7">
                        <h2 className="font-heading text-[26px] font-bold text-[#1a2120] tracking-tight">
                          Tell us about the property
                        </h2>
                        <p className="text-[14px] text-[#4d524f] mt-1">
                          The clearer your listing, the more enquiries you'll
                          get.
                        </p>
                      </div>

                      <div className="flex flex-col gap-5">
                        {/* Listing type - segmented cards */}
                        <div>
                          <div className={secTitleClass}>Listing type</div>
                          <div className="grid grid-cols-3 gap-3">
                            {listingTypes.map((lt) => {
                              const on = form.listingType === lt.value;
                              const meta =
                                lt.value === "sale"
                                  ? { Icon: Home, sub: "One-time purchase" }
                                  : lt.value === "rent"
                                    ? { Icon: KeyRound, sub: "Yearly tenancy" }
                                    : { Icon: Moon, sub: "Nightly stays" };
                              return (
                                <button
                                  key={lt.value}
                                  onClick={() =>
                                    updateForm({ listingType: lt.value })
                                  }
                                  className={`text-left border-[1.5px] rounded-2xl p-4 transition-all ${
                                    on
                                      ? "border-primary bg-[#e3efe7]"
                                      : "border-[#e1dcd3] bg-white hover:border-[#ddd5c9]"
                                  }`}
                                >
                                  <span
                                    className={`w-10 h-10 rounded-[11px] grid place-items-center mb-2.5 ${
                                      on
                                        ? "bg-white text-primary"
                                        : "bg-[#ece6df] text-[#4d524f]"
                                    }`}
                                  >
                                    <meta.Icon className="w-5 h-5" />
                                  </span>
                                  <b className="block text-[14.5px] font-bold text-[#1a2120]">
                                    {lt.label}
                                  </b>
                                  <span className="text-[12px] text-[#7f857f]">
                                    {meta.sub}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Property type */}
                        <div>
                          <label className={labelClass}>Property Type</label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {propertyTypes.map((pt) => (
                              <button
                                key={pt.label}
                                onClick={() => {
                                  updateForm({ propertyType: pt.label });
                                  if (errors.propertyType)
                                    setErrors((p) => ({
                                      ...p,
                                      propertyType: "",
                                    }));
                                }}
                                className={`flex items-center gap-2 px-4 text-nowrap py-2.5 rounded-full border-[1.5px] text-sm font-semibold transition-all ${
                                  form.propertyType === pt.label
                                    ? "bg-primary text-white border-primary"
                                    : "bg-white text-[#4d524f] border-[#e1dcd3] hover:border-primary hover:text-primary"
                                }`}
                              >
                                {pt.icon}
                                {pt.label}
                              </button>
                            ))}
                          </div>
                          {errors.propertyType && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.propertyType}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Title */}
                        <div>
                          <label className={labelClass}>Property Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Luxury 4-Bed Duplex in Lekki"
                            value={form.title}
                            onChange={(e) => {
                              updateForm({ title: e.target.value });
                              if (errors.title)
                                setErrors((p) => ({ ...p, title: "" }));
                            }}
                            className={inputClass}
                          />
                          {errors.title && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.title}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Address */}
                        <div>
                          <label className={labelClass}>Property Address</label>
                          <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="text"
                              placeholder="Full property address"
                              value={form.address}
                              onChange={(e) => {
                                updateForm({ address: e.target.value });
                                if (errors.address)
                                  setErrors((p) => ({ ...p, address: "" }));
                              }}
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                          {errors.address && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.address}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Location */}
                        <div>
                          <label className={labelClass}>Location / Area</label>
                          <select
                            value={
                              useCustomLocation
                                ? "__OTHER__"
                                : locations.includes(form.location)
                                  ? form.location
                                  : ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "__OTHER__") {
                                setUseCustomLocation(true);
                                updateForm({ location: "" });
                              } else {
                                setUseCustomLocation(false);
                                updateForm({ location: val });
                              }
                              if (errors.location)
                                setErrors((p) => ({ ...p, location: "" }));
                            }}
                            className={selectClass}
                          >
                            <option value="">Select area</option>
                            {locations.map((loc) => (
                              <option key={loc} value={loc}>
                                {loc}
                              </option>
                            ))}
                            <option value="__OTHER__">
                              Other (enter manually)
                            </option>
                          </select>
                          {useCustomLocation && (
                            <input
                              type="text"
                              placeholder="Enter your location/area"
                              value={form.location}
                              onChange={(e) => {
                                updateForm({ location: e.target.value });
                                if (errors.location)
                                  setErrors((p) => ({ ...p, location: "" }));
                              }}
                              className={`${inputClass} mt-2`}
                              autoFocus
                            />
                          )}
                          {errors.location && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.location}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Beds + Baths */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Bedrooms</label>
                            <input
                              type="number"
                              placeholder="0"
                              value={form.beds}
                              onChange={(e) =>
                                updateForm({ beds: e.target.value })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Bathrooms</label>
                            <input
                              type="number"
                              placeholder="0"
                              value={form.baths}
                              onChange={(e) =>
                                updateForm({ baths: e.target.value })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        {/* Size + Year */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>
                              Size (m²){" "}
                              <span className="font-normal text-text-subtle">
                                (optional)
                              </span>
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 2,400"
                              value={form.size}
                              onChange={(e) => {
                                updateForm({ size: e.target.value });
                                if (errors.size)
                                  setErrors((p) => ({ ...p, size: "" }));
                              }}
                              className={inputClass}
                            />
                            {errors.size && (
                              <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                                <p className="text-red-600 text-xs font-medium">
                                  {errors.size}
                                </p>
                              </div>
                            )}
                          </div>
                          <div>
                            <label className={labelClass}>
                              Year Built{" "}
                              <span className="text-text-subtle font-normal">
                                (optional)
                              </span>
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 2022"
                              value={form.yearBuilt}
                              onChange={(e) =>
                                updateForm({ yearBuilt: e.target.value })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        {/* Price */}
                        <div>
                          <label className={labelClass}>{priceLabel}</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="e.g. 185,000,000"
                            value={form.price}
                            onChange={(e) => {
                              updateForm({
                                price: formatPriceInput(e.target.value),
                              });
                              if (errors.price)
                                setErrors((p) => ({ ...p, price: "" }));
                            }}
                            className={inputClass}
                          />
                          {errors.price && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.price}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Description */}
                        <div>
                          <label className={labelClass}>Description</label>
                          <RichTextEditor
                            value={form.description}
                            onChange={(html) => {
                              updateForm({ description: html });
                              const text = html.replace(/<[^>]*>/g, "").trim();
                              if (text && errors.description)
                                setErrors((p) => ({ ...p, description: "" }));
                            }}
                            placeholder="Describe your property - features, condition, neighbourhood highlights…"
                          />
                          {errors.description && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.description}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Features & Amenities */}
                        <div>
                          <label className={labelClass}>
                            Features & Amenities
                          </label>
                          <p className="text-text-subtle text-xs mb-2">
                            Tap any that apply, or add your own.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {PRESET_FEATURES.map((f) => {
                              const selected = form.features.includes(f);
                              return (
                                <button
                                  key={f}
                                  type="button"
                                  onClick={() =>
                                    updateForm({
                                      features: selected
                                        ? form.features.filter((x) => x !== f)
                                        : [...form.features, f],
                                    })
                                  }
                                  className={`h-9 px-3.5 rounded-full text-[13.5px] font-semibold border-[1.5px] transition-all ${
                                    selected
                                      ? "bg-primary text-white border-primary"
                                      : "bg-white text-[#4d524f] border-[#e1dcd3] hover:border-primary hover:text-primary"
                                  }`}
                                >
                                  {selected && (
                                    <CheckCircle className="w-3 h-3 inline-block mr-1.5 -mt-0.5" />
                                  )}
                                  {f}
                                </button>
                              );
                            })}
                            {form.features
                              .filter((f) => !PRESET_FEATURES.includes(f))
                              .map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  onClick={() =>
                                    updateForm({
                                      features: form.features.filter(
                                        (x) => x !== f,
                                      ),
                                    })
                                  }
                                  className="h-8 px-3 rounded-full text-xs font-medium border bg-primary text-white border-primary inline-flex items-center gap-1.5"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  {f}
                                  <X className="w-3 h-3 opacity-70" />
                                </button>
                              ))}
                          </div>
                          <div className="mt-3 flex gap-2">
                            <input
                              type="text"
                              placeholder="Add custom feature (e.g. Boys' Quarters)"
                              value={customFeature}
                              onChange={(e) => setCustomFeature(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addCustomFeature();
                                }
                              }}
                              className={inputClass}
                            />
                            <button
                              type="button"
                              onClick={addCustomFeature}
                              disabled={!customFeature.trim()}
                              className="h-11 px-5 rounded-2xl bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                            >
                              Add
                            </button>
                          </div>
                          {form.features.length > 0 && (
                            <p className="text-text-subtle text-[11px] mt-2">
                              {form.features.length} selected
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Navigation */}
                      <div className="flex items-center justify-end mt-6">
                        <motion.button
                          onClick={goNext}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-2 px-8 py-2.5 rounded-full bg-primary text-white font-heading font-semibold text-sm shadow-lg shadow-glow/40 hover:bg-primary-dark transition-colors"
                        >
                          Continue
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  )}

                  {/* ─── Step 2: Photos & Documents ─── */}
                  {currentStep === "photos" && (
                    <div className={panelClass}>
                      <div className="mb-7">
                        <h2 className="font-heading text-[26px] font-bold text-[#1a2120] tracking-tight">
                          Photos &amp; documents
                        </h2>
                        <p className="text-[14px] text-[#4d524f] mt-1">
                          Listings with 6+ photos and verified documents get up
                          to 4× more enquiries.
                        </p>
                      </div>

                      <div className="flex flex-col gap-6">
                        {/* Photo upload */}
                        <div>
                          <label className={labelClass}>Property Photos</label>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handlePhotoInput}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={triggerPhotoUpload}
                            disabled={
                              uploadingPhotoIndex !== null ||
                              pendingPhotoFiles.length >= 10
                            }
                            className="w-full border-2 border-dashed border-[#e1dcd3] rounded-2xl p-8 flex flex-col items-center gap-3 bg-white hover:border-primary hover:bg-[#e3efe7] hover:shadow-[0_4px_20px_rgba(31,111,67,0.06)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="w-14 h-14 rounded-full bg-[#ece6df] border border-[#e1dcd3] flex items-center justify-center shadow-[0_4px_16px_rgba(31,111,67,0.06)]">
                              {uploadingPhotoIndex !== null ? (
                                <div className="animate-spin">
                                  <Camera className="w-6 h-6 text-primary" />
                                </div>
                              ) : (
                                <Camera className="w-6 h-6 text-primary" />
                              )}
                            </div>
                            <div className="text-center">
                              <p className="text-primary-dark text-sm font-medium">
                                {uploadingPhotoIndex !== null
                                  ? `Uploading ${uploadingPhotoIndex + 1}/${pendingPhotoFiles.length}...`
                                  : "Click to add photos"}
                              </p>
                              <p className="text-text-subtle text-xs mt-1">
                                {pendingPhotoFiles.length}/10 photos selected
                              </p>
                            </div>
                          </button>

                          {photoUploadError && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {photoUploadError}
                              </p>
                            </div>
                          )}
                          {errors.photos && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {errors.photos}
                              </p>
                            </div>
                          )}

                          {/* Photo previews */}
                          {photoPreviews.length > 0 && (
                            <div className="grid grid-cols-3 gap-3 mt-4">
                              {photoPreviews.map((preview, i) => (
                                <div
                                  key={i}
                                  className="relative rounded-xl overflow-hidden h-24 group"
                                >
                                  <img
                                    src={preview}
                                    alt={`Photo ${i + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    onClick={() => removePhoto(i)}
                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                  {i === 0 && (
                                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-primary/90 text-white text-[10px] font-medium">
                                      Cover
                                    </span>
                                  )}
                                </div>
                              ))}
                              {pendingPhotoFiles.length < 10 && (
                                <button
                                  type="button"
                                  onClick={triggerPhotoUpload}
                                  disabled={uploadingPhotoIndex !== null}
                                  className="h-24 rounded-xl border-2 border-dashed border-[#e1dcd3] bg-white flex items-center justify-center text-text-subtle hover:border-primary hover:text-primary hover:bg-[#e3efe7] transition-all disabled:opacity-50"
                                >
                                  {uploadingPhotoIndex !== null ? (
                                    <div className="animate-spin">
                                      <Plus className="w-5 h-5" />
                                    </div>
                                  ) : (
                                    <Plus className="w-5 h-5" />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="h-px bg-[#ece6df]" />

                        {/* Document upload */}
                        <div>
                          <label className={labelClass}>
                            Documents (C of O, Survey Plan)
                          </label>
                          <input
                            ref={docInputRef}
                            type="file"
                            multiple
                            accept=".pdf,image/jpeg,image/png"
                            onChange={handleDocInput}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={triggerDocUpload}
                            className="w-full border-2 border-dashed border-[#e1dcd3] rounded-2xl p-6 flex items-center gap-4 bg-white hover:border-primary hover:bg-[#e3efe7] hover:shadow-[0_4px_20px_rgba(31,111,67,0.06)] transition-all cursor-pointer text-left"
                          >
                            <div className="w-10 h-10 rounded-xl bg-[#ece6df] border border-[#e1dcd3] flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-primary-dark text-sm font-medium">
                                Upload verified documents
                              </p>
                              <p className="text-text-subtle text-xs mt-0.5">
                                PDF, JPG or PNG - max 10MB per file
                              </p>
                            </div>
                          </button>

                          {docUploadError && (
                            <div className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                              <p className="text-red-600 text-xs font-medium">
                                {docUploadError}
                              </p>
                            </div>
                          )}

                          {pendingDocFiles.length > 0 && (
                            <div className="mt-3 flex flex-col gap-2">
                              {pendingDocFiles.map((file, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#ece6df] border border-[#e1dcd3]"
                                >
                                  <FileText className="w-4 h-4 text-primary shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-primary-dark text-sm font-medium truncate">
                                      {file.name}
                                    </p>
                                    <p className="text-text-subtle text-[11px]">
                                      {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeDoc(i)}
                                    className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center text-text-secondary hover:bg-red-100 hover:text-red-600 transition-colors"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Virtual tour */}
                        <div>
                          <label className={labelClass}>
                            Virtual Tour URL (Optional)
                          </label>
                          <div className="relative">
                            <Video className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
                            <input
                              type="url"
                              placeholder="https://my360tour.com/property/..."
                              value={form.virtualTourUrl}
                              onChange={(e) =>
                                updateForm({ virtualTourUrl: e.target.value })
                              }
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                        </div>

                        <div className="h-px bg-[#ece6df]" />

                        {/* Video upload */}
                        <div>
                          <label className={labelClass}>
                            Property Video (Optional)
                          </label>
                          <p className="text-text-subtle text-xs mb-3">
                            Add a video walkthrough or showcase. You can upload
                            a file or paste a video URL.
                          </p>

                          {videoUploadError && (
                            <div className="mb-3 p-3 bg-red-50/80 backdrop-blur-sm border border-red-200 rounded-lg">
                              <p className="text-xs text-red-700">
                                {videoUploadError}
                              </p>
                            </div>
                          )}

                          {/* Uploaded / pending videos list */}
                          {(form.videoUrls.length > 0 || pendingVideoFiles.length > 0) && (
                            <div className="flex flex-col gap-2 mb-3">
                              {form.videoUrls.map((url, idx) => (
                                <div
                                  key={url}
                                  className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f0eb] border border-[#e1dcd3] px-4 py-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <Video className="w-4 h-4 text-primary shrink-0" />
                                    <p className="text-sm text-primary-dark font-medium truncate">
                                      {url.includes("youtu") ? "YouTube Video" : `Video ${idx + 1}`}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeVideo(idx)}
                                    className="text-text-subtle hover:text-red-600 transition-colors shrink-0"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                              {pendingVideoFiles.map((file, idx) => (
                                <div
                                  key={file.name + idx}
                                  className="flex items-center justify-between gap-3 rounded-xl bg-[#ece6df] border border-[#e1dcd3] px-4 py-3"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <Video className="w-4 h-4 text-primary shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-sm text-primary-dark font-medium truncate">{file.name}</p>
                                      <p className="text-[11px] text-text-subtle">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB · uploads when you submit
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removePendingVideo(idx)}
                                    className="text-text-subtle hover:text-red-600 transition-colors shrink-0"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add video controls */}
                          <div className="flex flex-col gap-3">
                            {(form.videoUrls.length > 0 || pendingVideoFiles.length > 0) && (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-px bg-[#ece6df]" />
                                <span className="text-xs text-text-subtle">Add more</span>
                                <div className="flex-1 h-px bg-[#ece6df]" />
                              </div>
                            )}
                            {form.videoUrls.length === 0 && pendingVideoFiles.length === 0 && (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-px bg-[#ece6df]" />
                                <span className="text-xs text-text-subtle">OR</span>
                                <div className="flex-1 h-px bg-[#ece6df]" />
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={triggerVideoUpload}
                                className="border-2 border-dashed border-[#e1dcd3] rounded-xl p-4 flex flex-col items-center gap-2 bg-white hover:border-primary hover:bg-[#e3efe7] transition-all"
                              >
                                <div className="w-8 h-8 rounded-full bg-[#ece6df] border border-[#e1dcd3] flex items-center justify-center">
                                  <Video className="w-4 h-4 text-primary" />
                                </div>
                                <p className="text-xs text-primary-dark font-medium text-center">
                                  {pendingVideoFiles.length > 0 ? "Add Another" : "Choose Video"}
                                </p>
                                <p className="text-[10px] text-text-subtle text-center">
                                  MP4, MOV (max 50MB)
                                </p>
                              </button>

                              <div className="relative">
                                <input
                                  type="url"
                                  placeholder="Paste YouTube/Vimeo URL..."
                                  value=""
                                  onChange={(e) => {
                                    const val = e.target.value.trim();
                                    if (
                                      val &&
                                      (val.includes("youtu") || val.includes("vimeo"))
                                    ) {
                                      updateForm({
                                        videoUrls: [...form.videoUrls, val],
                                      });
                                      e.target.value = "";
                                    }
                                  }}
                                  onFocus={() => setVideoInputType("url")}
                                  className={`${inputClass}`}
                                />
                                <p className="text-[10px] text-text-subtle mt-1">
                                  YouTube or Vimeo link
                                </p>
                              </div>
                            </div>
                          </div>

                          <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/*"
                            multiple
                            onChange={handleVideoInput}
                            className="hidden"
                          />
                        </div>
                      </div>

                      {/* Navigation */}
                      <div className="flex items-center justify-between mt-6">
                        <motion.button
                          onClick={goBack}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Back
                        </motion.button>
                        <motion.button
                          onClick={goNext}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-2 px-8 py-2.5 rounded-full bg-primary text-white font-heading font-semibold text-sm shadow-lg shadow-glow/40 hover:bg-primary-dark transition-colors"
                        >
                          Continue
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  )}

                  {/* ─── Step 3: Review & Submit ─── */}
                  {currentStep === "review" && (
                    <div className="flex flex-col gap-6">
                      {/* Preview card */}
                      <div className="bg-white border border-[#e1dcd3] rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] overflow-hidden">
                        {/* Preview image */}
                        <div className="h-48 overflow-hidden relative bg-bg-accent">
                          {photoPreviews.length > 0 ? (
                            <img
                              src={photoPreviews[0]}
                              alt="Cover"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Image className="w-10 h-10 text-text-subtle" />
                            </div>
                          )}
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-primary/90 backdrop-blur-sm text-white text-xs font-medium">
                            {form.listingType === "sale"
                              ? "For Sale"
                              : form.listingType === "rent"
                                ? "For Rent"
                                : "Shortlet"}
                          </span>
                          {pendingPhotoFiles.length > 1 && (
                            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1">
                              <Camera className="w-3 h-3" />
                              {pendingPhotoFiles.length} photos
                            </span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="mx-3 mb-3 -mt-6 relative z-10 bg-white border border-[#e1dcd3] rounded-2xl px-5 pt-4 pb-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                          <p className="font-heading font-bold text-primary-dark text-[18px]">
                            ₦{form.price || "0"}
                            {form.listingType === "rent" && (
                              <span className="text-text-secondary text-sm font-normal">
                                {" "}
                                /year
                              </span>
                            )}
                            {form.listingType === "shortlet" && (
                              <span className="text-text-secondary text-sm font-normal">
                                {" "}
                                /night
                              </span>
                            )}
                          </p>
                          <h3 className="font-heading font-bold text-primary-dark text-[15px] leading-snug mt-1">
                            {form.title || "Property Title"}
                          </h3>
                          <p className="text-text-secondary text-xs mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {form.address || "Property Address"},{" "}
                            {form.location || "Location"}
                          </p>

                          <div className="h-px bg-border-light mt-3 mb-3" />

                          <div className="flex items-center gap-4 text-text-secondary text-xs">
                            {form.beds && (
                              <span className="flex items-center gap-1.5">
                                <Bed className="w-3.5 h-3.5" />
                                {form.beds} Beds
                              </span>
                            )}
                            {form.baths && (
                              <span className="flex items-center gap-1.5">
                                <Bath className="w-3.5 h-3.5" />
                                {form.baths} Baths
                              </span>
                            )}
                            {form.size && (
                              <span className="flex items-center gap-1.5">
                                <Maximize className="w-3.5 h-3.5" />
                                {form.size}m²
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Details summary */}
                      <div className="bg-white border border-[#e1dcd3] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                        <h3 className="font-heading font-bold text-primary-dark text-base mb-4">
                          Listing Summary
                        </h3>
                        <div className="flex flex-col gap-3">
                          {[
                            { label: "Type", value: form.propertyType },
                            {
                              label: "Listing",
                              value:
                                form.listingType === "sale"
                                  ? "For Sale"
                                  : form.listingType === "rent"
                                    ? "For Rent"
                                    : "Shortlet",
                            },
                            { label: "Location", value: form.location },
                            { label: "Year Built", value: form.yearBuilt },
                            {
                              label: "Features",
                              value:
                                form.features.length > 0
                                  ? `${form.features.length} selected`
                                  : "",
                            },
                            {
                              label: "Photos",
                              value: `${pendingPhotoFiles.length} selected`,
                            },
                            {
                              label: "Virtual Tour",
                              value: form.virtualTourUrl
                                ? "Provided"
                                : "Not provided",
                            },
                          ]
                            .filter((item) => item.value)
                            .map((item) => (
                              <div
                                key={item.label}
                                className="flex items-center justify-between"
                              >
                                <span className="text-text-secondary text-sm">
                                  {item.label}
                                </span>
                                <span className="font-heading font-medium text-primary-dark text-sm">
                                  {item.value}
                                </span>
                              </div>
                            ))}
                        </div>

                        {form.description &&
                          form.description.replace(/<[^>]*>/g, "").trim() && (
                            <>
                              <div className="h-px bg-border-light my-4" />
                              <div
                                className="pl-prose"
                                dangerouslySetInnerHTML={{
                                  __html: DOMPurify.sanitize(form.description),
                                }}
                              />
                            </>
                          )}
                      </div>

                      {/* Listing health - computed from the actual form */}
                      <div className="bg-white border border-[#e1dcd3] rounded-[20px] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className={secTitleClass}>Listing health</div>
                        <div className="flex flex-col">
                          {[
                            {
                              ok: pendingPhotoFiles.length >= 4,
                              title:
                                pendingPhotoFiles.length >= 4
                                  ? `${pendingPhotoFiles.length} photos uploaded`
                                  : `${pendingPhotoFiles.length} photo${pendingPhotoFiles.length === 1 ? "" : "s"} added`,
                              sub:
                                pendingPhotoFiles.length >= 4
                                  ? "Meets the minimum for verification"
                                  : "Add at least 4 for verification",
                            },
                            {
                              ok: pendingDocFiles.length > 0,
                              title:
                                pendingDocFiles.length > 0
                                  ? `${pendingDocFiles.length} document${pendingDocFiles.length === 1 ? "" : "s"} attached`
                                  : "Add a verified document",
                              sub:
                                pendingDocFiles.length > 0
                                  ? "Strongest trust signal to buyers"
                                  : "Optional · C of O boosts buyer trust",
                            },
                            {
                              ok: !!(form.price && form.beds && form.baths),
                              title: "Specs & price filled",
                              sub: undefined,
                            },
                            {
                              ok:
                                form.videoUrls.length > 0 ||
                                pendingVideoFiles.length > 0 ||
                                !!form.virtualTourUrl,
                              title: "Video or virtual tour",
                              sub: "Optional · listings with video get more views",
                            },
                          ].map((item) => (
                            <div
                              key={item.title}
                              className="flex items-start gap-3 py-3 border-t border-[#ece6df] first:border-t-0"
                            >
                              <div
                                className={`w-6 h-6 rounded-[7px] grid place-items-center shrink-0 ${
                                  item.ok
                                    ? "bg-primary text-white"
                                    : "bg-[#f5ead4] text-[#8a5a14]"
                                }`}
                              >
                                {item.ok ? (
                                  <svg
                                    width="13"
                                    height="13"
                                    viewBox="0 0 14 14"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                  >
                                    <path d="M2 7.5L5 10.5 12 3.5" />
                                  </svg>
                                ) : (
                                  <span className="text-[13px] font-extrabold leading-none">!</span>
                                )}
                              </div>
                              <div>
                                <b className="text-[13.5px] font-bold text-[#1a2120] block">
                                  {item.title}
                                </b>
                                {item.sub && (
                                  <span className="text-[12px] text-[#7f857f]">
                                    {item.sub}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 px-4 py-3.5 rounded-[14px] bg-[#e3efe7] text-[13px] leading-relaxed text-[#134a2d]">
                          A PropertyLoop inspector verifies the home before it
                          goes live - usually within <b>2 hours</b> during
                          business hours.
                        </div>
                      </div>

                      {(askPhone || askAgency) && (
                        <div className="bg-white border border-[#e1dcd3] rounded-[20px] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                          <h3 className="font-heading font-bold text-primary-dark text-base">
                            Before your first listing
                          </h3>
                          <p className="text-text-secondary text-sm mt-1 mb-4">
                            Buyers see these on your listings. You only add them once.
                          </p>
                          <div className="grid sm:grid-cols-2 gap-4 items-start">
                            {askPhone && (
                              <label className="block text-sm font-heading font-semibold text-primary-dark">
                                Phone number
                                <input
                                  type="tel"
                                  autoComplete="tel"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="+234 800 000 0000"
                                  className="mt-1.5 w-full h-12 px-4 rounded-2xl bg-[#f1f4ee] font-medium outline-none focus:ring-2 focus:ring-primary"
                                />
                                {errors.phone && phone.replace(/\D/g, "").length < 10 && (
                                  <span className="block mt-1 text-xs font-medium text-red-600">{errors.phone}</span>
                                )}
                              </label>
                            )}
                            {askAgency && (
                              <div>
                                <label className="block text-sm font-heading font-semibold text-primary-dark">
                                  Agency name
                                  <input
                                    type="text"
                                    value={agency}
                                    disabled={agency === INDEPENDENT_AGENT}
                                    onChange={(e) => setAgency(e.target.value)}
                                    placeholder="e.g. Lekki Premier Realty"
                                    className="mt-1.5 w-full h-12 px-4 rounded-2xl bg-[#f1f4ee] font-medium outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                                  />
                                </label>
                                <label className="mt-2 flex items-center gap-2 text-sm text-primary-dark cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={agency === INDEPENDENT_AGENT}
                                    onChange={(e) => setAgency(e.target.checked ? INDEPENDENT_AGENT : "")}
                                    className="w-4 h-4 accent-primary"
                                  />
                                  I work independently
                                </label>
                                {errors.agency && !agency.trim() && (
                                  <span className="block mt-1 text-xs font-medium text-red-600">{errors.agency}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Agent notice + Terms */}
                      <div className="bg-[#e3efe7] rounded-2xl border border-[#cfe5d8] p-5">
                        <div className="flex items-start gap-3">
                          <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="text-primary-dark text-sm font-medium">
                              Agent-Verified Listing
                            </p>
                            <p className="text-text-secondary text-xs mt-1 leading-relaxed">
                              This listing will be published under your verified
                              agent profile. All submitted information and
                              documents will be reviewed by PropertyLoop before
                              going live.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Terms checkbox */}
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedTerms}
                          onChange={(e) => {
                            setAgreedTerms(e.target.checked);
                            if (errors.terms)
                              setErrors((p) => ({ ...p, terms: "" }));
                          }}
                          className="mt-1 w-4 h-4 rounded accent-primary"
                        />
                        <span className="text-text-secondary text-sm leading-relaxed">
                          I confirm that the information provided is accurate
                          and I agree to PropertyLoop's{" "}
                          <a
                            href="/legal/terms"
                            className="text-primary underline"
                          >
                            Terms of Service
                          </a>{" "}
                          and{" "}
                          <a
                            href="/legal/agent-agreement"
                            className="text-primary underline"
                          >
                            Agent Agreement
                          </a>
                          .
                        </span>
                      </label>
                      {errors.terms && (
                        <div className="flex items-center gap-2 -mt-2 px-3 py-2 rounded-xl bg-red-50/80 border border-red-200/70 backdrop-blur-sm">
                          <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <p className="text-red-600 text-xs font-medium">
                            {errors.terms}
                          </p>
                        </div>
                      )}

                      {/* Publish error - stays on screen so the reason is
                          readable (the toast is only momentary). */}
                      {submitError && (
                        <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200">
                          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <b className="block text-[13px] font-bold text-red-700">
                              Couldn’t publish your listing
                            </b>
                            <span className="text-[12.5px] text-red-600">
                              {submitError}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSubmitError("")}
                            className="text-red-400 hover:text-red-600 text-[18px] leading-none px-1"
                            aria-label="Dismiss"
                          >
                            ×
                          </button>
                        </div>
                      )}

                      {/* Navigation */}
                      <div className="flex items-center justify-between">
                        <motion.button
                          onClick={goBack}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Back
                        </motion.button>
                        <motion.button
                          onClick={goNext}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full sm:w-auto h-12 px-10 rounded-full bg-primary text-white font-bold text-sm hover:bg-primary-dark transition-colors duration-300 inline-flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(31,111,67,0.3)]"
                        >
                          Submit Listing
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AddProperty;
