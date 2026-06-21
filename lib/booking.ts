import { supabase } from "./supabase";

type ReservationInput = {
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  time: string;
  note: string;
};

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

export type { ReservationInput, Reservation };

export async function createReservation(data: ReservationInput) {
  const { data: inserted, error } = await supabase
    .from("reservations")
    .insert([
      {
        customer_name: data.name,
        customer_email: data.email,
        customer_phone: data.phone,
        service: data.service,
        booking_date: data.date,
        booking_time: data.time,
        note: data.note,
        status: "pending",
      },
    ])
    .select();

  if (error) throw new Error(error.message);

  sendNotificationEmail(data).catch(() => {});

  return inserted;
}

async function sendNotificationEmail(data: ReservationInput) {
  await fetch("/api/send-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function getBookedTimes(date: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("reservations")
    .select("booking_time")
    .eq("booking_date", date)
    .in("status", ["pending", "confirmed"]);

  if (error) throw new Error(error.message);
  return (data ?? []).map((item) => item.booking_time);
}

export async function getReservations(): Promise<Reservation[]> {
  const { data, error } = await supabase
    .from("reservations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateReservationStatus(
  id: string,
  status: string,
): Promise<void> {
  const { error } = await supabase
    .from("reservations")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("cs-CZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("cs-CZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
