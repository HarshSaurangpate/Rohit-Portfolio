import ImageKit from "@imagekit/nodejs";
import { computeAspectRatioLabel } from "./defaults";

function getImageKitConfig() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim()?.replace(
    /\/+$/,
    ""
  );

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error(
      "ImageKit environment variables (IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT) are not configured."
    );
  }

  return { publicKey, privateKey, urlEndpoint };
}

function getImageKitClient() {
  const { privateKey } = getImageKitConfig();
  return new ImageKit({ privateKey });
}

export const ALLOWED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export function getMaxFileSizeBytes(resourceType: "video" | "image"): number {
  if (resourceType === "video") {
    const maxMb = Number(process.env.IMAGEKIT_MAX_VIDEO_MB || 100);
    return (Number.isFinite(maxMb) && maxMb > 0 ? maxMb : 100) * 1024 * 1024;
  }
  const maxMb = Number(process.env.IMAGEKIT_MAX_IMAGE_MB || 25);
  return (Number.isFinite(maxMb) && maxMb > 0 ? maxMb : 25) * 1024 * 1024;
}

export function generateImageKitUploadAuth(resourceType: "video" | "image") {
  const { publicKey, urlEndpoint } = getImageKitConfig();
  const client = getImageKitClient();
  const { token, expire, signature } = client.helper.getAuthenticationParameters();

  const rawBaseFolder =
    process.env.IMAGEKIT_UPLOAD_FOLDER?.trim() || "/rohit-portfolio";
  const normalizedBase = rawBaseFolder.startsWith("/")
    ? rawBaseFolder.replace(/\/+$/, "")
    : `/${rawBaseFolder.replace(/\/+$/, "")}`;

  const folder = `${normalizedBase}/${resourceType === "video" ? "videos" : "images"}`;

  return {
    token,
    expire,
    signature,
    publicKey,
    urlEndpoint,
    folder,
    uploadUrl: "https://upload.imagekit.io/api/v1/files/upload",
    maxSizeBytes: getMaxFileSizeBytes(resourceType),
  };
}

export interface VerifiedImageKitAsset {
  fileId: string;
  filePath: string;
  url: string;
  previewUrl: string;
  thumbnailSuggestionUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  duration: number;
  mimeType: string;
  fileSize: number;
}

export async function verifyImageKitFile(
  fileId: string,
  resourceType: "video" | "image"
): Promise<VerifiedImageKitAsset> {
  getImageKitConfig();
  const client = getImageKitClient();
  const file = await client.files.get(fileId);

  const url = file.url || "";
  const filePath = file.filePath || "";
  const width = Number(file.width) || 0;
  const height = Number(file.height) || 0;
  const duration = Number((file as { duration?: number }).duration) || 0;
  const mimeType =
    file.mime || (resourceType === "video" ? "video/mp4" : "image/jpeg");
  const fileSize = Number(file.size) || 0;

  const thumbnailSuggestionUrl =
    resourceType === "video"
      ? url
        ? `${url}/ik-thumbnail.jpg?tr=so-1`
        : file.thumbnail || ""
      : url;

  const previewUrl = resourceType === "video" ? url : "";

  return {
    fileId: file.fileId || fileId,
    filePath,
    url,
    previewUrl,
    thumbnailSuggestionUrl,
    width,
    height,
    aspectRatio:
      width > 0 && height > 0 ? computeAspectRatioLabel(width, height) : "16:9",
    duration,
    mimeType,
    fileSize,
  };
}

export async function deleteImageKitFile(
  fileId: string | undefined | null
): Promise<boolean> {
  if (!fileId) return false;
  try {
    getImageKitConfig();
    const client = getImageKitClient();
    await client.files.delete(fileId);
    return true;
  } catch (err) {
    // If file is already absent on ImageKit, treat cleanup as non-fatal
    const status = (err as { status?: number })?.status;
    if (status === 404) {
      return true;
    }
    console.error(`Failed to delete ImageKit file (${fileId}):`, err);
    return false;
  }
}
