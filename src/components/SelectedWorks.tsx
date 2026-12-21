"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Film, Loader2, Play, Sparkles } from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/defaults";
import { getOptimizedImageUrl } from "@/lib/media-url";
import type { PublicProjectDTO } from "@/lib/portfolio-data";
import { VideoModal } from "./VideoModal";

interface SelectedWorksProps {
  initialProjects: PublicProjectDTO[];
  totalPublished: number;
}

const FILTER_TABS = ["All", ...PROJECT_CATEGORIES] as const;

export function SelectedWorks({
  initialProjects,
  totalPublished,
}: SelectedWorksProps) {
  const [projects, setProjects] = useState<PublicProjectDTO[]>(initialProjects);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedProject, setSelectedProject] =
    useState<PublicProjectDTO | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [loadingMore, setLoadingMore] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialProjects.length < totalPublished);

  const handleFilterChange = async (category: string) => {
    setActiveCategory(category);
    setFiltering(true);
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "12",
      });
      if (category !== "All") {
        params.set("category", category);
      }
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
        setPage(1);
        setHasMore(Boolean(data.pagination?.hasMore));
      }
    } finally {
      setFiltering(false);
    }
  };

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: "12",
      });
      if (activeCategory !== "All") {
        params.set("category", activeCategory);
      }
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProjects((prev) => [...prev, ...(data.projects || [])]);
        setPage(nextPage);
        setHasMore(Boolean(data.pagination?.hasMore));
      }
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section
      id="work"
      className="relative border-t border-[rgba(149,172,192,0.1)] bg-deep-black py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
              Portfolio Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-text-primary sm:text-5xl">
              SELECTED WORKS.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            A collection of stories, visuals and moments crafted through editing.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-10 flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => handleFilterChange(category)}
                className={`rounded-xl border px-4 py-2 font-mono text-xs tracking-[0.06em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-blue ${
                  isActive
                    ? "border-ice-blue bg-navy text-text-primary"
                    : "border-[rgba(149,172,192,0.14)] bg-dark-navy text-text-secondary hover:border-[rgba(149,172,192,0.35)] hover:text-text-primary"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {filtering ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-[rgba(149,172,192,0.1)] bg-navy/60"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy/60 px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(149,172,192,0.18)] bg-navy text-ice-blue">
              <Film className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold text-text-primary">
              No projects published in this category yet
            </h3>
            <p className="mt-2 max-w-md text-sm text-text-secondary">
              Rohit&apos;s uploaded and published edits will appear here as soon as they are added from the studio dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const isHovered = hoveredId === project._id;
              return (
                <motion.article
                  key={project._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
                  onMouseEnter={() => setHoveredId(project._id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[rgba(149,172,192,0.14)] bg-navy transition-all duration-300 hover:border-[rgba(149,172,192,0.4)] hover:bg-slate-navy"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Play ${project.title}`}
                    className="flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-blue"
                  >
                    {/* Thumbnail & Optional Hover Video Preview */}
                    <div className="relative aspect-video w-full overflow-hidden bg-midnight">
                      {failedImages[project._id] ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-midnight text-text-muted">
                          <Film className="h-7 w-7 text-ice-blue/70" />
                          <span className="mt-2 font-mono text-[10px] uppercase tracking-wider">
                            {project.category}
                          </span>
                        </div>
                      ) : (
                        <Image
                          src={getOptimizedImageUrl(project.thumbnailUrl, 900)}
                          alt={project.title}
                          fill
                          unoptimized
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [project._id]: true,
                            }))
                          }
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}

                      {isHovered && (project.previewUrl || project.videoUrl) && (
                        <video
                          src={project.previewUrl || project.videoUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/20 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        {project.isFeatured ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-ice-blue/35 bg-midnight/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ice-blue backdrop-blur-sm">
                            <Sparkles className="h-3 w-3" />
                            Featured
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="rounded-lg border border-[rgba(149,172,192,0.2)] bg-midnight/80 px-2 py-1 font-mono text-[10px] text-text-secondary backdrop-blur-sm">
                          {project.aspectRatio}
                        </span>
                      </div>

                      {/* Center Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(149,172,192,0.4)] bg-midnight/75 text-text-primary transition-all duration-300 group-hover:scale-110 group-hover:border-ice-blue group-hover:bg-ice-blue group-hover:text-midnight">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ice-blue">
                          <span>{project.category}</span>
                          <span className="text-text-muted">{project.year}</span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-semibold text-text-primary transition-colors group-hover:text-ice-blue">
                          {project.title}
                        </h3>
                        {project.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                            {project.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Pagination / Incremental Load More */}
        {hasMore && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(149,172,192,0.28)] bg-dark-navy px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-text-primary transition-colors hover:border-ice-blue hover:bg-navy disabled:opacity-50"
            >
              {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
              {loadingMore ? "Loading..." : "Load More Projects"}
            </button>
          </div>
        )}
      </div>

      <VideoModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
