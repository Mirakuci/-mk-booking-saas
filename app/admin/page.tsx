"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  type Reservation,
  getReservations,
  updateReservationStatus,
  formatDate,
  formatDateTime,
} from "../../lib/booking";
import { getSession, signOut } from "../../lib/auth";
import { supabase } from "../../lib/supabase";

type FilterStatus = "all" | "pending" | "confirmed" | "cancelled";

const FILTERS: FilterStatus[] = ["all", "pending", "confirmed", "cancelled"];

const STATUS_BADGE: Record<string, string> = {
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
};

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Potvrzeno",
  cancelled: "Zrušeno",
  pending: "Čeká",
};

const FILTER_LABEL: Record<FilterStatus, string> = {
  all: "Vše",
  pending: "Čeká",
  confirmed: "Potvrzené",
  cancelled: "Zrušené",
};

function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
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

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    getSession().then((session) => {
      if (session) {
        setAuthenticated(true);
        setUserEmail(session.user.email ?? "");
      } else {
        router.replace("/admin/login");
      }
      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthenticated(false);
        router.replace("/admin/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  async function handleSignOut() {
    await signOut();
    router.replace("/admin/login");
  }

  const loadReservations = useCallback(
    async (showRefreshState = false) => {
      if (showRefreshState) setRefreshing(true);
      if (reservations.length === 0) setLoading(true);
      setError("");

      try {
        const data = await getReservations();
        setReservations(data);
      } catch {
        setError("Nepodařilo se načíst rezervace.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [reservations.length],
  );

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setStatusError("");

    try {
      await updateReservationStatus(id, status);
      await loadReservations();
    } catch {
      setStatusError("Chyba při změně statusu. Zkuste to znovu.");
    } finally {
      setUpdatingId(null);
    }
  }

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const filteredReservations = useMemo(() => {
    if (activeFilter === "all") return reservations;
    return reservations.filter((item) => item.status === activeFilter);
  }, [reservations, activeFilter]);

  const stats = useMemo(
    () => ({
      total: reservations.length,
      pending: reservations.filter((r) => r.status === "pending").length,
      confirmed: reservations.filter((r) => r.status === "confirmed").length,
      cancelled: reservations.filter((r) => r.status === "cancelled").length,
    }),
    [reservations],
  );

  if (checkingAuth || !authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(255,140,66,0.12),_transparent_24%),linear-gradient(180deg,_#f8f6f1_0%,_#f3efe8_100%)]">
        <div className="flex items-center gap-3 text-slate-500">
          <Spinner className="text-orange-500" />
          Ověřuji přihlášení...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_rgba(255,140,66,0.12),_transparent_24%),linear-gradient(180deg,_#f8f6f1_0%,_#f3efe8_100%)] pb-24 text-slate-900 sm:pb-8">
      <section className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-5 overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:mb-8 lg:rounded-[36px]">
          <div className="grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="px-5 py-7 sm:px-8 sm:py-10 md:px-10 md:py-12 lg:px-12">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-sm font-medium text-orange-700">
                  Přehled rezervací
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-600">
                  Admin panel
                </span>
                <span className="ml-auto hidden items-center gap-2 text-sm text-slate-500 sm:flex">
                  {userEmail}
                  <button
                    onClick={handleSignOut}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                  >
                    Odhlásit
                  </button>
                </span>
              </div>

              <h1 className="max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-6xl">
                Správa rezervací na jednom přehledném místě
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 lg:mt-5 lg:text-lg">
                Sleduj nové rezervace, měň jejich status a měj okamžitý přehled
                o tom, co čeká na potvrzení a co je už vyřešené.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300"
                >
                  Zpět na booking
                </Link>
                <button
                  onClick={() => loadReservations(true)}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(249,115,22,0.25)] transition hover:-translate-y-0.5 disabled:opacity-60"
                  disabled={refreshing}
                >
                  {refreshing && <Spinner />}
                  {refreshing ? "Obnovuji..." : "Obnovit data"}
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200/80 bg-[#fbf7f2] px-5 py-6 sm:px-8 sm:py-8 md:px-10 lg:border-l lg:border-t-0">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-[24px] border border-[#e7d8ca] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Celkem
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">
                    {stats.total}
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#e7d8ca] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Čeká
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-amber-600 sm:text-4xl">
                    {stats.pending}
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#e7d8ca] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Potvrzené
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-emerald-600 sm:text-4xl">
                    {stats.confirmed}
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#e7d8ca] bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Zrušené
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-rose-600 sm:text-4xl">
                    {stats.cancelled}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-4 lg:mb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2 sm:gap-3" role="tablist" aria-label="Filtr statusu">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  activeFilter === filter
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_10px_25px_rgba(249,115,22,0.22)]"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                {FILTER_LABEL[filter]}
              </button>
            ))}
          </div>

          <p className="text-sm text-slate-500">
            Zobrazeno:{" "}
            <span className="font-medium text-slate-700">
              {filteredReservations.length}
            </span>
          </p>
        </div>

        {statusError && (
          <div
            role="alert"
            className="animate-fade-in mb-5 rounded-[28px] border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm"
          >
            {statusError}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 rounded-[28px] border border-white/70 bg-white/80 p-6 text-slate-600 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            <Spinner className="text-orange-500" />
            Načítám rezervace...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[28px] border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm"
          >
            {error}
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 text-center text-slate-500 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            Pro tento filtr tu zatím nejsou žádné rezervace.
          </div>
        ) : (
          <div className="grid gap-5" role="tabpanel">
            {filteredReservations.map((r) => (
              <article
                key={r.id}
                className="animate-fade-in rounded-[28px] border border-white/70 bg-white/85 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-6"
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold text-slate-950 sm:text-2xl">
                        {r.customer_name}
                      </h2>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          STATUS_BADGE[r.status] ?? STATUS_BADGE.pending
                        }`}
                      >
                        {STATUS_LABEL[r.status] ?? r.status}
                      </span>
                    </div>

                    <div className="mt-2 space-y-0.5">
                      <p className="break-all text-sm text-slate-500">
                        {r.customer_email}
                      </p>
                      <p className="text-sm text-slate-500">
                        {r.customer_phone || "Telefon neuveden"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3 xl:min-w-[360px]">
                    <button
                      onClick={() => updateStatus(r.id, "confirmed")}
                      disabled={updatingId === r.id || r.status === "confirmed"}
                      className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm"
                    >
                      {updatingId === r.id ? (
                        <Spinner className="mx-auto" />
                      ) : (
                        "Potvrdit"
                      )}
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "pending")}
                      disabled={updatingId === r.id || r.status === "pending"}
                      className="rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm"
                    >
                      {updatingId === r.id ? (
                        <Spinner className="mx-auto" />
                      ) : (
                        "Čeká"
                      )}
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "cancelled")}
                      disabled={updatingId === r.id || r.status === "cancelled"}
                      className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm"
                    >
                      {updatingId === r.id ? (
                        <Spinner className="mx-auto" />
                      ) : (
                        "Zrušit"
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Služba
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {r.service}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Datum
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {formatDate(r.booking_date)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Čas
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {r.booking_time}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Vytvořeno
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {formatDateTime(r.created_at)}
                    </p>
                  </div>
                </div>

                {r.note && (
                  <div className="mt-3 rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Poznámka
                    </p>
                    <p className="mt-2 whitespace-pre-line leading-7 text-slate-700">
                      {r.note}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-white/70 bg-white/90 px-4 py-3 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:hidden"
        aria-label="Mobilní navigace"
      >
        <div className="mx-auto flex max-w-7xl gap-2">
          <Link
            href="/"
            className="flex-1 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center text-sm font-medium text-slate-700 shadow-sm"
          >
            Booking
          </Link>
          <button
            onClick={() => loadReservations(true)}
            disabled={refreshing}
            className="flex flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(249,115,22,0.30)] disabled:opacity-60"
          >
            {refreshing && <Spinner />}
            {refreshing ? "..." : "Obnovit"}
          </button>
          <button
            onClick={handleSignOut}
            className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center text-sm font-medium text-slate-600 shadow-sm"
          >
            Odhlásit
          </button>
        </div>
      </nav>
    </main>
  );
}
