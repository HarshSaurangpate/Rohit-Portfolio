import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { Inquiry } from "@/models/Inquiry";
import { Profile } from "@/models/Profile";
import { DEFAULT_PROFILE, type ProfileData } from "@/lib/defaults";
import type { PublicProjectDTO } from "@/lib/portfolio-data";
import {
  AdminDashboardClient,
  type AdminInquiryDTO,
} from "@/components/admin/AdminDashboardClient";

async function AdminDashboardLoader() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  await connectDB();

  const [projectDocs, inquiryDocs, profileDoc] = await Promise.all([
    Project.find().sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Inquiry.find().sort({ createdAt: -1 }).lean(),
    Profile.findOne().lean(),
  ]);

  const initialProjects: PublicProjectDTO[] = projectDocs.map((p) => ({
    _id: String(p._id),
    title: p.title,
    slug: p.slug,
    description: p.description || "",
    category: p.category,
    videoUrl: p.media?.url || p.videoUrl,
    thumbnailUrl: p.thumbnailMedia?.url || p.thumbnailUrl,
    previewUrl: p.previewUrl || p.media?.url || p.videoUrl,
    media: p.media
      ? {
          fileId: p.media.fileId,
          filePath: p.media.filePath,
          url: p.media.url,
          thumbnailUrl: p.media.thumbnailUrl || "",
          width: p.media.width,
          height: p.media.height,
          aspectRatio: p.media.aspectRatio,
          duration: p.media.duration || 0,
          mimeType: p.media.mimeType,
          fileSize: p.media.fileSize,
        }
      : undefined,
    thumbnailMedia: p.thumbnailMedia
      ? {
          fileId: p.thumbnailMedia.fileId,
          filePath: p.thumbnailMedia.filePath,
          url: p.thumbnailMedia.url,
          mimeType: p.thumbnailMedia.mimeType,
          fileSize: p.thumbnailMedia.fileSize,
        }
      : undefined,
    width: p.width,
    height: p.height,
    aspectRatio: p.aspectRatio,
    duration: p.duration || 0,
    year: p.year,
    isFeatured: Boolean(p.isFeatured),
    isPublished: Boolean(p.isPublished),
    displayOrder: p.displayOrder || 0,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : "",
  }));

  const initialInquiries: AdminInquiryDTO[] = inquiryDocs.map((i) => ({
    _id: String(i._id),
    name: i.name,
    email: i.email,
    projectType: i.projectType,
    budget: i.budget || "",
    projectDetails: i.projectDetails || "",
    message: i.message,
    status: i.status,
    emailNotificationStatus: i.emailNotificationStatus,
    visitorAckStatus: i.visitorAckStatus,
    createdAt: i.createdAt ? new Date(i.createdAt).toISOString() : "",
  }));

  const initialProfile: ProfileData = profileDoc
    ? {
        name: profileDoc.name || DEFAULT_PROFILE.name,
        tagline: profileDoc.tagline || DEFAULT_PROFILE.tagline,
        biography: profileDoc.biography || DEFAULT_PROFILE.biography,
        experienceLabel:
          profileDoc.experienceLabel || DEFAULT_PROFILE.experienceLabel,
        creativeApproach:
          profileDoc.creativeApproach || DEFAULT_PROFILE.creativeApproach,
        profileImage: profileDoc.profileImage || DEFAULT_PROFILE.profileImage,
        profileImageFileId: profileDoc.profileImageFileId || "",
        heroHeadline: profileDoc.heroHeadline || DEFAULT_PROFILE.heroHeadline,
        heroDescription:
          profileDoc.heroDescription || DEFAULT_PROFILE.heroDescription,
        heroVideoUrl: profileDoc.heroVideoUrl || "",
        heroPosterUrl: profileDoc.heroPosterUrl || "",
        contactEmail: profileDoc.contactEmail || "",
        whatsappNumber: profileDoc.whatsappNumber || "",
        socialLinks: {
          instagram: profileDoc.socialLinks?.instagram || "",
          youtube: profileDoc.socialLinks?.youtube || "",
          linkedin: profileDoc.socialLinks?.linkedin || "",
          email: profileDoc.socialLinks?.email || "",
        },
        softwareTools:
          profileDoc.softwareTools?.length > 0
            ? profileDoc.softwareTools.map((t) => ({
                name: t.name,
                role: t.role || "",
              }))
            : DEFAULT_PROFILE.softwareTools,
        services:
          profileDoc.services?.length > 0
            ? profileDoc.services.map((s) => ({
                title: s.title,
                description: s.description,
                icon: s.icon || "Film",
              }))
            : DEFAULT_PROFILE.services,
      }
    : DEFAULT_PROFILE;

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialProjects={initialProjects}
      initialInquiries={initialInquiries}
      initialProfile={initialProfile}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-midnight font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
          Loading Studio CMS...
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
