import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadVerifySchema } from "@/lib/validators";
import { verifyImageKitFile } from "@/lib/imagekit";

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = uploadVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid asset verification request.",
        },
        { status: 400 }
      );
    }

    const verified = await verifyImageKitFile(
      parsed.data.fileId,
      parsed.data.resourceType
    );

    return NextResponse.json({ asset: verified });
  } catch (err) {
    console.error("ImageKit verify error:", err);
    return NextResponse.json(
      { error: "Failed to verify uploaded ImageKit media asset." },
      { status: 500 }
    );
  }
}
