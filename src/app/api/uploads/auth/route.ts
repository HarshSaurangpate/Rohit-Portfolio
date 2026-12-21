import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadAuthSchema } from "@/lib/validators";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  generateImageKitUploadAuth,
  getMaxFileSizeBytes,
} from "@/lib/imagekit";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(
      `upload-auth:${session.sub}:${ip}`,
      30,
      10 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Upload rate limit reached. Try again in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = uploadAuthSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid upload request." },
        { status: 400 }
      );
    }

    const { resourceType, fileSize, mimeType } = parsed.data;
    const allowedMimes =
      resourceType === "video"
        ? ALLOWED_VIDEO_MIME_TYPES
        : ALLOWED_IMAGE_MIME_TYPES;

    if (!allowedMimes.includes(mimeType.toLowerCase())) {
      return NextResponse.json(
        { error: `Unsupported ${resourceType} format: ${mimeType}` },
        { status: 400 }
      );
    }

    const maxBytes = getMaxFileSizeBytes(resourceType);
    if (fileSize > maxBytes) {
      const maxMb = Math.round(maxBytes / (1024 * 1024));
      return NextResponse.json(
        {
          error: `File exceeds the configured ImageKit ${resourceType} limit (${maxMb} MB).`,
        },
        { status: 400 }
      );
    }

    const auth = generateImageKitUploadAuth(resourceType);
    return NextResponse.json(auth);
  } catch (err) {
    console.error("ImageKit upload auth error:", err);
    return NextResponse.json(
      { error: "Failed to generate ImageKit upload authentication." },
      { status: 500 }
    );
  }
}
