"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createReservation, getBookedTimes } from "../lib/booking";

const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

const SERVICES = [
  "Úvodní konzultace",
  "Marketingová strategie",
  "Web development",
  "VIP konzultace",
];

function getTodayString() {
  return new Date().toISOString().split("T")[0];
}

const initialForm = {
  name: "",
  email: "",
  phone: "",
  service: SERVICES[0],
  date: "",
  time: "",
  note: "",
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

export default function Home() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);

  useEffect(() => {
    if (form.date) {
      getBookedTimes(form.date)
        .then(setBookedTimes)
        .catch(() => setBookedTimes([]));
    } else {
      setBookedTimes([]);
    }
  }, [form.date]);

  function updateField(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "date" ? { time: "" } : {}),
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      await createReservation(form);
      setSuccess(
        "Rezervace byla úspěšně vytvořena. Ozveme se vám s potvrzením termínu.",
      );
      setForm(initialForm);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Rezervaci se nepodařilo uložit. Zkuste to prosím znovu.",
      );
    } finally {
      setLoading(false);
    }
  }

  const availableSlots = TIME_SLOTS.filter(
    (slot) => !bookedTimes.includes(slot),
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_rgba(255,140,66,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.10),_transparent_24%),linear-gradient(180deg,_#f8f6f1_0%,_#f3efe8_100%)] pb-28 text-slate-900 sm:pb-8">
      <div className="relative mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.95),_transparent_70%)]" />

        <header className="mb-5 rounded-[24px] border border-white/60 bg-white/80 px-4 py-4 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:mb-8 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/" className="flex items-center gap-3 sm:gap-4">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 font-bold text-white shadow-[0_14px_30px_rgba(249,115,22,0.35)]">
                MK
                <div className="absolute inset-0 rounded-2xl bg-white/10" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                  MK Digital Studio
                </p>
                <p className="text-sm text-slate-500">
                  Moderní rezervační systém
                </p>
              </div>
            </Link>

            <nav className="hidden flex-wrap gap-3 sm:flex" aria-label="Hlavní navigace">
              <Link
                href="/admin"
                className="rounded-full border border-slate-200 bg-white/80 px-5 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
              >
                Admin
              </Link>
              <a
                href="#booking-form"
                className="rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(249,115,22,0.30)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(249,115,22,0.38)]"
              >
                Rezervovat termín
              </a>
            </nav>
          </div>
        </header>

        <section className="grid items-stretch gap-5 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8">
          <div className="relative rounded-[28px] border border-white/70 bg-white/75 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:p-8 lg:rounded-[36px] lg:p-12">
            <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-orange-200/30 blur-3xl sm:h-48 sm:w-48" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-32 w-32 rounded-full bg-sky-200/20 blur-3xl sm:h-40 sm:w-40" />

            <div className="relative">
              <div className="mb-5 flex flex-wrap items-center gap-3 sm:mb-6">
                <span className="rounded-full border border-orange-200 bg-orange-50/90 px-4 py-1.5 text-sm font-medium text-orange-700">
                  Premium booking experience
                </span>
                <span className="rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-sm text-slate-600">
                  UI + Admin + Database
                </span>
              </div>

              <h1 className="max-w-4xl text-4xl font-semibold leading-[0.98] tracking-[-0.03em] text-slate-950 sm:text-5xl lg:text-7xl">
                Rezervace, které působí stejně profesionálně jako tvoje služba
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:mt-7 sm:text-lg sm:leading-8">
                Moderní rezervační systém pro freelancery, konzultanty a služby.
                Čistý booking flow pro klienta, přehledný admin panel pro tebe a
                reálné napojení na databázi.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                <span className="rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm text-slate-700 shadow-sm">
                  Online rezervace
                </span>
                <span className="rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm text-slate-700 shadow-sm">
                  Admin
                </span>
                <span className="rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm text-slate-700 shadow-sm">
                  Supabase backend
                </span>
              </div>

              <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-[24px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1">
                  <p className="text-sm font-semibold text-orange-600">
                    1 / Přijetí
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Klient si vybere termín a odešle rezervaci během pár vteřin.
                  </p>
                </div>

                <div className="rounded-[24px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1">
                  <p className="text-sm font-semibold text-orange-600">
                    2 / Uložení
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Data se uloží do databáze a systém je připraven na další
                    správu.
                  </p>
                </div>

                <div className="rounded-[24px] border border-slate-200/80 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1">
                  <p className="text-sm font-semibold text-orange-600">
                    3 / Správa
                  </p>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    V admin panelu máš přehled o rezervacích i jejich stavech.
                  </p>
                </div>
              </div>

              <div className="mt-8 sm:hidden">
                <a
                  href="#booking-form"
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-base font-semibold text-white shadow-[0_16px_35px_rgba(249,115,22,0.28)] transition hover:-translate-y-0.5"
                >
                  Rezervovat termín
                </a>
              </div>
            </div>
          </div>

          <div
            id="booking-form"
            className="relative scroll-mt-6 rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-6 lg:rounded-[36px] lg:p-8"
          >
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/60 to-transparent" />
            <div className="pointer-events-none absolute right-6 top-6 h-24 w-24 rounded-full bg-orange-200/20 blur-2xl" />

            <div className="relative">
              <div className="mb-6">
                <p className="text-sm uppercase tracking-[0.24em] text-orange-700">
                  Online rezervace
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  Nová rezervace
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Vyplň formulář a odešli rezervaci během chvíle. Ukázka čistého
                  booking flow pro portfolio i reálné klientské použití.
                </p>
              </div>

              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[22px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-4 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Use case
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    Konzultace, služby, onboarding
                  </p>
                </div>

                <div className="rounded-[22px] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Výhoda
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    Přehledná rezervace bez chaosu
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="grid gap-5"
                noValidate
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="field-name"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Vaše jméno
                    </label>
                    <input
                      id="field-name"
                      name="name"
                      value={form.name}
                      onChange={updateField}
                      placeholder="Miroslav Kučera"
                      required
                      autoComplete="name"
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-email"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      E-mail
                    </label>
                    <input
                      id="field-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={updateField}
                      placeholder="mira@email.cz"
                      required
                      autoComplete="email"
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="field-phone"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Telefon
                    </label>
                    <input
                      id="field-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={updateField}
                      placeholder="+420 777 123 456"
                      autoComplete="tel"
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-service"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Typ služby
                    </label>
                    <select
                      id="field-service"
                      name="service"
                      value={form.service}
                      onChange={updateField}
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    >
                      {SERVICES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="field-date"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Datum
                    </label>
                    <input
                      id="field-date"
                      name="date"
                      type="date"
                      value={form.date}
                      onChange={updateField}
                      required
                      min={getTodayString()}
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-time"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Čas
                      {form.date && (
                        <span className="ml-2 font-normal text-slate-400">
                          ({availableSlots.length} volných)
                        </span>
                      )}
                    </label>
                    <select
                      id="field-time"
                      name="time"
                      value={form.time}
                      onChange={updateField}
                      required
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    >
                      <option value="">Vyberte čas</option>
                      {TIME_SLOTS.map((slot) => {
                        const isBooked = bookedTimes.includes(slot);
                        return (
                          <option key={slot} value={slot} disabled={isBooked}>
                            {slot}
                            {isBooked ? " (obsazeno)" : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="field-note"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Poznámka{" "}
                    <span className="text-slate-400">(nepovinné)</span>
                  </label>
                  <textarea
                    id="field-note"
                    name="note"
                    value={form.note}
                    onChange={updateField}
                    rows={4}
                    placeholder="Např. preferuji online schůzku nebo chci řešit konkrétní téma."
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-slate-900 shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                  />
                </div>

                {success && (
                  <div
                    role="status"
                    className="animate-fade-in rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-700 shadow-sm"
                  >
                    {success}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="animate-fade-in rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 shadow-sm"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 text-base font-semibold text-white shadow-[0_16px_35px_rgba(249,115,22,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(249,115,22,0.34)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading && <Spinner />}
                  {loading ? "Ukládám rezervaci..." : "Rezervovat termín"}
                </button>
              </form>
            </div>
          </div>
        </section>

        <footer className="mt-5 rounded-[24px] border border-white/70 bg-white/75 px-4 py-4 text-sm text-slate-500 shadow-[0_12px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:mt-8 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>MK Digital Studio — moderní rezervační systém</p>
            <p>Next.js · Supabase · Tailwind CSS · Vercel</p>
          </div>
        </footer>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-white/70 bg-white/90 px-4 py-3 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-7xl gap-3">
          <Link
            href="/admin"
            className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-medium text-slate-700 shadow-sm"
          >
            Admin
          </Link>
          <a
            href="#booking-form"
            className="flex-[1.3] rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-center text-sm font-semibold text-white shadow-[0_14px_30px_rgba(249,115,22,0.30)]"
          >
            Rezervovat termín
          </a>
        </div>
      </div>
    </main>
  );
}
