import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Inquiry } from "@/models/Inquiry";
import { Profile } from "@/models/Profile";
import { requireAdmin } from "@/lib/auth";
import { inquiryCreateSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendInquiryEmails } from "@/lib/mail";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (status && status !== "All") {
      filter.status = status;
    }

    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`inquiry:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many inquiries submitted. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot spam check
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: "Thank you for your inquiry.",
      });
    }

    // Fast-bot submission guard (< 1.5 seconds)
    if (
      typeof body?.submittedAtClient === "number" &&
      Date.now() - body.submittedAtClient < 1500
    ) {
      return NextResponse.json(
        { error: "Please take a moment before submitting your inquiry." },
        { status: 400 }
      );
    }

    const parsed = inquiryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your form inputs." },
        { status: 400 }
      );
    }

    await connectDB();

    // Duplicate submission protection within last 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const duplicate = await Inquiry.findOne({
      email: parsed.data.email.toLowerCase(),
      message: parsed.data.message,
      createdAt: { $gte: tenMinutesAgo },
    }).lean();

    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "This inquiry was already received recently. Rohit will get back to you soon.",
        },
        { status: 409 }
      );
    }

    const inquiry = await Inquiry.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      projectType: parsed.data.projectType,
      budget: parsed.data.budget || "",
      projectDetails: parsed.data.projectDetails || "",
      message: parsed.data.message,
      status: "New",
    });

    const profile = await Profile.findOne().select("contactEmail").lean();

    const mailStatus = await sendInquiryEmails(
      {
        name: inquiry.name,
        email: inquiry.email,
        projectType: inquiry.projectType,
        budget: inquiry.budget,
        projectDetails: inquiry.projectDetails,
        message: inquiry.message,
        submittedAt: inquiry.createdAt,
      },
      profile?.contactEmail || undefined
    );

    inquiry.emailNotificationStatus = mailStatus.emailNotificationStatus;
    inquiry.visitorAckStatus = mailStatus.visitorAckStatus;
    await inquiry.save();

    return NextResponse.json(
      {
        success: true,
        inquiryId: String(inquiry._id),
        emailNotificationStatus: mailStatus.emailNotificationStatus,
        visitorAckStatus: mailStatus.visitorAckStatus,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Unable to submit inquiry right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
