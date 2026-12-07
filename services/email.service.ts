import emailjs from "@emailjs/browser";
import type { ContactFormInput } from "@/lib/validation";

export class EmailService {
  async send(input: ContactFormInput): Promise<{ ok: boolean; message: string }> {
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    const toEmail = process.env.NEXT_PUBLIC_CONTACT_TO_EMAIL;

    if (serviceId && templateId && publicKey) {
      try {
        await emailjs.send(
          serviceId,
          templateId,
          {
            ...input,
            from_name: input.name,
            from_email: input.email,
            title: input.subject,
            to_name: "Prashant Ranjan",
            reply_to: input.email,
            to_email: toEmail,
          },
          { publicKey },
        );

        return {
          ok: true,
          message: "Thanks! Your message has been sent successfully.",
        };
      } catch (error) {
        const message =
          error && typeof error === "object" && "text" in error && typeof error.text === "string"
            ? error.text
            : "Email provider could not send your message. Please try again later.";
        return { ok: false, message };
      }
    }

    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const result = (await response.json().catch(() => null)) as { message?: string } | null;

    return {
      ok: response.ok,
      message: result?.message ?? (response.ok ? "Message sent successfully." : "Message could not be sent right now."),
    };
  }
}
