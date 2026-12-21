"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, X } from "lucide-react";
import type { PublicProjectDTO } from "@/lib/portfolio-data";

interface VideoModalProps {
  project: PublicProjectDTO | null;
  onClose: () => void;
}

export function VideoModal({ project, onClose }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/92 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[rgba(149,172,192,0.22)] bg-deep-black shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[rgba(149,172,192,0.14)] bg-dark-navy px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ice-blue">
                    {project.category}
                  </span>
                  <span className="text-steel-blue">•</span>
                  <span className="font-mono text-[11px] text-text-muted">
                    {project.year}
                  </span>
                  <span className="text-steel-blue">•</span>
                  <span className="rounded bg-navy px-2 py-0.5 font-mono text-[10px] text-ice-blue">
                    {project.aspectRatio}
                  </span>
                </div>
                <h3 className="mt-0.5 truncate font-display text-base font-semibold text-text-primary sm:text-lg">
                  {project.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Fullscreen playback"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.18)] bg-navy text-text-secondary transition-colors hover:border-[rgba(149,172,192,0.4)] hover:text-text-primary"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close video modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.18)] bg-navy text-text-secondary transition-colors hover:border-[rgba(149,172,192,0.4)] hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Adaptive Original Aspect Ratio Video Container */}
            <div className="flex flex-1 items-center justify-center overflow-hidden bg-midnight p-3 sm:p-5">
              <div
                className="relative flex items-center justify-center overflow-hidden rounded-xl bg-black"
                style={{
                  aspectRatio: `${project.width} / ${project.height}`,
                  maxHeight: "72vh",
                  maxWidth: "100%",
                  width:
                    project.width >= project.height
                      ? "min(100%, calc(72vh * " + project.width / project.height + "))"
                      : "auto",
                  height:
                    project.height > project.width
                      ? "min(72vh, 72vh)"
                      : "auto",
                }}
              >
                <video
                  ref={videoRef}
                  key={project._id}
                  src={project.videoUrl}
                  poster={project.thumbnailUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {/* Description Footer */}
            {project.description && (
              <div className="border-t border-[rgba(149,172,192,0.14)] bg-dark-navy/70 px-4 py-3 sm:px-6">
                <p className="text-sm leading-relaxed text-text-secondary">
                  {project.description}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
