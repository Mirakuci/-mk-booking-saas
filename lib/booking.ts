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

export async function createReservation(data: ReservationInput) {
  const payload = {
    customer_name: data.name,
    customer_email: data.email,
    customer_phone: data.phone,
    service: data.service,
    booking_date: data.date,
    booking_time: data.time,
    note: data.note,
    status: "pending",
  };

  const { data: inserted, error } = await supabase
    .from("reservations")
    .insert([payload])
    .select();

  if (error) {
    console.error("Supabase insert error:", error);
    throw error;
  }

  return inserted;
}

export async function getBookedTimes(date: string) {
  const { data, error } = await supabase
    .from("reservations")
    .select("booking_time,status")
    .eq("booking_date", date)
    .in("status", ["pending", "confirmed"]);

  if (error) {
    console.error("Supabase select error:", error);
    throw error;
  }

  return (data ?? []).map((item) => item.booking_time);
}