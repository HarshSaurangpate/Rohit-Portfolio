import mongoose, { Schema, type Model, type Document } from "mongoose";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/defaults";

export interface ProjectMedia {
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
  uploadedAt?: Date;
}

export interface ThumbnailMedia {
  fileId: string;
  filePath: string;
  url: string;
  mimeType: string;
  fileSize: number;
  uploadedAt?: Date;
}

export interface IProject extends Document {
  title: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  videoUrl: string;
  thumbnailUrl: string;
  previewUrl?: string;
  media?: ProjectMedia;
  thumbnailMedia?: ThumbnailMedia;
  width: number;
  height: number;
  aspectRatio: string;
  duration: number;
  year: number;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectMediaSchema = new Schema<ProjectMedia>(
  {
    fileId: { type: String, required: true },
    filePath: { type: String, required: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    width: { type: Number },
    height: { type: Number },
    aspectRatio: { type: Number },
    duration: { type: Number, default: 0 },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ThumbnailMediaSchema = new Schema<ThumbnailMedia>(
  {
    fileId: { type: String, required: true },
    filePath: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      required: true,
      default: "Other",
    },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    previewUrl: { type: String, default: "" },
    media: { type: ProjectMediaSchema, required: false },
    thumbnailMedia: { type: ThumbnailMediaSchema, required: false },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    aspectRatio: { type: String, required: true, default: "16:9" },
    duration: { type: Number, default: 0 },
    year: { type: Number, required: true, default: () => new Date().getFullYear() },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProjectSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });
ProjectSchema.index({ category: 1, isPublished: 1 });
ProjectSchema.index({ isFeatured: 1, isPublished: 1 });

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
