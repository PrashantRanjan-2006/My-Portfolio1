import { contactSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ message: "Please submit a valid message." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json({ message: "Please check the contact form fields and try again." }, { status: 400 });
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  if (!serviceId || !templateId || !publicKey) {
    return Response.json({ message: "Email service is not configured." }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          ...parsed.data,
          from_name: parsed.data.name,
          from_email: parsed.data.email,
          title: parsed.data.subject,
          to_name: "Prashant Ranjan",
          reply_to: parsed.data.email,
          to_email: process.env.CONTACT_TO_EMAIL,
        },
      }),
    });

    if (!response.ok) {
      return Response.json({ message: "Email provider could not send your message. Please try again later." }, { status: 502 });
    }

    return Response.json({ message: "Thanks! Your message has been sent successfully." });
  } catch {
    return Response.json({ message: "Unable to reach the email service. Please try again later." }, { status: 502 });
  }
}