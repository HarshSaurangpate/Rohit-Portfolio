import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { requireAdmin } from "@/lib/auth";
import { projectReorderSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = projectReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reorder payload." },
        { status: 400 }
      );
    }

    await connectDB();
    const bulkOps = parsed.data.orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { displayOrder: index } },
      },
    }));

    await Project.bulkWrite(bulkOps);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/projects/reorder error:", err);
    return NextResponse.json(
      { error: "Failed to reorder projects." },
      { status: 500 }
    );
  }
}
