"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type Reservation = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  service: string;
  booking_date: string;
  booking_time: string;
  note: string;
  status: string;
  created_at: string;
};

type FilterStatus = "all" | "pending" | "confirmed" | "cancelled";

const FILTERS: FilterStatus[] = ["all", "pending", "confirmed", "cancelled"];

function getStatusBadge(status: string) {
  if (status === "confirmed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "cancelled") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }

  return "border-amber-200 bg-amber-50 text-amber-700";
}

function getStatusLabel(status: string) {
  if (status === "confirmed") return "Potvrzeno";
  if (status === "cancelled") return "Zrušeno";
  if (status === "pending") return "Čeká";
  return status;
}

function getFilterLabel(filter: FilterStatus) {
  if (filter === "all") return "Vše";
  if (filter === "pending") return "Čeká";
  if (filter === "confirmed") return "Potvrzené";
  if (filter === "cancelled") return "Zrušené";
  return filter;
}

export default function AdminPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadReservations(showRefreshState = false) {
    if (showRefreshState) setRefreshing(true);
    setLoading((prev) => (reservations.length === 0 ? true : prev));
    setError("");

    const { data, error } = await supabase
      .from("reservations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("LOAD ERROR:", error);
      setError("Nepodařilo se načíst rezervace.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    setReservations(data || []);
    setLoading(false);
    setRefreshing(false);
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);

    const { error } = await supabase
      .from("reservations")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("STATUS UPDATE ERROR:", error);
      alert("Chyba při změně statusu.");
      setUpdatingId(null);
      return;
    }

    await loadReservations();
    setUpdatingId(null);
  }

  useEffect(() => {
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredReservations = useMemo(() => {
    if (activeFilter === "all") return reservations;
    return reservations.filter((item) => item.status === activeFilter);
  }, [reservations, activeFilter]);

  const stats = useMemo(() => {
    return {
      total: reservations.length,
      pending: reservations.filter((r) => r.status === "pending").length,
      confirmed: reservations.filter((r) => r.status === "confirmed").length,
      cancelled: reservations.filter((r) => r.status === "cancelled").length,
    };
  }, [reservations]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_rgba(255,140,66,0.12),_transparent_24%),linear-gradient(180deg,_#f8f6f1_0%,_#f3efe8_100%)] text-slate-900">
      <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-5 rounded-[28px] border border-white/70 bg-white/80 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:mb-8 lg:rounded-[36px]">
          <div className="grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="px-5 py-7 sm:px-8 sm:py-10 md:px-10 md:py-12 lg:px-12">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-sm font-medium text-orange-700">
                  Reservation overview
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-600">
                  Admin dashboard
                </span>
              </div>

              <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-6xl">
                Správa rezervací na jednom přehledném místě
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 lg:mt-5 lg:text-lg">
                Sleduj nové rezervace, měň jejich status a měj okamžitý přehled o
                tom, co čeká na potvrzení a co je už vyřešené.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/"
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300"
                >
                  Zpět na booking
                </a>
                <button
                  onClick={() => loadReservations(true)}
                  className="rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(249,115,22,0.25)] transition hover:-translate-y-0.5 disabled:opacity-60"
                  disabled={refreshing}
                >
                  {refreshing ? "Obnovuji..." : "Obnovit data"}
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200/80 bg-[#fbf7f2] px-5 py-6 sm:px-8 sm:py-8 md:px-10 lg:border-l lg:border-t-0">
              <div className="grid gap-4 sm:grid-cols-2">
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
          <div className="flex flex-wrap gap-3">
            {FILTERS.map((filter) => {
              const active = activeFilter === filter;

              return (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_10px_25px_rgba(249,115,22,0.22)]"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {getFilterLabel(filter)}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-slate-500">
            Zobrazeno:{" "}
            <span className="font-medium text-slate-700">
              {filteredReservations.length}
            </span>
          </p>
        </div>

        {loading ? (
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 text-slate-600 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            Načítám rezervace...
          </div>
        ) : error ? (
          <div className="rounded-[28px] border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm">
            {error}
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 text-slate-600 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            Pro tento filtr tu zatím nejsou žádné rezervace.
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredReservations.map((r) => (
              <div
                key={r.id}
                className="rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-6"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-semibold text-slate-950 sm:text-2xl">
                        {r.customer_name}
                      </h2>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusBadge(
                          r.status
                        )}`}
                      >
                        {getStatusLabel(r.status)}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1">
                      <p className="break-all text-sm text-slate-500">
                        {r.customer_email}
                      </p>
                      <p className="text-sm text-slate-500">
                        {r.customer_phone || "Telefon neuveden"}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[360px]">
                    <button
                      onClick={() => updateStatus(r.id, "confirmed")}
                      disabled={updatingId === r.id}
                      className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === r.id ? "Ukládám..." : "Potvrdit"}
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "pending")}
                      disabled={updatingId === r.id}
                      className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === r.id ? "Ukládám..." : "Vrátit na čeká"}
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "cancelled")}
                      disabled={updatingId === r.id}
                      className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === r.id ? "Ukládám..." : "Zrušit"}
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Služba
                    </p>
                    <p className="mt-2 font-medium text-slate-900">{r.service}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Datum
                    </p>
                    <p className="mt-2 font-medium text-slate-900">
                      {r.booking_date}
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
                      {new Date(r.created_at).toLocaleString("cs-CZ")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                  <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                    Poznámka
                  </p>
                  <p className="mt-2 whitespace-pre-line leading-7 text-slate-700">
                    {r.note || "Bez poznámky"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}