import mongoose, { Schema, type Model, type Document } from "mongoose";
import {
  INQUIRY_PROJECT_TYPES,
  INQUIRY_STATUSES,
  type InquiryProjectType,
  type InquiryStatus,
} from "@/lib/defaults";

export interface IInquiry extends Document {
  name: string;
  email: string;
  projectType: InquiryProjectType;
  budget: string;
  projectDetails: string;
  message: string;
  status: InquiryStatus;
  emailNotificationStatus: "sent" | "failed" | "skipped";
  visitorAckStatus: "sent" | "failed" | "skipped";
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    projectType: {
      type: String,
      enum: INQUIRY_PROJECT_TYPES,
      required: true,
    },
    budget: { type: String, default: "", trim: true },
    projectDetails: { type: String, default: "", trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: "New",
    },
    emailNotificationStatus: {
      type: String,
      enum: ["sent", "failed", "skipped"],
      default: "skipped",
    },
    visitorAckStatus: {
      type: String,
      enum: ["sent", "failed", "skipped"],
      default: "skipped",
    },
  },
  { timestamps: true }
);

InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ status: 1, createdAt: -1 });
InquirySchema.index({ email: 1, createdAt: -1 });

export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>("Inquiry", InquirySchema);
