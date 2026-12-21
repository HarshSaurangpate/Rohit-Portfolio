import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Profile } from "@/models/Profile";
import { DEFAULT_PROFILE } from "@/lib/defaults";
import { requireAdmin } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators";
import { deleteImageKitFile } from "@/lib/imagekit";

export async function GET() {
  try {
    await connectDB();
    let profile = await Profile.findOne().lean();
    if (!profile) {
      const created = await Profile.create(DEFAULT_PROFILE);
      profile = created.toObject();
    }
    return NextResponse.json({ profile });
  } catch (err) {
    console.error("GET /api/profile error:", err);
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data." },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Profile.findOne();
    const oldImageFileId = existing?.profileImageFileId;

    const updated = await Profile.findOneAndUpdate(
      existing ? { _id: existing._id } : {},
      { $set: parsed.data },
      { new: true, upsert: true }
    ).lean();

    if (
      oldImageFileId &&
      parsed.data.profileImageFileId !== undefined &&
      parsed.data.profileImageFileId !== oldImageFileId
    ) {
      await deleteImageKitFile(oldImageFileId);
    }

    return NextResponse.json({ profile: updated });
  } catch (err) {
    console.error("PUT /api/profile error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
