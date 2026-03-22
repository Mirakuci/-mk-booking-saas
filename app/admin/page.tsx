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

export default function AdminPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");

  async function loadReservations() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("reservations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("LOAD ERROR:", error);
      setError("Nepodařilo se načíst rezervace.");
      setLoading(false);
      return;
    }

    setReservations(data || []);
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase
      .from("reservations")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("STATUS UPDATE ERROR:", error);
      alert("Chyba při změně statusu.");
      return;
    }

    await loadReservations();
  }

  useEffect(() => {
    loadReservations();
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
    <main className="min-h-screen bg-[#f6f1e8] text-slate-900">
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="mb-8 overflow-hidden rounded-[36px] border border-black/5 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="px-8 py-10 md:px-12 md:py-12">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-[#c97b47]/20 bg-[#fff4ec] px-4 py-1 text-sm font-medium text-[#a85f31]">
                  Reservation overview
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-sm text-slate-600">
                  Admin dashboard
                </span>
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 md:text-6xl">
                Správa rezervací na jednom přehledném místě
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Sleduj nové rezervace, měň jejich status a měj okamžitý přehled o
                tom, co čeká na potvrzení a co je už hotové.
              </p>
            </div>

            <div className="border-t border-slate-200 bg-[#fbf7f2] px-8 py-10 md:px-10 lg:border-l lg:border-t-0">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[28px] border border-[#d9c8b8] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Celkem
                  </p>
                  <p className="mt-3 text-4xl font-semibold text-slate-900">
                    {stats.total}
                  </p>
                </div>

                <div className="rounded-[28px] border border-[#d9c8b8] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Pending
                  </p>
                  <p className="mt-3 text-4xl font-semibold text-amber-600">
                    {stats.pending}
                  </p>
                </div>

                <div className="rounded-[28px] border border-[#d9c8b8] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Confirmed
                  </p>
                  <p className="mt-3 text-4xl font-semibold text-emerald-600">
                    {stats.confirmed}
                  </p>
                </div>

                <div className="rounded-[28px] border border-[#d9c8b8] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Cancelled
                  </p>
                  <p className="mt-3 text-4xl font-semibold text-rose-600">
                    {stats.cancelled}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-3">
            {(["all", "pending", "confirmed", "cancelled"] as FilterStatus[]).map(
              (filter) => {
                const active = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[#c97b47] text-white"
                        : "border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {filter === "all" ? "Vše" : filter}
                  </button>
                );
              }
            )}
          </div>

          <button
            onClick={loadReservations}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700"
          >
            Obnovit data
          </button>
        </div>

        {loading ? (
          <div className="rounded-[30px] border border-black/5 bg-white p-6 text-slate-600">
            Načítám rezervace...
          </div>
        ) : error ? (
          <div className="rounded-[30px] border border-red-200 bg-red-50 p-6 text-red-700">
            {error}
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="rounded-[30px] border border-black/5 bg-white p-6 text-slate-600">
            Pro tento filtr tu zatím nejsou žádné rezervace.
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredReservations.map((r) => (
              <div
                key={r.id}
                className="rounded-[30px] border border-black/5 bg-white p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-2xl font-semibold text-slate-900">
                        {r.customer_name}
                      </h2>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          r.status === "confirmed"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : r.status === "cancelled"
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">{r.customer_email}</p>
                    <p className="text-sm text-slate-500">
                      {r.customer_phone || "Telefon neuveden"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => updateStatus(r.id, "confirmed")}
                      className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
                    >
                      Potvrdit
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "pending")}
                      className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-medium text-white"
                    >
                      Pending
                    </button>

                    <button
                      onClick={() => updateStatus(r.id, "cancelled")}
                      className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-medium text-white"
                    >
                      Zrušit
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
                    <p className="mt-2 font-medium text-slate-900">{r.booking_date}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] p-4">
                    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">
                      Čas
                    </p>
                    <p className="mt-2 font-medium text-slate-900">{r.booking_time}</p>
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
                  <p className="mt-2 leading-7 text-slate-700">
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