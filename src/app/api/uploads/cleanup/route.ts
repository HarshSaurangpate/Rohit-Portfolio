import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadCleanupSchema } from "@/lib/validators";
import { deleteImageKitFile } from "@/lib/imagekit";

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = uploadCleanupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cleanup payload." },
        { status: 400 }
      );
    }

    const deleted = await deleteImageKitFile(parsed.data.fileId);
    return NextResponse.json({ deleted });
  } catch (err) {
    console.error("ImageKit cleanup error:", err);
    return NextResponse.json(
      { error: "Failed to clean up ImageKit media asset." },
      { status: 500 }
    );
  }
}
