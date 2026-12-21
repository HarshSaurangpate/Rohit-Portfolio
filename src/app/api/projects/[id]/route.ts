import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { projectUpdateSchema } from "@/lib/validators";
import { computeAspectRatioLabel } from "@/lib/defaults";
import { deleteImageKitFile } from "@/lib/imagekit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    await connectDB();
    const project = await Project.findById(id).lean();
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    if (!project.isPublished) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "Project not found." }, { status: 404 });
      }
    }

    return NextResponse.json({ project });
  } catch (err) {
    console.error("GET /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load project." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Project.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const oldVideoFileId = existing.media?.fileId;
    const oldThumbFileId = existing.thumbnailMedia?.fileId;

    const updates = { ...parsed.data };
    if (updates.width && updates.height && !updates.aspectRatio) {
      updates.aspectRatio = computeAspectRatioLabel(updates.width, updates.height);
    }

    Object.assign(existing, updates);
    await existing.save();

    // Delete old ImageKit assets only after MongoDB update succeeds
    if (
      updates.media?.fileId &&
      oldVideoFileId &&
      updates.media.fileId !== oldVideoFileId
    ) {
      await deleteImageKitFile(oldVideoFileId);
    }

    if (
      updates.thumbnailMedia?.fileId &&
      oldThumbFileId &&
      updates.thumbnailMedia.fileId !== oldThumbFileId
    ) {
      await deleteImageKitFile(oldThumbFileId);
    }

    return NextResponse.json({ project: existing });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    await connectDB();
    const existing = await Project.findByIdAndDelete(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    // Safely attempt ImageKit deletion; failures are logged and do not leave DB inconsistent
    await Promise.all([
      existing.media?.fileId
        ? deleteImageKitFile(existing.media.fileId)
        : Promise.resolve(false),
      existing.thumbnailMedia?.fileId
        ? deleteImageKitFile(existing.thumbnailMedia.fileId)
        : Promise.resolve(false),
    ]);

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}
