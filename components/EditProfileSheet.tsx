"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Check, Globe, Lock, Upload, X } from "lucide-react";
import type { PrivacyMode, User, UserProfileOverride } from "@/lib/types";

const PRESET_AVATARS = [
  "https://images.pexels.com/photos/36268093/pexels-photo-36268093.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/13569755/pexels-photo-13569755.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/37593813/pexels-photo-37593813.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/35080504/pexels-photo-35080504.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/32831258/pexels-photo-32831258.jpeg?auto=compress&cs=tinysrgb&w=400",
  "https://images.pexels.com/photos/38083836/pexels-photo-38083836.jpeg?auto=compress&cs=tinysrgb&w=400",
];

interface EditProfileSheetProps {
  open: boolean;
  user: User;
  privacy: PrivacyMode;
  onClose: () => void;
  onSave: (patch: UserProfileOverride, privacy: PrivacyMode) => void;
}

export function EditProfileSheet({
  open,
  user,
  privacy,
  onClose,
  onSave,
}: EditProfileSheetProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle.replace(/^@/, ""));
  const [bio, setBio] = useState(user.bio ?? "");
  const [branch, setBranch] = useState(user.branch ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? PRESET_AVATARS[0]);
  const [mode, setMode] = useState<PrivacyMode>(privacy);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(user.name);
    setHandle(user.handle.replace(/^@/, ""));
    setBio(user.bio ?? "");
    setBranch(user.branch ?? "");
    setAvatarUrl(user.avatarUrl ?? PRESET_AVATARS[0]);
    setMode(privacy);
    setError(null);
  }, [open, user, privacy]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError("Please pick an image under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    const cleanedName = name.trim();
    const cleanedHandle = handle.trim().toLowerCase().replace(/^@/, "");
    if (!cleanedName) {
      setError("Name cannot be empty.");
      return;
    }
    if (!/^[a-z0-9._]{3,24}$/.test(cleanedHandle)) {
      setError("Username must be 3–24 chars (letters, numbers, . or _).");
      return;
    }
    onSave(
      {
        name: cleanedName,
        handle: `@${cleanedHandle}`,
        bio: bio.trim().slice(0, 100),
        branch: branch.trim(),
        avatarUrl,
      },
      mode
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:absolute">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="relative z-10 flex max-h-[90%] w-full max-w-[390px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Cancel"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface"
              >
                <X className="h-4.5 w-4.5" />
              </button>
              <h2 className="text-[14.5px] font-extrabold text-ink">
                Edit profile
              </h2>
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-full bg-[#6e2170] px-3.5 py-1.5 text-[11.5px] font-extrabold text-white"
              >
                Save
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 no-scrollbar">
              {/* Avatar preview + Upload */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarUrl}
                    alt="Profile preview"
                    className="h-20 w-20 rounded-full border-2 border-[#6e2170]/25 object-cover object-top shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Upload profile photo"
                    className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#6e2170] text-white shadow"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#6e2170]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload photo
                </button>

                {/* Preset Student Avatars */}
                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {PRESET_AVATARS.map((url) => {
                    const selected = avatarUrl === url;
                    return (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setAvatarUrl(url)}
                        className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 transition-transform active:scale-95 ${
                          selected ? "border-[#6e2170] scale-105" : "border-transparent"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt="Preset student avatar"
                          className="h-full w-full object-cover object-top"
                        />
                        {selected && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
                            <Check className="h-4 w-4" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-700">
                  {error}
                </p>
              )}

              {/* Fields */}
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={32}
                    className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-[#6e2170]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Username
                  </label>
                  <div className="mt-1 flex items-center rounded-xl border border-line bg-surface px-3 py-2.5 focus-within:border-[#6e2170]">
                    <span className="text-[13px] font-bold text-muted">@</span>
                    <input
                      value={handle}
                      onChange={(e) =>
                        setHandle(e.target.value.replace(/[^a-zA-Z0-9._]/g, ""))
                      }
                      maxLength={24}
                      placeholder="your.handle"
                      className="w-full bg-transparent text-[13px] font-semibold text-ink outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      Bio
                    </label>
                    <span className="text-[10.5px] font-semibold text-muted">
                      {bio.length}/100
                    </span>
                  </div>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={100}
                    rows={3}
                    placeholder="What's your go-to campus food spot?"
                    className="mt-1 w-full resize-none rounded-xl border border-line bg-surface px-3 py-2.5 text-[13px] font-medium text-ink outline-none focus:border-[#6e2170]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Branch &amp; Batch
                  </label>
                  <input
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    maxLength={24}
                    placeholder="e.g. CSE '27"
                    className="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-[#6e2170]"
                  />
                </div>

                {/* Public / Private */}
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    Account privacy
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMode("private")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[12px] font-bold ${
                        mode === "private"
                          ? "border-[#6e2170] bg-[#faf5fc] text-[#6e2170]"
                          : "border-line bg-surface text-muted"
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Private
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("public")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[12px] font-bold ${
                        mode === "public"
                          ? "border-[#6e2170] bg-[#faf5fc] text-[#6e2170]"
                          : "border-line bg-surface text-muted"
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Public
                    </button>
                  </div>
                  <p className="mt-1 text-[10.5px] text-muted">
                    {mode === "private"
                      ? "Only accepted friends see your shared picks."
                      : "All verified students on your campus see your shared picks."}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
