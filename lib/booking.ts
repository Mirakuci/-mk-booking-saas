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

  const result = await supabase.from("reservations").insert([payload]).select();

  if (result.error) {
    throw result.error;
  }

  return result.data;
}

export async function getBookedTimes(date: string) {
  const { data, error } = await supabase
    .from("reservations")
    .select("booking_time,status")
    .eq("booking_date", date)
    .in("status", ["pending", "confirmed"]);

  if (error) {
    throw error;
  }

  return (data ?? []).map((item) => item.booking_time);
}
