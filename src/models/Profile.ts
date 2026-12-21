import mongoose, { Schema, type Model, type Document } from "mongoose";
import { DEFAULT_PROFILE, type ServiceItem, type SoftwareToolItem } from "@/lib/defaults";

export interface IProfile extends Document {
  name: string;
  tagline: string;
  biography: string;
  experienceLabel: string;
  creativeApproach: string;
  profileImage: string;
  profileImageFileId: string;
  heroHeadline: string;
  heroDescription: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  contactEmail: string;
  whatsappNumber: string;
  socialLinks: {
    instagram: string;
    youtube: string;
    linkedin: string;
    email: string;
  };
  softwareTools: SoftwareToolItem[];
  services: ServiceItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ProfileSchema = new Schema<IProfile>(
  {
    name: { type: String, required: true, default: DEFAULT_PROFILE.name },
    tagline: { type: String, required: true, default: DEFAULT_PROFILE.tagline },
    biography: { type: String, required: true, default: DEFAULT_PROFILE.biography },
    experienceLabel: {
      type: String,
      default: DEFAULT_PROFILE.experienceLabel,
    },
    creativeApproach: {
      type: String,
      default: DEFAULT_PROFILE.creativeApproach,
    },
    profileImage: { type: String, default: "" },
    profileImageFileId: { type: String, default: "" },
    heroHeadline: {
      type: String,
      required: true,
      default: DEFAULT_PROFILE.heroHeadline,
    },
    heroDescription: {
      type: String,
      required: true,
      default: DEFAULT_PROFILE.heroDescription,
    },
    heroVideoUrl: { type: String, default: "" },
    heroPosterUrl: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    whatsappNumber: { type: String, default: "" },
    socialLinks: {
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    softwareTools: [
      {
        name: { type: String, required: true },
        role: { type: String, default: "" },
      },
    ],
    services: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, required: true, default: "Film" },
      },
    ],
  },
  { timestamps: true }
);

export const Profile: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);
