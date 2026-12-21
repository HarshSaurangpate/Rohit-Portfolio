import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { projectCreateSchema } from "@/lib/validators";
import { computeAspectRatioLabel, slugify } from "@/lib/defaults";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const includeDrafts = searchParams.get("includeDrafts") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = {};

    if (includeDrafts) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else {
      filter.isPublished = true;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
    ]);

    return NextResponse.json({
      projects,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total,
      },
    });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to fetch projects." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = projectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data." },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = slugify(parsed.data.title) || "project";
    let slug = baseSlug;
    let counter = 1;
    while (await Project.exists({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const aspectRatio =
      parsed.data.aspectRatio ||
      computeAspectRatioLabel(parsed.data.width, parsed.data.height);

    const lastProject = await Project.findOne()
      .sort({ displayOrder: -1 })
      .select("displayOrder")
      .lean();
    const nextOrder =
      parsed.data.displayOrder ||
      (lastProject ? (lastProject.displayOrder ?? 0) + 1 : 0);

    const project = await Project.create({
      ...parsed.data,
      slug,
      aspectRatio,
      displayOrder: nextOrder,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 }
    );
  }
}
