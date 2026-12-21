import { connectDB } from "./db";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { DEFAULT_PROFILE, type ProfileData, type ProjectCategory } from "./defaults";

export interface PublicProjectMediaDTO {
  fileId: string;
  filePath: string;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  aspectRatio?: number;
  duration?: number;
  mimeType: string;
  fileSize: number;
}

export interface PublicThumbnailMediaDTO {
  fileId: string;
  filePath: string;
  url: string;
  mimeType: string;
  fileSize: number;
}

export interface PublicProjectDTO {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  videoUrl: string;
  thumbnailUrl: string;
  previewUrl: string;
  media?: PublicProjectMediaDTO;
  thumbnailMedia?: PublicThumbnailMediaDTO;
  width: number;
  height: number;
  aspectRatio: string;
  duration: number;
  year: number;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
}

export async function getPublicPortfolioData(): Promise<{
  profile: ProfileData;
  projects: PublicProjectDTO[];
  totalPublished: number;
}> {
  if (!process.env.MONGODB_URI) {
    return {
      profile: DEFAULT_PROFILE,
      projects: [],
      totalPublished: 0,
    };
  }

  try {
    await connectDB();
    const [profileDoc, projectDocs, totalPublished] = await Promise.all([
      Profile.findOne().lean(),
      Project.find({ isPublished: true })
        .sort({ displayOrder: 1, createdAt: -1 })
        .limit(12)
        .lean(),
      Project.countDocuments({ isPublished: true }),
    ]);

    const profile: ProfileData = profileDoc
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
          heroHeadline:
            profileDoc.heroHeadline || DEFAULT_PROFILE.heroHeadline,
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

    const projects: PublicProjectDTO[] = projectDocs.map((p) => ({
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

    return { profile, projects, totalPublished };
  } catch (err) {
    console.error("Error loading public portfolio data:", err);
    return {
      profile: DEFAULT_PROFILE,
      projects: [],
      totalPublished: 0,
    };
  }
}
