"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "../../../lib/auth";

const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL;
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(loginEmail: string, loginPassword: string) {
    setError("");
    try {
      await signIn(loginEmail, loginPassword);
      window.location.href = "/admin";
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Přihlášení se nezdařilo. Zkontrolujte údaje.",
      );
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    await handleLogin(email, password);
    setLoading(false);
  }

  async function handleDemoLogin() {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return;
    setDemoLoading(true);
    await handleLogin(DEMO_EMAIL, DEMO_PASSWORD);
    setDemoLoading(false);
  }

  const isLoading = loading || demoLoading;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(255,140,66,0.12),_transparent_24%),linear-gradient(180deg,_#f8f6f1_0%,_#f3efe8_100%)] px-4">
      <div className="w-full max-w-md">
        <div className="relative rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/60 to-transparent" />

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 font-bold text-white shadow-[0_14px_30px_rgba(249,115,22,0.35)]">
              MK
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Admin přihlášení
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Přihlaste se pro přístup ke správě rezervací
            </p>
          </div>

          {DEMO_EMAIL && DEMO_PASSWORD && (
            <div className="mb-6">
              <button
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50/50 px-6 text-base font-semibold text-orange-700 transition hover:border-orange-300 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {demoLoading && <Spinner />}
                {demoLoading
                  ? "Přihlašuji demo..."
                  : "Vyzkoušet demo přístup"}
              </button>
              <p className="mt-2 text-center text-xs text-slate-400">
                Vyzkoušejte admin panel bez registrace
              </p>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">nebo</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mkdigital.cz"
                required
                autoComplete="email"
                disabled={isLoading}
                className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Heslo
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Vaše heslo"
                required
                autoComplete="current-password"
                disabled={isLoading}
                className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:opacity-60"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="animate-fade-in rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 text-base font-semibold text-white shadow-[0_16px_35px_rgba(249,115,22,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(249,115,22,0.34)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Spinner />}
              {loading ? "Přihlašuji..." : "Přihlásit se"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-slate-500 transition hover:text-orange-600"
            >
              Zpět na hlavní stránku
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
