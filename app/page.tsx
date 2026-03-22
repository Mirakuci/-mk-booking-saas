"use client";

import { useEffect, useMemo, useState } from "react";
import { createReservation, getBookedTimes } from "../lib/booking";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

export default function Home() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Úvodní konzultace",
    date: "",
    time: "",
    note: "",
  });

  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);

  function updateField(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "date" ? { time: "" } : {}),
    }));
  }

  useEffect(() => {
    async function loadBookedTimes() {
      if (!form.date) {
        setBookedTimes([]);
        return;
      }

      setSlotsLoading(true);

      try {
        const times = await getBookedTimes(form.date);
        setBookedTimes(times);
      } catch (err) {
        console.error("LOAD BOOKED TIMES ERROR:", err);
        setBookedTimes([]);
      } finally {
        setSlotsLoading(false);
      }
    }

    loadBookedTimes();
  }, [form.date]);

  const availableSlots = useMemo(() => {
    return TIME_SLOTS.map((slot) => ({
      time: slot,
      booked: bookedTimes.includes(slot),
    }));
  }, [bookedTimes]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    if (!form.time) {
      setError("Vyber prosím volný čas rezervace.");
      setLoading(false);
      return;
    }

    try {
      await createReservation({
        name: form.name,
        email: form.email,
        phone: form.phone,
        service: form.service,
        date: form.date,
        time: form.time,
        note: form.note,
      });

      setSuccess("Rezervace byla úspěšně uložena.");
      setForm({
        name: "",
        email: "",
        phone: "",
        service: "Úvodní konzultace",
        date: "",
        time: "",
        note: "",
      });
      setBookedTimes([]);
    } catch (err) {
      console.error("BOOKING ERROR:", err);
      setError("Nepodařilo se uložit rezervaci.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f1e8] text-slate-900">
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="overflow-hidden rounded-[36px] border border-black/5 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
            <div className="px-8 py-10 md:px-12 md:py-14">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-[#c97b47]/20 bg-[#fff4ec] px-4 py-1 text-sm font-medium text-[#a85f31]">
                  Premium booking experience
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-sm text-slate-600">
                  MK Booking SaaS
                </span>
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 md:text-6xl">
                Rezervace, které působí stejně profesionálně jako tvoje služba
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                Elegantní online objednání pro klienty, přehledná správa pro tebe.
                Moderní booking flow, který můžeš použít pro konzultace, služby i
                klientské schůzky.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-slate-200 bg-[#fcfaf7] p-5">
                  <p className="text-sm font-medium text-[#a85f31]">1 / Přijetí</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Klient si vybere službu, datum a klikne jen na volný čas.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-[#fcfaf7] p-5">
                  <p className="text-sm font-medium text-[#a85f31]">2 / Přehled</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Rezervace se uloží do systému a objeví se v admin panelu.
                  </p>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-[#fcfaf7] p-5">
                  <p className="text-sm font-medium text-[#a85f31]">3 / Kontrola</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Obsazené termíny se automaticky blokují.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-[#fbf7f2] px-8 py-10 md:px-10 lg:border-l lg:border-t-0">
              <div className="rounded-[32px] border border-[#d9c8b8] bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)]">
                <p className="text-sm uppercase tracking-[0.2em] text-[#a85f31]">
                  Online rezervace
                </p>
                <h2 className="mt-3 text-3xl font-semibold text-slate-900">
                  Nová rezervace
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Čistý a důvěryhodný formulář s blokací obsazených časů.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#f7f1ea] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Use case
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      Konzultace, služby, onboarding
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f7f1ea] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Výhoda
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      Volné a obsazené sloty přehledně
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Jméno a příjmení
                      </label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={updateField}
                        required
                        placeholder="Miroslav Kučera"
                        className="h-14 w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        E-mail
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={updateField}
                        required
                        placeholder="mira@email.cz"
                        className="h-14 w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Telefon
                      </label>
                      <input
                        name="phone"
                        value={form.phone}
                        onChange={updateField}
                        placeholder="+420 777 123 456"
                        className="h-14 w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Služba
                      </label>
                      <select
                        name="service"
                        value={form.service}
                        onChange={updateField}
                        className="h-14 w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                      >
                        <option>Úvodní konzultace</option>
                        <option>Strategie & audit</option>
                        <option>VIP workshop</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Datum
                    </label>
                    <input
                      name="date"
                      type="date"
                      value={form.date}
                      onChange={updateField}
                      required
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="block text-sm font-medium text-slate-700">
                        Dostupné časy
                      </label>
                      {slotsLoading ? (
                        <span className="text-sm text-slate-500">Načítám sloty…</span>
                      ) : null}
                    </div>

                    {!form.date ? (
                      <div className="rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 py-4 text-sm text-slate-500">
                        Nejdřív vyber datum.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {availableSlots.map((slot) => {
                          const active = form.time === slot.time;

                          return (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={slot.booked}
                              onClick={() =>
                                setForm((prev) => ({ ...prev, time: slot.time }))
                              }
                              className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                                slot.booked
                                  ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                                  : active
                                  ? "border-[#c97b47] bg-[#c97b47] text-white"
                                  : "border-slate-200 bg-[#fcfaf7] text-slate-800 hover:border-[#c97b47] hover:bg-white"
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Poznámka
                    </label>
                    <textarea
                      name="note"
                      value={form.note}
                      onChange={updateField}
                      rows={4}
                      placeholder="Co chceš řešit?"
                      className="w-full rounded-2xl border border-slate-200 bg-[#fcfaf7] px-4 py-4 text-slate-900 outline-none transition focus:border-[#c97b47] focus:bg-white"
                    />
                  </div>

                  {success ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-700">
                      {success}
                    </div>
                  ) : null}

                  {error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-red-700">
                      {error}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 h-14 rounded-2xl bg-[#c97b47] px-6 text-base font-medium text-white transition hover:bg-[#b56d3d] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Ukládám..." : "Vytvořit rezervaci"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}