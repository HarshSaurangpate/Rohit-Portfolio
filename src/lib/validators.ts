import { z } from "zod";
import {
  INQUIRY_PROJECT_TYPES,
  INQUIRY_STATUSES,
  PROJECT_CATEGORIES,
} from "./defaults";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const projectMediaSchema = z.object({
  fileId: z.string().trim().min(1, "ImageKit fileId is required."),
  filePath: z.string().trim().min(1, "ImageKit filePath is required."),
  url: z.string().url("Valid media URL is required."),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  aspectRatio: z.number().positive().optional(),
  duration: z.number().nonnegative().optional().default(0),
  mimeType: z.string().trim().min(1),
  fileSize: z.number().nonnegative(),
});

export const thumbnailMediaSchema = z.object({
  fileId: z.string().trim().min(1),
  filePath: z.string().trim().min(1),
  url: z.string().url(),
  mimeType: z.string().trim().min(1),
  fileSize: z.number().nonnegative(),
});

export const projectCreateSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(120),
  description: z.string().trim().max(1500).optional().default(""),
  category: z.enum(PROJECT_CATEGORIES),
  videoUrl: z.string().url("Valid video URL is required."),
  thumbnailUrl: z.string().url("Valid thumbnail URL is required."),
  previewUrl: z.string().url().optional().or(z.literal("")),
  media: projectMediaSchema.optional(),
  thumbnailMedia: thumbnailMediaSchema.optional(),
  width: z.number().int().positive("Video width must be positive."),
  height: z.number().int().positive("Video height must be positive."),
  aspectRatio: z.string().trim().min(1).optional(),
  duration: z.number().nonnegative().optional().default(0),
  year: z.number().int().min(2000).max(2100),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(false),
  displayOrder: z.number().int().nonnegative().optional().default(0),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const projectReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(140),
  biography: z.string().trim().min(1).max(2000),
  experienceLabel: z.string().trim().max(80).optional().default("6–12 Months"),
  creativeApproach: z.string().trim().max(1000).optional().default(""),
  profileImage: z.string().trim().optional().default(""),
  profileImageFileId: z.string().trim().optional().default(""),
  heroHeadline: z.string().trim().min(1).max(180),
  heroDescription: z.string().trim().min(1).max(500),
  heroVideoUrl: z.string().trim().optional().default(""),
  heroPosterUrl: z.string().trim().optional().default(""),
  contactEmail: z.string().trim().email().or(z.literal("")).optional().default(""),
  whatsappNumber: z.string().trim().max(40).optional().default(""),
  socialLinks: z.object({
    instagram: z.string().trim().optional().default(""),
    youtube: z.string().trim().optional().default(""),
    linkedin: z.string().trim().optional().default(""),
    email: z.string().trim().optional().default(""),
  }),
  softwareTools: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        role: z.string().trim().max(120).optional().default(""),
      })
    )
    .max(20),
  services: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(100),
        description: z.string().trim().min(1).max(400),
        icon: z.string().trim().min(1).max(50),
      })
    )
    .max(20),
});

export const inquiryCreateSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  projectType: z.enum(INQUIRY_PROJECT_TYPES),
  budget: z.string().trim().max(80).optional().default(""),
  projectDetails: z.string().trim().max(1000).optional().default(""),
  message: z.string().trim().min(10, "Please share a bit more about your project (at least 10 characters).").max(3000),
  website: z.string().max(0).optional(),
  submittedAtClient: z.number().optional(),
});

export const inquiryStatusUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
});

export const uploadAuthSchema = z.object({
  resourceType: z.enum(["video", "image"]),
  fileSize: z.number().positive("File size must be positive."),
  mimeType: z.string().trim().min(1, "MIME type is required."),
});

export const uploadVerifySchema = z.object({
  fileId: z.string().trim().min(1, "ImageKit fileId is required."),
  resourceType: z.enum(["video", "image"]),
});

export const uploadCleanupSchema = z.object({
  fileId: z.string().trim().min(1, "ImageKit fileId is required."),
});
