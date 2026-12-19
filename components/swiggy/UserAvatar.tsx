"use client";

import { useState } from "react";
import type { User } from "@/lib/types";

interface UserAvatarProps {
  user?: Pick<User, "name" | "initials" | "avatarColor" | "avatarUrl"> | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  title?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  xs: "h-5 w-5 text-[8px]",
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-[11px]",
  lg: "h-12 w-12 text-sm",
  xl: "h-[78px] w-[78px] text-xl",
};

export function UserAvatar({
  user,
  size = "md",
  className = "",
  title,
}: UserAvatarProps) {
  const [imgErr, setImgErr] = useState(false);
  const src = !imgErr ? user?.avatarUrl : undefined;
  const label = title ?? user?.name ?? "User";

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={label}
        title={label}
        onError={() => setImgErr(true)}
        className={`shrink-0 rounded-full object-cover object-top ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      title={label}
      style={{ backgroundColor: user?.avatarColor ?? "#fc8019" }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-black text-white ${SIZE_CLASSES[size]} ${className}`}
    >
      {user?.initials ?? "U"}
    </span>
  );
}
