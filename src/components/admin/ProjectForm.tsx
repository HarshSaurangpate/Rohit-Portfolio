"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/defaults";
import {
  cleanupImageKitUpload,
  uploadMediaToImageKit,
  type UploadStatus,
} from "@/lib/upload-client";
import type {
  PublicProjectDTO,
  PublicProjectMediaDTO,
  PublicThumbnailMediaDTO,
} from "@/lib/portfolio-data";

interface ProjectFormProps {
  initialProject?: PublicProjectDTO | null;
  onSaved: (project: PublicProjectDTO, isEdit: boolean) => void;
  onCancel?: () => void;
}

const STATUS_LABELS: Record<UploadStatus, string> = {
  waiting: "Waiting...",
  uploading: "Uploading to ImageKit...",
  processing: "Processing & verifying...",
  completed: "Completed",
  failed: "Upload failed",
};

export function ProjectForm({
  initialProject,
  onSaved,
  onCancel,
}: ProjectFormProps) {
  const isEdit = Boolean(initialProject?._id);

  const [title, setTitle] = useState(initialProject?.title || "");
  const [description, setDescription] = useState(
    initialProject?.description || ""
  );
  const [category, setCategory] = useState<string>(
    initialProject?.category || "Reels & Shorts"
  );
  const [year, setYear] = useState<number>(
    initialProject?.year || new Date().getFullYear()
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialProject?.isFeatured || false
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    initialProject?.isPublished ?? true
  );

  // Media metadata
  const [videoUrl, setVideoUrl] = useState(initialProject?.videoUrl || "");
  const [previewUrl, setPreviewUrl] = useState(
    initialProject?.previewUrl || ""
  );
  const [media, setMedia] = useState<PublicProjectMediaDTO | undefined>(
    initialProject?.media
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialProject?.thumbnailUrl || ""
  );
  const [thumbnailMedia, setThumbnailMedia] = useState<
    PublicThumbnailMediaDTO | undefined
  >(initialProject?.thumbnailMedia);
  const [width, setWidth] = useState<number>(initialProject?.width || 0);
  const [height, setHeight] = useState<number>(initialProject?.height || 0);
  const [aspectRatio, setAspectRatio] = useState(
    initialProject?.aspectRatio || ""
  );
  const [duration, setDuration] = useState<number>(
    initialProject?.duration || 0
  );

  // Upload states
  const [videoStatus, setVideoStatus] = useState<UploadStatus>(
    initialProject?.videoUrl ? "completed" : "waiting"
  );
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [lastVideoFile, setLastVideoFile] = useState<File | null>(null);

  const [thumbStatus, setThumbStatus] = useState<UploadStatus>(
    initialProject?.thumbnailUrl ? "completed" : "waiting"
  );
  const [thumbProgress, setThumbProgress] = useState(0);
  const [thumbError, setThumbError] = useState<string | null>(null);
  const [lastThumbFile, setLastThumbFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [unsavedFileIds, setUnsavedFileIds] = useState<string[]>([]);

  const videoBusy =
    videoStatus === "uploading" || videoStatus === "processing";
  const thumbBusy =
    thumbStatus === "uploading" || thumbStatus === "processing";

  const processVideoUpload = async (file: File) => {
    setLastVideoFile(file);
    setVideoError(null);
    setVideoProgress(0);

    try {
      const prevUnsavedId =
        !isEdit && media?.fileId ? media.fileId : null;

      const asset = await uploadMediaToImageKit(file, "video", {
        onStatus: setVideoStatus,
        onProgress: setVideoProgress,
      });

      if (prevUnsavedId && prevUnsavedId !== asset.fileId) {
        cleanupImageKitUpload(prevUnsavedId);
      }

      setVideoUrl(asset.url);
      setPreviewUrl(asset.previewUrl);
      setWidth(asset.width);
      setHeight(asset.height);
      setAspectRatio(asset.aspectRatio);
      setDuration(asset.duration);
      setMedia({
        fileId: asset.fileId,
        filePath: asset.filePath,
        url: asset.url,
        thumbnailUrl: asset.thumbnailSuggestionUrl,
        width: asset.width,
        height: asset.height,
        aspectRatio:
          asset.height > 0 ? Number((asset.width / asset.height).toFixed(4)) : 1.7778,
        duration: asset.duration,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
      });

      if (!thumbnailUrl && asset.thumbnailSuggestionUrl) {
        setThumbnailUrl(asset.thumbnailSuggestionUrl);
      }

      setUnsavedFileIds((prev) => [...prev, asset.fileId]);
    } catch (err) {
      setVideoStatus("failed");
      setVideoError(
        err instanceof Error ? err.message : "Failed to upload video."
      );
    }
  };

  const processThumbUpload = async (file: File) => {
    setLastThumbFile(file);
    setThumbError(null);
    setThumbProgress(0);

    try {
      const prevUnsavedThumbId =
        !isEdit && thumbnailMedia?.fileId ? thumbnailMedia.fileId : null;

      const asset = await uploadMediaToImageKit(file, "image", {
        onStatus: setThumbStatus,
        onProgress: setThumbProgress,
      });

      if (prevUnsavedThumbId && prevUnsavedThumbId !== asset.fileId) {
        cleanupImageKitUpload(prevUnsavedThumbId);
      }

      setThumbnailUrl(asset.url);
      setThumbnailMedia({
        fileId: asset.fileId,
        filePath: asset.filePath,
        url: asset.url,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
      });
      setUnsavedFileIds((prev) => [...prev, asset.fileId]);
    } catch (err) {
      setThumbStatus("failed");
      setThumbError(
        err instanceof Error ? err.message : "Failed to upload thumbnail."
      );
    }
  };

  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processVideoUpload(file);
  };

  const handleThumbFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processThumbUpload(file);
  };

  const handleRemoveUnsavedVideo = async () => {
    if (!isEdit && media?.fileId) {
      await cleanupImageKitUpload(media.fileId);
    }
    setVideoUrl("");
    setPreviewUrl("");
    setMedia(undefined);
    setWidth(0);
    setHeight(0);
    setAspectRatio("");
    setDuration(0);
    setVideoStatus("waiting");
    setVideoProgress(0);
  };

  const handleCancel = async () => {
    for (const id of unsavedFileIds) {
      await cleanupImageKitUpload(id);
    }
    onCancel?.();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!videoUrl || !width || !height) {
      setFormError("Please upload and verify a video file first.");
      return;
    }

    if (!thumbnailUrl) {
      setFormError("Please provide or upload a thumbnail image.");
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEdit
        ? `/api/projects/${initialProject!._id}`
        : "/api/projects";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          videoUrl,
          thumbnailUrl,
          previewUrl,
          media,
          thumbnailMedia,
          width,
          height,
          aspectRatio,
          duration,
          year: Number(year),
          isFeatured,
          isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save project.");
        return;
      }

      setUnsavedFileIds([]);
      onSaved(data.project, isEdit);
    } catch {
      setFormError("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Form Fields */}
        <div className="space-y-5 rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6 lg:col-span-7">
          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
              Project Title *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Midnight Urban Showreel"
              className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-ice-blue focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary focus:border-ice-blue focus:outline-none"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
                Project Year *
              </label>
              <input
                type="number"
                required
                min={2000}
                max={2100}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary focus:border-ice-blue focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
              Description
            </label>
            <textarea
              rows={4}
              maxLength={1500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the editing style, pacing, colour grade, or story..."
              className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-ice-blue focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-steel-blue bg-midnight accent-ice-blue"
              />
              <span>Publish immediately (visible on portfolio)</span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-sm text-text-primary">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-steel-blue bg-midnight accent-ice-blue"
              />
              <span>Mark as Featured Project</span>
            </label>
          </div>
        </div>

        {/* Right: Direct ImageKit Media Upload + Preview */}
        <div className="space-y-5 rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6 lg:col-span-5">
          {/* Video Upload */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
                Video File (Direct ImageKit) *
              </span>
              {aspectRatio && (
                <span className="rounded bg-navy px-2 py-0.5 font-mono text-[10px] text-ice-blue">
                  {width}×{height} ({aspectRatio})
                </span>
              )}
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(149,172,192,0.28)] bg-midnight/70 px-4 py-6 text-center transition-colors hover:border-ice-blue">
              <Film className="h-6 w-6 text-ice-blue" />
              <span className="mt-2 text-xs font-medium text-text-primary">
                {videoUrl ? "Replace Video File" : "Select Video (MP4, MOV, WebM)"}
              </span>
              <span className="mt-1 font-mono text-[10px] text-text-muted">
                Preserves original aspect ratio automatically
              </span>
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                onChange={handleVideoFileChange}
                disabled={videoBusy}
                className="hidden"
              />
            </label>

            {videoBusy && (
              <div className="mt-3">
                <div className="mb-1 flex justify-between font-mono text-[11px] text-ice-blue">
                  <span>{STATUS_LABELS[videoStatus]}</span>
                  <span>{videoProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-midnight">
                  <div
                    className="h-full bg-ice-blue transition-all duration-200"
                    style={{ width: `${videoProgress}%` }}
                  />
                </div>
              </div>
            )}

            {videoError && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-red-400/35 bg-red-950/30 p-3 text-xs text-red-200">
                <span>{videoError}</span>
                {lastVideoFile && (
                  <button
                    type="button"
                    onClick={() => processVideoUpload(lastVideoFile)}
                    className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 font-mono text-[10px] text-text-primary"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </button>
                )}
              </div>
            )}

            {videoUrl && !videoBusy && (
              <div className="mt-4 overflow-hidden rounded-xl border border-[rgba(149,172,192,0.16)] bg-black">
                <div
                  className="mx-auto flex max-h-60 items-center justify-center"
                  style={{
                    aspectRatio:
                      width && height ? `${width} / ${height}` : "16 / 9",
                  }}
                >
                  <video
                    src={videoUrl}
                    poster={thumbnailUrl || undefined}
                    controls
                    playsInline
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[rgba(149,172,192,0.12)] bg-midnight px-3 py-2 font-mono text-[10px] text-text-muted">
                  <span className="flex items-center gap-1 text-ice-blue">
                    <CheckCircle2 className="h-3 w-3" />
                    {media?.fileId ? "Verified on ImageKit" : "Legacy Media"}
                  </span>
                  <div className="flex items-center gap-3">
                    <span>{duration ? `${Math.round(duration)}s` : "Ready"}</span>
                    {!isEdit && (
                      <button
                        type="button"
                        onClick={handleRemoveUnsavedVideo}
                        title="Remove uploaded video"
                        className="text-red-300 hover:text-red-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Thumbnail Upload */}
          <div>
            <span className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
              Thumbnail Image *
            </span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(149,172,192,0.22)] bg-midnight px-4 py-3 text-xs font-medium text-text-primary transition-colors hover:border-ice-blue">
              {thumbBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-ice-blue" />
                  {STATUS_LABELS[thumbStatus]} ({thumbProgress}%)
                </>
              ) : (
                <>
                  <ImageIcon className="h-4 w-4 text-ice-blue" />
                  {thumbnailUrl ? "Upload Custom Thumbnail" : "Select Thumbnail Image"}
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbFileChange}
                disabled={thumbBusy}
                className="hidden"
              />
            </label>

            {thumbError && (
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-red-300">
                <span>{thumbError}</span>
                {lastThumbFile && (
                  <button
                    type="button"
                    onClick={() => processThumbUpload(lastThumbFile)}
                    className="inline-flex items-center gap-1 rounded bg-navy px-2 py-0.5 font-mono text-[10px] text-text-primary"
                  >
                    <RotateCcw className="h-3 w-3" /> Retry
                  </button>
                )}
              </div>
            )}

            {thumbnailUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[rgba(149,172,192,0.14)] bg-midnight">
                <Image
                  src={thumbnailUrl}
                  alt="Project thumbnail preview"
                  width={640}
                  height={360}
                  unoptimized
                  className="aspect-video w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-400/35 bg-red-950/30 p-4 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
          <span>{formError}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-xl border border-[rgba(149,172,192,0.22)] bg-dark-navy px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-text-secondary transition-colors hover:text-text-primary"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving || videoBusy || thumbBusy}
          className="inline-flex items-center gap-2 rounded-xl bg-ice-blue px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-midnight transition-colors hover:bg-text-primary disabled:opacity-55"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Project...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              {isEdit ? "Update Project" : isPublished ? "Save & Publish" : "Save as Draft"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
