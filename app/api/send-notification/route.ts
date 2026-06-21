import { NextResponse } from "next/server";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "E-mail notifikace nejsou nakonfigurovány." }, { status: 200 });
  }

  const resend = new Resend(apiKey);
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";

  try {
    const body = await request.json();
    const { name, email, phone, service, date, time, note } = body;

    if (!name || !email || !service || !date || !time) {
      return NextResponse.json(
        { error: "Chybí povinné údaje." },
        { status: 400 },
      );
    }

    const formattedDate = new Date(date).toLocaleDateString("cs-CZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    await resend.emails.send({
      from: "MK Booking <onboarding@resend.dev>",
      to: adminEmail,
      subject: `Nová rezervace — ${name} (${formattedDate}, ${time})`,
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 0;">
          <div style="background: linear-gradient(135deg, #f97316, #f59e0b); padding: 24px 28px; border-radius: 16px 16px 0 0;">
            <h1 style="color: #fff; font-size: 20px; margin: 0;">Nová rezervace</h1>
            <p style="color: rgba(255,255,255,0.85); font-size: 14px; margin: 8px 0 0;">MK Digital Studio — Rezervační systém</p>
          </div>

          <div style="background: #fff; border: 1px solid #e2e8f0; border-top: none; padding: 28px; border-radius: 0 0 16px 16px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; width: 100px;">Jméno</td>
                <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">E-mail</td>
                <td style="padding: 10px 0; color: #0f172a;"><a href="mailto:${email}" style="color: #f97316; text-decoration: none;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Telefon</td>
                <td style="padding: 10px 0; color: #0f172a;">${phone || "Neuveden"}</td>
              </tr>
              <tr style="border-top: 1px solid #f1f5f9;">
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Služba</td>
                <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${service}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Datum</td>
                <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${formattedDate}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Čas</td>
                <td style="padding: 10px 0; color: #0f172a; font-weight: 500;">${time}</td>
              </tr>
              ${
                note
                  ? `<tr style="border-top: 1px solid #f1f5f9;">
                <td style="padding: 10px 0; color: #64748b; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; vertical-align: top;">Poznámka</td>
                <td style="padding: 10px 0; color: #475569; line-height: 1.6;">${note}</td>
              </tr>`
                  : ""
              }
            </table>

            <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/admin"
                 style="display: inline-block; background: linear-gradient(135deg, #f97316, #f59e0b); color: #fff; padding: 12px 28px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 14px;">
                Otevřít admin panel
              </a>
            </div>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Nepodařilo se odeslat notifikaci." },
      { status: 500 },
    );
  }
}
