"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  EyeOff,
  Link2,
  Lock,
  LogOut,
  RotateCcw,
  Users,
} from "lucide-react";
import { useSifarishStore } from "@/lib/store";
import { useHydrated } from "@/lib/useHydrated";

function SettingsContent() {
  const hydrated = useHydrated();
  const searchParams = useSearchParams();
  const authError = searchParams.get("authError");

  const {
    privacy,
    incognito,
    setPrivacy,
    setIncognito,
    resetDemo,
  } = useSifarishStore();

  const activePrivacy = hydrated ? privacy : "friends";
  const activeIncognito = hydrated ? incognito : false;

  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(true);
  const [resetToast, setResetToast] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/auth/status");
      const json = (await res.json()) as { connected?: boolean };
      setConnected(Boolean(json.connected));
    } catch {
      setConnected(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleDisconnect = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setConnected(false);
  };

  const handleReset = () => {
    resetDemo();
    setResetToast(true);
    setTimeout(() => setResetToast(false), 2000);
  };

  return (
    <main className="min-h-full bg-surface pb-10">
      <header className="border-b border-line bg-white px-4 py-4">
        <h1 className="text-xl font-extrabold text-ink">Settings</h1>
        <p className="text-xs text-muted">
          Control who sees your visits and connect Swiggy MCP
        </p>
      </header>

      <div className="space-y-4 p-4">
        {authError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            Swiggy OAuth error: {authError}
          </div>
        )}

        {resetToast && (
          <div className="rounded-2xl bg-ink px-3.5 py-2.5 text-xs font-bold text-white">
            Demo state reset to initial seed
          </div>
        )}

        {/* Incognito Switch */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
                <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  activeIncognito ? "bg-ink text-white" : "bg-surface text-ink"
                }`}
              >
                <EyeOff className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-ink">Incognito mode</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Hides all your visits from friends, overriding every other privacy setting.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={activeIncognito}
              aria-label="Toggle Incognito mode"
              onClick={() => setIncognito(!activeIncognito)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                activeIncognito ? "bg-ink" : "bg-[#d6d0ca]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  activeIncognito ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {activeIncognito && (
            <div className="mt-3 rounded-xl bg-ink px-3 py-2 text-xs font-semibold text-white">
              Incognito active — friends cannot see any of your ratings or visits.
            </div>
          )}
        </section>

        {/* Privacy Choice */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-extrabold text-ink">Default visit privacy</h2>
          <p className="mt-0.5 text-xs text-muted">
            Who can see restaurants you rate on Sifarish?
          </p>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={() => setPrivacy("friends")}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                activePrivacy === "friends"
                  ? "border-swiggy bg-swiggy-soft/50"
                  : "border-line bg-white"
              }`}
            >
              <Users className="h-4 w-4 shrink-0 text-swiggy" />
              <div className="flex-1">
                <p className="text-xs font-bold text-ink">Friends only</p>
                <p className="text-[11px] text-muted">
                  VIT friends see your shared star ratings
                </p>
              </div>
              {activePrivacy === "friends" && (
                <CheckCircle2 className="h-4 w-4 text-swiggy" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setPrivacy("private")}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                activePrivacy === "private"
                  ? "border-swiggy bg-swiggy-soft/50"
                  : "border-line bg-white"
              }`}
            >
              <Lock className="h-4 w-4 shrink-0 text-muted" />
              <div className="flex-1">
                <p className="text-xs font-bold text-ink">Private</p>
                <p className="text-[11px] text-muted">
                  Only you see your visits
                </p>
              </div>
              {activePrivacy === "private" && (
                <CheckCircle2 className="h-4 w-4 text-swiggy" />
              )}
            </button>
          </div>
        </section>

        {/* Swiggy MCP Connection */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  connected ? "bg-emerald-50 text-emerald-600" : "bg-swiggy-soft text-swiggy"
                }`}
              >
                <Link2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-ink">Swiggy Dineout MCP</h2>
                <p className="mt-0.5 text-xs text-muted">
                  {checking
                    ? "Checking session..."
                    : connected
                      ? "Connected via OAuth 2.1 PKCE"
                      : "Not connected — using Vellore fixtures"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            {!connected ? (
              <a
                href="/api/auth/login?returnTo=/settings"
                className="flex-1 rounded-xl bg-swiggy py-2.5 text-center text-xs font-bold text-white transition-colors hover:bg-swiggy-hover"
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

        {/* Reset */}
        <button
          type="button"
          onClick={handleReset}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 text-xs font-bold text-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset prototype state
        </button>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
