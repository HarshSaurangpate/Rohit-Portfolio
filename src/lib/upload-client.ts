"use client";

import { computeAspectRatioLabel } from "./defaults";

export type UploadStatus =
  | "waiting"
  | "uploading"
  | "processing"
  | "completed"
  | "failed";

export interface VerifiedUploadResult {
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

interface ImageKitAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
  folder: string;
  uploadUrl: string;
  maxSizeBytes: number;
}

function readLocalVideoMetadata(
  file: File
): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      URL.revokeObjectURL(url);
      resolve({ width, height, duration });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 1920, height: 1080, duration: 0 });
    };
    video.src = url;
  });
}

function readLocalImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 1280;
      const height = img.naturalHeight || 720;
      URL.revokeObjectURL(url);
      resolve({ width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 1280, height: 720 });
    };
    img.src = url;
  });
}

function uploadToImageKitXhr(
  file: File,
  auth: ImageKitAuthParams,
  onProgress: (percent: number) => void
): Promise<{ fileId: string; filePath: string; url: string }> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", file.name);
    formData.append("publicKey", auth.publicKey);
    formData.append("signature", auth.signature);
    formData.append("expire", String(auth.expire));
    formData.append("token", auth.token);
    formData.append("folder", auth.folder);
    formData.append("useUniqueFileName", "true");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", auth.uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText);
          resolve({
            fileId: parsed.fileId,
            filePath: parsed.filePath,
            url: parsed.url,
          });
        } catch {
          reject(new Error("Invalid response received from ImageKit."));
        }
      } else {
        try {
          const parsed = JSON.parse(xhr.responseText);
          reject(
            new Error(parsed?.message || `ImageKit upload failed (${xhr.status})`)
          );
        } catch {
          reject(new Error(`ImageKit upload failed (${xhr.status})`));
        }
      }
    };

    xhr.onerror = () =>
      reject(new Error("Network error during direct ImageKit upload."));
    xhr.send(formData);
  });
}

export async function uploadMediaToImageKit(
  file: File,
  resourceType: "video" | "image",
  callbacks: {
    onStatus?: (status: UploadStatus) => void;
    onProgress?: (percent: number) => void;
  } = {}
): Promise<VerifiedUploadResult> {
  const { onStatus, onProgress } = callbacks;

  onStatus?.("waiting");
  onProgress?.(0);

  // 1. Request signed upload authentication from protected server route
  const authRes = await fetch("/api/uploads/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resourceType,
      fileSize: file.size,
      mimeType: file.type,
    }),
  });

  const authData = await authRes.json();
  if (!authRes.ok) {
    onStatus?.("failed");
    throw new Error(authData.error || "Upload authorization failed.");
  }

  const auth = authData as ImageKitAuthParams;

  // 2. Read local dimensions/duration in parallel with direct upload
  onStatus?.("uploading");
  const [localDims, uploadRes] = await Promise.all([
    resourceType === "video"
      ? readLocalVideoMetadata(file)
      : readLocalImageDimensions(file).then((d) => ({ ...d, duration: 0 })),
    uploadToImageKitXhr(file, auth, (pct) => onProgress?.(pct)),
  ]);

  // 3. Verify uploaded asset server-side via ImageKit SDK
  onStatus?.("processing");
  const verifyRes = await fetch("/api/uploads/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileId: uploadRes.fileId,
      resourceType,
    }),
  });

  const verifyData = await verifyRes.json();
  if (!verifyRes.ok) {
    onStatus?.("failed");
    throw new Error(verifyData.error || "Failed to verify uploaded media.");
  }

  const verified = verifyData.asset as VerifiedUploadResult;
  const finalWidth = verified.width > 0 ? verified.width : localDims.width;
  const finalHeight = verified.height > 0 ? verified.height : localDims.height;
  const finalDuration =
    verified.duration > 0 ? verified.duration : localDims.duration;

  onProgress?.(100);
  onStatus?.("completed");

  return {
    ...verified,
    width: finalWidth,
    height: finalHeight,
    duration: finalDuration,
    aspectRatio: computeAspectRatioLabel(finalWidth, finalHeight),
    mimeType: verified.mimeType || file.type,
    fileSize: verified.fileSize || file.size,
  };
}

export async function cleanupImageKitUpload(fileId: string): Promise<void> {
  if (!fileId) return;
  await fetch("/api/uploads/cleanup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileId }),
  }).catch(() => {});
}
