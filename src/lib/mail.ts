import nodemailer from "nodemailer";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMailConfig() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  const contactEmail = process.env.CONTACT_EMAIL || user;

  const isConfigured = Boolean(host && port && user && pass && from && contactEmail);
  return { host, port, user, pass, from, contactEmail, isConfigured };
}

export interface InquiryEmailPayload {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  projectDetails?: string;
  message: string;
  submittedAt: Date;
}

export async function sendInquiryEmails(
  payload: InquiryEmailPayload,
  rohitContactEmail?: string
): Promise<{
  emailNotificationStatus: "sent" | "failed" | "skipped";
  visitorAckStatus: "sent" | "failed" | "skipped";
}> {
  const cfg = getMailConfig();
  if (!cfg.isConfigured) {
    return {
      emailNotificationStatus: "skipped",
      visitorAckStatus: "skipped",
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  const adminRecipient = rohitContactEmail || cfg.contactEmail!;
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeType = escapeHtml(payload.projectType);
  const safeBudget = escapeHtml(payload.budget || "Not specified");
  const safeDetails = escapeHtml(payload.projectDetails || "None provided");
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br/>");
  const timestampStr = payload.submittedAt.toUTCString();

  let emailNotificationStatus: "sent" | "failed" = "failed";
  let visitorAckStatus: "sent" | "failed" = "failed";

  // 1. Admin Notification Email
  try {
    await transporter.sendMail({
      from: cfg.from,
      to: adminRecipient,
      replyTo: payload.email,
      subject: "New Portfolio Inquiry — Rohit",
      html: `
        <div style="background:#010408;color:#E7EDF3;font-family:Inter,Arial,sans-serif;padding:32px;border-radius:12px;">
          <div style="max-width:600px;margin:0 auto;background:#0E151D;border:1px solid rgba(149,172,192,0.18);border-radius:12px;padding:28px;">
            <p style="font-family:monospace;font-size:12px;letter-spacing:0.14em;color:#95ACC0;margin:0 0 8px;">ROHIT® STUDIO INQUIRY</p>
            <h1 style="font-size:22px;margin:0 0 20px;color:#E7EDF3;">New Project Inquiry Received</h1>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#748394;width:140px;">Visitor Name</td><td style="padding:8px 0;color:#E7EDF3;">${safeName}</td></tr>
              <tr><td style="padding:8px 0;color:#748394;">Visitor Email</td><td style="padding:8px 0;color:#95ACC0;">${safeEmail}</td></tr>
              <tr><td style="padding:8px 0;color:#748394;">Project Type</td><td style="padding:8px 0;color:#E7EDF3;">${safeType}</td></tr>
              <tr><td style="padding:8px 0;color:#748394;">Budget Range</td><td style="padding:8px 0;color:#E7EDF3;">${safeBudget}</td></tr>
              <tr><td style="padding:8px 0;color:#748394;">Project Details</td><td style="padding:8px 0;color:#A9B6C3;">${safeDetails}</td></tr>
              <tr><td style="padding:8px 0;color:#748394;">Submitted At</td><td style="padding:8px 0;color:#A9B6C3;">${timestampStr}</td></tr>
            </table>
            <div style="margin-top:20px;padding:16px;background:#131F2B;border-radius:10px;border:1px solid rgba(149,172,192,0.14);">
              <p style="margin:0 0 8px;font-size:12px;color:#95ACC0;text-transform:uppercase;letter-spacing:0.1em;">Message</p>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#E7EDF3;">${safeMessage}</p>
            </div>
          </div>
        </div>
      `,
    });
    emailNotificationStatus = "sent";
  } catch (err) {
    console.error("Failed to send admin inquiry notification email:", err);
    emailNotificationStatus = "failed";
  }

  // 2. Visitor Acknowledgement Email
  try {
    await transporter.sendMail({
      from: cfg.from,
      to: payload.email,
      replyTo: adminRecipient,
      subject: "Thanks for Reaching Out!",
      html: `
        <div style="background:#010408;color:#E7EDF3;font-family:Inter,Arial,sans-serif;padding:32px;border-radius:12px;">
          <div style="max-width:600px;margin:0 auto;background:#0E151D;border:1px solid rgba(149,172,192,0.18);border-radius:12px;padding:28px;">
            <p style="font-family:monospace;font-size:12px;letter-spacing:0.14em;color:#95ACC0;margin:0 0 8px;">ROHIT®</p>
            <h1 style="font-size:22px;margin:0 0 16px;color:#E7EDF3;">Thanks for reaching out, ${safeName}.</h1>
            <p style="font-size:14px;line-height:1.7;color:#A9B6C3;margin:0 0 16px;">
              Your project inquiry for <strong style="color:#E7EDF3;">${safeType}</strong> has been received. I will review your brief and get back to you shortly.
            </p>
            <div style="margin:20px 0;padding:16px;background:#131F2B;border-radius:10px;border:1px solid rgba(149,172,192,0.14);">
              <p style="margin:0 0 6px;font-size:12px;color:#95ACC0;text-transform:uppercase;letter-spacing:0.1em;">Direct Contact</p>
              <p style="margin:0;font-size:14px;color:#E7EDF3;">Email: ${escapeHtml(adminRecipient)}</p>
            </div>
            <p style="font-size:12px;color:#748394;margin:20px 0 0;">
              ROHIT® — Editing stories. Creating experiences.
            </p>
          </div>
        </div>
      `,
    });
    visitorAckStatus = "sent";
  } catch (err) {
    console.error("Failed to send visitor acknowledgement email:", err);
    visitorAckStatus = "failed";
  }

  return { emailNotificationStatus, visitorAckStatus };
}
