"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Loader2,
  LogOut,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/health";

interface AuthFormClientProps {
  configured: boolean;
  currentEmail: string | null;
  profile: UserProfile | null;
  nextPath: string;
}

export function AuthFormClient({
  configured,
  currentEmail,
  profile,
  nextPath,
}: AuthFormClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push(nextPath || "/");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || undefined,
            },
          },
        });
        if (error) throw error;

        if (data.session) {
          router.push(nextPath || "/");
          router.refresh();
        } else {
          setSuccessMsg(
            "Account created! If email confirmation is enabled on your Supabase project, check your inbox, then sign in."
          );
          setMode("signin");
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Authentication request failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    await supabase.auth.signOut();
    setLoading(false);
    router.refresh();
  }

  if (!configured) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base text-amber-900">
              Supabase Connection Pending Environment Keys
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
              Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
              <code>.env.local</code> (or Vercel project settings) and apply the
              SQL migrations in <code>supabase/migrations/</code> to activate
              Supabase Auth, Saved Study Library, and RLS-protected Admin
              Curation.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (currentEmail) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-medical-50 text-medical-700">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-700">
              Authenticated Session
            </span>
            <h2 className="text-lg font-extrabold text-navy-900">
              {profile?.full_name || currentEmail}
            </h2>
            <p className="text-xs text-slate-500">{currentEmail}</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs flex items-center justify-between">
          <span className="font-semibold text-slate-700">
            Database Role (<code>public.profiles</code>):
          </span>
          <span
            className={`rounded-full px-3 py-0.5 font-bold uppercase ${
              profile?.role === "admin"
                ? "bg-medical-100 text-medical-700"
                : "bg-slate-200 text-navy-900"
            }`}
          >
            {profile?.role ?? "viewer"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/saved"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 hover:border-medical-600 hover:text-medical-700 transition-colors"
          >
            <Bookmark className="h-4 w-4 text-medical-600" />
            Saved Study Library
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-medical-600 transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            Editorial Curation Studio
          </Link>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={loading}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
      <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setErrorMsg(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
            mode === "signin"
              ? "bg-white text-navy-900 shadow-xs"
              : "text-slate-600 hover:text-navy-900"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setErrorMsg(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
            mode === "signup"
              ? "bg-white text-navy-900 shadow-xs"
              : "text-slate-600 hover:text-navy-900"
          }`}
        >
          Create Account
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-medical-100 bg-medical-50 p-3 text-xs text-medical-700">
          <CheckCircle2 className="h-4 w-4 text-medical-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label
              htmlFor="fullName"
              className="block text-xs font-bold text-navy-900 mb-1"
            >
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-bold text-navy-900 mb-1"
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-bold text-navy-900 mb-1"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-medical-600 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-bold text-white hover:bg-medical-600 transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {mode === "signin"
              ? "Sign In with Supabase Auth"
              : "Create HealthTube Account"}
          </span>
        </button>
      </form>
    </div>
  );
}
