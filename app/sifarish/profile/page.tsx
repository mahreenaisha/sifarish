"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Coins,
  Globe,
  Link2,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { USERS, getUserById } from "@/lib/data";
import {
  WEEKLY_RATING_CAP,
  countEarnedRatingsInWeek,
  getIsoWeekKey,
  getPointsBalance,
} from "@/lib/points";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

type ProfileTab = "friends" | "requests" | "points";

function SifarishProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();

  const initialTabParam = searchParams.get("tab");
  const [tab, setTab] = useState<ProfileTab>(
    initialTabParam === "requests" || initialTabParam === "points"
      ? initialTabParam
      : "friends"
  );
  const [query, setQuery] = useState("");
  const [mcpConnected, setMcpConnected] = useState(false);
  const [mcpChecking, setMcpChecking] = useState(true);
  const [resetToast, setResetToast] = useState(false);

  const {
    currentUserId,
    privacy,
    friendIds,
    incomingRequests,
    sentRequests,
    pointsLedger,
    setPrivacy,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    sendFriendRequest,
    resetDemo,
  } = useSifarishStore();

  useEffect(() => {
    let active = true;
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((json: { connected?: boolean }) => {
        if (!active) return;
        setMcpConnected(Boolean(json.connected));
      })
      .catch(() => {
        if (active) setMcpConnected(false);
      })
      .finally(() => {
        if (active) setMcpChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const me = getUserById(hydrated ? currentUserId : "me");
  const activeFriends = useMemo(
    () =>
      (hydrated ? friendIds : [])
        .map((id) => getUserById(id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [hydrated, friendIds]
  );

  const pendingUsers = useMemo(
    () =>
      (hydrated ? incomingRequests : [])
        .map((id) => getUserById(id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [hydrated, incomingRequests]
  );

  const suggestions = useMemo(() => {
    if (!hydrated) return [];
    const excluded = new Set([currentUserId, ...friendIds, ...incomingRequests]);
    const q = query.trim().toLowerCase();
    return USERS.filter((u) => {
      if (excluded.has(u.id)) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        (u.handle ?? "").toLowerCase().includes(q) ||
        (u.branch ?? "").toLowerCase().includes(q)
      );
    });
  }, [hydrated, currentUserId, friendIds, incomingRequests, query]);

  const balance = hydrated ? getPointsBalance(pointsLedger) : 0;
  const weekUsed = hydrated
    ? countEarnedRatingsInWeek(pointsLedger, getIsoWeekKey())
    : 0;

  const handleDisconnect = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMcpConnected(false);
  };

  const handleReset = () => {
    resetDemo();
    setResetToast(true);
    setTimeout(() => setResetToast(false), 2000);
  };

  return (
    <div className="flex h-full flex-col bg-[#f5f6f8]">
      <div className="flex-1 overflow-y-auto pb-8 no-scrollbar">
        {/* Header matching Sifarish purple-to-coral palette */}
        <header
          style={{
            background:
              "linear-gradient(160deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
          }}
          className="px-4 pt-3 pb-5 text-white"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Back to Sifarish"
              onClick={() => router.back()}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-bold">
              VIT Vellore
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span
              style={{ backgroundColor: me?.avatarColor ?? "#fc8019" }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-white/60 text-sm font-black text-white shadow"
            >
              {me?.initials ?? "AA"}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[18px] font-black leading-tight">
                {me?.name ?? "Aanya"}
              </h1>
              <p className="truncate text-[11.5px] text-white/85">
                {me?.handle ?? "@aanya"} · {me?.branch ?? "CSE"}
              </p>
            </div>
          </div>

          {/* Instagram-style Public / Private Account Toggle */}
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-black/25 p-1">
            <button
              type="button"
              onClick={() => setPrivacy("private")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-extrabold transition-all ${
                privacy === "private"
                  ? "bg-white text-ink shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              Private
            </button>
            <button
              type="button"
              onClick={() => setPrivacy("public")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-extrabold transition-all ${
                privacy === "public"
                  ? "bg-white text-ink shadow-sm"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Public
            </button>
          </div>
          <p className="mt-1.5 text-center text-[10.5px] font-medium text-white/85">
            {privacy === "private"
              ? "Private · only accepted friends see your shared visits"
              : "Public · all verified VIT Vellore students see your shared visits"}
          </p>
        </header>

        {/* Sub-tabs: Friends | Requests | Privacy & Points */}
        <div className="sticky top-0 z-10 flex border-b border-line bg-white px-2">
          {(
            [
              { id: "friends", label: `Friends (${activeFriends.length})` },
              {
                id: "requests",
                label:
                  pendingUsers.length > 0
                    ? `Requests (${pendingUsers.length})`
                    : "Requests",
              },
              { id: "points", label: "Points & Privacy" },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex-1 py-3 text-[11.5px] font-extrabold transition-colors ${
                  active ? "text-[#6e2170]" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#6e2170]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 p-4">
          {resetToast && (
            <div className="rounded-2xl bg-ink px-3.5 py-2.5 text-xs font-bold text-white">
              Demo state reset to initial seed
            </div>
          )}

          {/* FRIENDS TAB */}
          {tab === "friends" && (
            <>
              <section className="rounded-[20px] bg-white p-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
                <h2 className="text-[12.5px] font-extrabold text-ink">
                  Your circle
                </h2>
                {activeFriends.length === 0 ? (
                  <p className="mt-2 text-xs text-muted">
                    No friends added yet. Search classmates below.
                  </p>
                ) : (
                  <div className="mt-2.5 divide-y divide-divider">
                    {activeFriends.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2.5 py-2.5 first:pt-1 last:pb-1"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            style={{ backgroundColor: u.avatarColor }}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white"
                          >
                            {u.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">
                              {u.name}
                            </p>
                            <p className="truncate text-[10.5px] text-muted">
                              {u.handle ?? `@${u.id}`} · {u.privacy}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFriend(u.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[10.5px] font-bold text-muted hover:text-rose-600"
                        >
                          <UserMinus className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-[20px] bg-white p-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
                <h2 className="text-[12.5px] font-extrabold text-ink">
                  Add VIT classmates
                </h2>
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
                  <Search className="h-4 w-4 text-muted" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name, @handle, branch..."
                    className="w-full bg-transparent text-[12.5px] text-ink outline-none placeholder:text-muted"
                  />
                </div>
                <div className="mt-2 divide-y divide-divider">
                  {suggestions.map((u) => {
                    const alreadySent = sentRequests.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-2.5 py-2.5 last:pb-1"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            style={{ backgroundColor: u.avatarColor }}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white"
                          >
                            {u.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">
                              {u.name}
                            </p>
                            <p className="truncate text-[10.5px] text-muted">
                              {u.branch ?? "VIT Vellore"} · {u.privacy}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={alreadySent}
                          onClick={() => sendFriendRequest(u.id)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-bold ${
                            alreadySent
                              ? "bg-surface text-muted"
                              : "bg-[#6e2170] text-white"
                          }`}
                        >
                          <UserPlus className="h-3 w-3" />
                          {alreadySent ? "Sent" : "Add"}
                        </button>
                      </div>
                    );
                  })}
                  {suggestions.length === 0 && (
                    <p className="py-3 text-center text-xs text-muted">
                      No matching classmates found.
                    </p>
                  )}
                </div>
              </section>
            </>
          )}

          {/* REQUESTS TAB */}
          {tab === "requests" && (
            <section className="rounded-[20px] bg-white p-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
              <h2 className="text-[12.5px] font-extrabold text-ink">
                Pending requests
              </h2>
              {pendingUsers.length === 0 ? (
                <p className="mt-3 py-4 text-center text-xs text-muted">
                  All caught up — no pending friend requests.
                </p>
              ) : (
                <div className="mt-2 divide-y divide-divider">
                  {pendingUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-2.5 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          style={{ backgroundColor: u.avatarColor }}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                        >
                          {u.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-ink">
                            {u.name}
                          </p>
                          <p className="truncate text-[10.5px] text-muted">
                            {u.handle ?? `@${u.id}`} · {u.branch ?? "VIT"}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriendRequest(u.id)}
                          aria-label={`Accept ${u.name}`}
                          className="inline-flex items-center gap-1 rounded-full bg-action-green px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriendRequest(u.id)}
                          aria-label={`Decline ${u.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* POINTS & PRIVACY TAB */}
          {tab === "points" && (
            <>
              <section
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                }}
                className="rounded-[20px] p-4 text-white shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                    Sifarish Points
                  </span>
                  <Coins className="h-5 w-5 text-[#fde047]" />
                </div>
                <p className="mt-1 text-[32px] font-black leading-none">
                  {balance}
                </p>
                <p className="mt-1 text-[11px] text-white/85">
                  Redeemable on Swiggy Dineout bookings
                </p>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[10.5px] font-bold text-white/90">
                    <span>Weekly rating cap</span>
                    <span>
                      {weekUsed}/{WEEKLY_RATING_CAP} used
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#fde047] transition-all"
                      style={{
                        width: `${Math.min(100, (weekUsed / WEEKLY_RATING_CAP) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-[20px] bg-white p-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
                <h2 className="text-[12.5px] font-extrabold text-ink">
                  Points ledger
                </h2>
                <div className="mt-2 divide-y divide-divider">
                  {pointsLedger.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 py-2.5 last:pb-1"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-ink">
                          {entry.restaurantName}
                        </p>
                        <p className="truncate text-[10.5px] text-muted">
                          {entry.reason}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[12.5px] font-black ${
                          entry.delta >= 0 ? "text-action-green" : "text-rose-600"
                        }`}
                      >
                        {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[20px] bg-white p-3.5 shadow-[0_2px_10px_rgba(2,6,12,0.04)]">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      mcpConnected
                        ? "bg-mint-soft text-action-green"
                        : "bg-swiggy-soft text-swiggy-orange"
                    }`}
                  >
                    <Link2 className="h-4.5 w-4.5" />
                  </span>
                  <div className="flex-1">
                    <h2 className="text-[12.5px] font-extrabold text-ink">
                      Swiggy Dineout MCP
                    </h2>
                    <p className="text-[11px] text-muted">
                      {mcpChecking
                        ? "Checking session..."
                        : mcpConnected
                          ? "Connected via OAuth 2.1 PKCE"
                          : "Using Vellore Dineout fixtures"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  {!mcpConnected ? (
                    <a
                      href="/api/auth/login?returnTo=/sifarish/profile?tab=points"
                      className="flex-1 rounded-xl bg-swiggy-orange py-2.5 text-center text-xs font-bold text-white"
                    >
                      Connect Swiggy
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface py-2.5 text-xs font-bold text-ink"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Disconnect
                    </button>
                  )}
                </div>
              </section>

              <button
                type="button"
                onClick={handleReset}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 text-xs font-bold text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset demo state
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SifarishProfilePage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading profile...</div>}>
      <SifarishProfileContent />
    </Suspense>
  );
}
