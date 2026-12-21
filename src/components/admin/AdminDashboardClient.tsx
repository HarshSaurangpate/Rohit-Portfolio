"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  Plus,
  PlusCircle,
  Sparkles,
  Star,
  Trash2,
  UserCog,
  Wrench,
} from "lucide-react";
import {
  INQUIRY_STATUSES,
  type InquiryStatus,
  type ProfileData,
} from "@/lib/defaults";
import type { PublicProjectDTO } from "@/lib/portfolio-data";
import { uploadMediaToImageKit } from "@/lib/upload-client";
import { ProjectForm } from "./ProjectForm";

export interface AdminInquiryDTO {
  _id: string;
  name: string;
  email: string;
  projectType: string;
  budget: string;
  projectDetails: string;
  message: string;
  status: InquiryStatus;
  emailNotificationStatus: string;
  visitorAckStatus: string;
  createdAt: string;
}

type AdminTab =
  | "overview"
  | "projects"
  | "add-project"
  | "inquiries"
  | "profile"
  | "services"
  | "socials";

interface AdminDashboardClientProps {
  adminEmail: string;
  initialProjects: PublicProjectDTO[];
  initialInquiries: AdminInquiryDTO[];
  initialProfile: ProfileData;
}

const SERVICE_ICONS = [
  "Film",
  "Smartphone",
  "Youtube",
  "Clapperboard",
  "Palette",
  "Layers",
  "Sparkles",
  "Volume2",
];

export function AdminDashboardClient({
  adminEmail,
  initialProjects,
  initialInquiries,
  initialProfile,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [projects, setProjects] = useState<PublicProjectDTO[]>(initialProjects);
  const [inquiries, setInquiries] =
    useState<AdminInquiryDTO[]>(initialInquiries);
  const [profile, setProfile] = useState<ProfileData>(initialProfile);

  const [editingProject, setEditingProject] =
    useState<PublicProjectDTO | null>(null);
  const [selectedInquiry, setSelectedInquiry] =
    useState<AdminInquiryDTO | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState<string>("All");
  const [confirmDeleteProject, setConfirmDeleteProject] =
    useState<PublicProjectDTO | null>(null);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.isPublished).length;
  const draftProjects = totalProjects - publishedProjects;
  const totalInquiries = inquiries.length;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleProjectSaved = (saved: PublicProjectDTO, isEdit: boolean) => {
    if (isEdit) {
      setProjects((prev) =>
        prev.map((p) => (p._id === saved._id ? saved : p))
      );
      setEditingProject(null);
    } else {
      setProjects((prev) => [saved, ...prev]);
    }
    setActiveTab("projects");
  };

  const handleTogglePublish = async (project: PublicProjectDTO) => {
    const res = await fetch(`/api/projects/${project._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !project.isPublished }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects((prev) =>
        prev.map((p) => (p._id === project._id ? data.project : p))
      );
    }
  };

  const handleToggleFeatured = async (project: PublicProjectDTO) => {
    const res = await fetch(`/api/projects/${project._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !project.isFeatured }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects((prev) =>
        prev.map((p) => (p._id === project._id ? data.project : p))
      );
    }
  };

  const handleSetAsShowreel = async (project: PublicProjectDTO) => {
    const updatedProfile: ProfileData = {
      ...profile,
      heroVideoUrl: project.videoUrl,
      heroPosterUrl: project.thumbnailUrl,
    };
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedProfile),
    });
    if (res.ok) {
      setProfile(updatedProfile);
      setProfileMsg(`Set "${project.title}" as Hero Showreel.`);
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setProjects(next);

    await fetch("/api/projects/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((p) => p._id) }),
    });
  };

  const handleDeleteProject = async () => {
    if (!confirmDeleteProject) return;
    const res = await fetch(`/api/projects/${confirmDeleteProject._id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProjects((prev) =>
        prev.filter((p) => p._id !== confirmDeleteProject._id)
      );
    }
    setConfirmDeleteProject(null);
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: InquiryStatus
  ) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === id ? { ...inq, status } : inq))
      );
      if (selectedInquiry?._id === id) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status } : null));
      }
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setProfileMsg("Settings saved successfully.");
      } else {
        setProfileMsg(data.error || "Failed to save settings.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const asset = await uploadMediaToImageKit(file, "image");
      setProfile((prev) => ({
        ...prev,
        profileImage: asset.url,
        profileImageFileId: asset.fileId,
      }));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const filteredInquiries =
    inquiryFilter === "All"
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "projects", label: "My Projects", icon: FolderKanban },
    { id: "add-project", label: "Add New Project", icon: PlusCircle },
    { id: "inquiries", label: "Inquiries", icon: Inbox },
    { id: "profile", label: "Profile Settings", icon: UserCog },
    { id: "services", label: "Services", icon: Wrench },
    { id: "socials", label: "Social Links", icon: Link2 },
  ];

  return (
    <div className="min-h-screen bg-midnight text-text-primary lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-[rgba(149,172,192,0.14)] bg-deep-black lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-5 lg:border-b lg:border-[rgba(149,172,192,0.14)]">
          <div>
            <span className="font-display text-lg font-bold tracking-[0.08em]">
              ROHIT®
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ice-blue">
              Studio CMS
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-[rgba(149,172,192,0.2)] bg-dark-navy px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary hover:text-ice-blue"
          >
            View Site
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto px-3 pb-3 lg:flex-col lg:p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setActiveTab(item.id);
                }}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy text-text-primary border border-[rgba(149,172,192,0.25)]"
                    : "text-text-secondary hover:bg-dark-navy hover:text-text-primary border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 text-ice-blue" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-auto flex shrink-0 items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-950/30 lg:mt-6"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(149,172,192,0.12)] pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">
              Signed in as {adminEmail}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-text-primary sm:text-3xl">
              {editingProject
                ? `Edit: ${editingProject.title}`
                : navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          {profileMsg && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-ice-blue/35 bg-navy px-4 py-2 text-xs text-ice-blue">
              <CheckCircle2 className="h-4 w-4" />
              {profileMsg}
            </div>
          )}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Projects", value: totalProjects },
                { label: "Published Projects", value: publishedProjects },
                { label: "Draft Projects", value: draftProjects },
                { label: "Total Inquiries", value: totalInquiries },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-5"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-text-primary">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Projects */}
              <div className="rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">
                    Recent Projects
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("projects")}
                    className="font-mono text-xs text-ice-blue hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {projects.slice(0, 5).map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(149,172,192,0.12)] bg-midnight/70 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Image
                          src={p.thumbnailUrl}
                          alt={p.title}
                          width={64}
                          height={40}
                          unoptimized
                          className="h-10 w-16 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {p.title}
                          </p>
                          <p className="font-mono text-[10px] text-text-muted">
                            {p.category} • {p.aspectRatio}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-1 font-mono text-[10px] ${
                          p.isPublished
                            ? "bg-navy text-ice-blue"
                            : "bg-steel-blue/30 text-text-muted"
                        }`}
                      >
                        {p.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <p className="text-sm text-text-muted">
                      No projects uploaded yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Recent Inquiries */}
              <div className="rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">
                    Recent Inquiries
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("inquiries")}
                    className="font-mono text-xs text-ice-blue hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {inquiries.slice(0, 5).map((inq) => (
                    <div
                      key={inq._id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(149,172,192,0.12)] bg-midnight/70 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {inq.name}
                        </p>
                        <p className="truncate font-mono text-[10px] text-text-muted">
                          {inq.projectType} • {inq.email}
                        </p>
                      </div>
                      <span className="rounded-lg bg-navy px-2 py-1 font-mono text-[10px] text-ice-blue">
                        {inq.status}
                      </span>
                    </div>
                  ))}
                  {inquiries.length === 0 && (
                    <p className="text-sm text-text-muted">
                      No inquiries received yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MY PROJECTS TAB */}
        {activeTab === "projects" && !editingProject && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab("add-project")}
                className="inline-flex items-center gap-2 rounded-xl bg-ice-blue px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-midnight hover:bg-text-primary"
              >
                <Plus className="h-4 w-4" />
                Add New Project
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-12 text-center">
                <Film className="mx-auto h-8 w-8 text-ice-blue" />
                <p className="mt-3 text-sm text-text-secondary">
                  No projects yet. Upload your first edited video to showcase it on your portfolio.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {projects.map((project, index) => (
                  <div
                    key={project._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <Image
                        src={project.thumbnailUrl}
                        alt={project.title}
                        width={112}
                        height={64}
                        unoptimized
                        className="h-16 w-28 shrink-0 rounded-xl object-cover bg-midnight"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-semibold text-text-primary">
                            {project.title}
                          </h3>
                          <span className="rounded bg-navy px-2 py-0.5 font-mono text-[10px] text-ice-blue">
                            {project.aspectRatio}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-text-muted">
                          {project.category} • {project.year}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMoveProject(index, -1)}
                        disabled={index === 0}
                        title="Move Up"
                        className="rounded-lg border border-[rgba(149,172,192,0.16)] bg-midnight p-2 text-text-secondary hover:text-text-primary disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveProject(index, 1)}
                        disabled={index === projects.length - 1}
                        title="Move Down"
                        className="rounded-lg border border-[rgba(149,172,192,0.16)] bg-midnight p-2 text-text-secondary hover:text-text-primary disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePublish(project)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] ${
                          project.isPublished
                            ? "border-ice-blue/40 bg-navy text-ice-blue"
                            : "border-[rgba(149,172,192,0.16)] bg-midnight text-text-muted"
                        }`}
                      >
                        {project.isPublished ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Draft
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(project)}
                        title="Toggle Featured"
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                          project.isFeatured
                            ? "border-ice-blue/40 bg-navy text-ice-blue"
                            : "border-[rgba(149,172,192,0.16)] bg-midnight text-text-muted"
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSetAsShowreel(project)}
                        title="Set as Hero Showreel"
                        className="inline-flex items-center gap-1 rounded-lg border border-[rgba(149,172,192,0.16)] bg-midnight px-2.5 py-1.5 font-mono text-[11px] text-text-secondary hover:border-ice-blue hover:text-ice-blue"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Hero
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingProject(project)}
                        title="Edit Project"
                        className="rounded-lg border border-[rgba(149,172,192,0.16)] bg-midnight p-2 text-text-secondary hover:text-text-primary"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteProject(project)}
                        title="Delete Project"
                        className="rounded-lg border border-red-400/25 bg-midnight p-2 text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EDIT PROJECT VIEW */}
        {editingProject && (
          <ProjectForm
            initialProject={editingProject}
            onSaved={handleProjectSaved}
            onCancel={() => setEditingProject(null)}
          />
        )}

        {/* ADD NEW PROJECT TAB */}
        {activeTab === "add-project" && !editingProject && (
          <ProjectForm
            onSaved={handleProjectSaved}
            onCancel={() => setActiveTab("projects")}
          />
        )}

        {/* INQUIRIES TAB */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {["All", ...INQUIRY_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setInquiryFilter(st)}
                  className={`rounded-xl border px-3.5 py-2 font-mono text-xs ${
                    inquiryFilter === st
                      ? "border-ice-blue bg-navy text-text-primary"
                      : "border-[rgba(149,172,192,0.16)] bg-dark-navy text-text-secondary"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {filteredInquiries.map((inq) => (
                  <button
                    key={inq._id}
                    type="button"
                    onClick={() => setSelectedInquiry(inq)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      selectedInquiry?._id === inq._id
                        ? "border-ice-blue bg-navy"
                        : "border-[rgba(149,172,192,0.16)] bg-dark-navy hover:border-[rgba(149,172,192,0.35)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-text-primary">
                        {inq.name}
                      </span>
                      <span className="rounded-lg bg-midnight px-2.5 py-1 font-mono text-[10px] text-ice-blue">
                        {inq.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-text-muted">
                      {inq.email} • {inq.projectType}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-text-secondary">
                      {inq.message}
                    </p>
                  </button>
                ))}
                {filteredInquiries.length === 0 && (
                  <p className="rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-8 text-center text-sm text-text-muted">
                    No inquiries match this status filter.
                  </p>
                )}
              </div>

              <div className="lg:col-span-5">
                {selectedInquiry ? (
                  <div className="rounded-2xl border border-[rgba(149,172,192,0.18)] bg-dark-navy p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ice-blue">
                          {selectedInquiry.projectType}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold text-text-primary">
                          {selectedInquiry.name}
                        </h3>
                        <a
                          href={`mailto:${selectedInquiry.email}`}
                          className="text-sm text-ice-blue hover:underline"
                        >
                          {selectedInquiry.email}
                        </a>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-[rgba(149,172,192,0.12)] pt-4 text-sm">
                      <div>
                        <span className="font-mono text-[11px] text-text-muted">
                          Budget:
                        </span>{" "}
                        <span className="text-text-primary">
                          {selectedInquiry.budget || "Not specified"}
                        </span>
                      </div>
                      {selectedInquiry.projectDetails && (
                        <div>
                          <span className="font-mono text-[11px] text-text-muted">
                            Details:
                          </span>{" "}
                          <span className="text-text-secondary">
                            {selectedInquiry.projectDetails}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="font-mono text-[11px] text-text-muted">
                          Submitted:
                        </span>{" "}
                        <span className="text-text-secondary">
                          {new Date(selectedInquiry.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[rgba(149,172,192,0.12)] bg-midnight p-4 text-text-primary">
                        {selectedInquiry.message}
                      </div>
                    </div>

                    <div className="mt-5">
                      <label className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary">
                        Update Status
                      </label>
                      <select
                        value={selectedInquiry.status}
                        onChange={(e) =>
                          handleUpdateInquiryStatus(
                            selectedInquiry._id,
                            e.target.value as InquiryStatus
                          )
                        }
                        className="w-full rounded-xl border border-[rgba(149,172,192,0.2)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
                      >
                        {INQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-8 text-center text-sm text-text-muted">
                    Select an inquiry to view full details and update its status.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE SETTINGS TAB */}
        {activeTab === "profile" && (
          <div className="max-w-3xl space-y-6 rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6">
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-[rgba(149,172,192,0.24)] bg-midnight">
                {profile.profileImage ? (
                  <>
                    <Image
                      src={profile.profileImage}
                      alt={profile.name}
                      width={80}
                      height={80}
                      unoptimized
                      className="h-full w-full object-cover brightness-[0.94] contrast-[1.06] saturate-[0.78]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-navy/20 mix-blend-color"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-ice-blue">
                    R®
                  </div>
                )}
              </div>
              <label className="cursor-pointer rounded-xl border border-[rgba(149,172,192,0.24)] bg-midnight px-4 py-2.5 font-mono text-xs text-text-primary hover:border-ice-blue">
                {uploadingAvatar ? "Uploading..." : "Upload Profile Portrait"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                  Display Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                  Tagline / Designation
                </label>
                <input
                  type="text"
                  value={profile.tagline}
                  onChange={(e) =>
                    setProfile({ ...profile, tagline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Hero Headline
              </label>
              <input
                type="text"
                value={profile.heroHeadline}
                onChange={(e) =>
                  setProfile({ ...profile, heroHeadline: e.target.value })
                }
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Hero Description
              </label>
              <textarea
                rows={2}
                value={profile.heroDescription}
                onChange={(e) =>
                  setProfile({ ...profile, heroDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Biography
              </label>
              <textarea
                rows={4}
                value={profile.biography}
                onChange={(e) =>
                  setProfile({ ...profile, biography: e.target.value })
                }
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Editing Software (Creative Toolkit)
              </label>
              <div className="space-y-2">
                {profile.softwareTools.map((tool, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={tool.name}
                      onChange={(e) => {
                        const updated = [...profile.softwareTools];
                        updated[idx] = { ...tool, name: e.target.value };
                        setProfile({ ...profile, softwareTools: updated });
                      }}
                      placeholder="Software name"
                      className="flex-1 rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-3 py-2 text-sm text-text-primary"
                    />
                    <input
                      type="text"
                      value={tool.role || ""}
                      onChange={(e) => {
                        const updated = [...profile.softwareTools];
                        updated[idx] = { ...tool, role: e.target.value };
                        setProfile({ ...profile, softwareTools: updated });
                      }}
                      placeholder="Role (optional)"
                      className="flex-1 rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-3 py-2 text-sm text-text-primary"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          softwareTools: profile.softwareTools.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="rounded-xl border border-red-400/25 bg-midnight px-3 text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      softwareTools: [
                        ...profile.softwareTools,
                        { name: "", role: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-ice-blue hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Software Tool
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-ice-blue px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-midnight hover:bg-text-primary disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Profile Settings
            </button>
          </div>
        )}

        {/* SERVICES TAB */}
        {activeTab === "services" && (
          <div className="max-w-4xl space-y-4">
            {profile.services.map((srv, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-5"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    value={srv.title}
                    onChange={(e) => {
                      const next = [...profile.services];
                      next[idx] = { ...srv, title: e.target.value };
                      setProfile({ ...profile, services: next });
                    }}
                    placeholder="Service title"
                    className="rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-3 py-2 text-sm text-text-primary sm:col-span-2"
                  />
                  <select
                    value={srv.icon}
                    onChange={(e) => {
                      const next = [...profile.services];
                      next[idx] = { ...srv, icon: e.target.value };
                      setProfile({ ...profile, services: next });
                    }}
                    className="rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-3 py-2 text-sm text-text-primary"
                  >
                    {SERVICE_ICONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-3 flex gap-3">
                  <textarea
                    rows={2}
                    value={srv.description}
                    onChange={(e) => {
                      const next = [...profile.services];
                      next[idx] = { ...srv, description: e.target.value };
                      setProfile({ ...profile, services: next });
                    }}
                    className="flex-1 rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-3 py-2 text-sm text-text-primary"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        services: profile.services.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-xl border border-red-400/25 bg-midnight px-3 text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    services: [
                      ...profile.services,
                      { title: "", description: "", icon: "Film" },
                    ],
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-[rgba(149,172,192,0.25)] bg-dark-navy px-4 py-2.5 font-mono text-xs text-ice-blue"
              >
                <Plus className="h-4 w-4" /> Add Service
              </button>

              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-ice-blue px-6 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-midnight"
              >
                {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Services
              </button>
            </div>
          </div>
        )}

        {/* SOCIAL LINKS TAB */}
        {activeTab === "socials" && (
          <div className="max-w-2xl space-y-5 rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Contact Email
              </label>
              <input
                type="email"
                value={profile.contactEmail}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    contactEmail: e.target.value,
                    socialLinks: {
                      ...profile.socialLinks,
                      email: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={profile.whatsappNumber}
                onChange={(e) =>
                  setProfile({ ...profile, whatsappNumber: e.target.value })
                }
                placeholder="+91 ..."
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                Instagram URL
              </label>
              <input
                type="url"
                value={profile.socialLinks.instagram}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      instagram: e.target.value,
                    },
                  })
                }
                placeholder="https://instagram.com/..."
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                YouTube URL
              </label>
              <input
                type="url"
                value={profile.socialLinks.youtube}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      youtube: e.target.value,
                    },
                  })
                }
                placeholder="https://youtube.com/..."
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-text-secondary">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={profile.socialLinks.linkedin}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      linkedin: e.target.value,
                    },
                  })
                }
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-2.5 text-sm text-text-primary"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-ice-blue px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-midnight"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Social Links
            </button>
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      {confirmDeleteProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/85 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-[rgba(149,172,192,0.25)] bg-dark-navy p-6">
            <h3 className="font-display text-lg font-bold text-text-primary">
              Delete Project Permanently?
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              This will remove{" "}
              <strong className="text-text-primary">
                {confirmDeleteProject.title}
              </strong>{" "}
              from MongoDB and delete its associated media assets from ImageKit.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteProject(null)}
                className="rounded-xl border border-[rgba(149,172,192,0.2)] bg-midnight px-4 py-2 font-mono text-xs text-text-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProject}
                className="rounded-xl bg-red-500 px-4 py-2 font-mono text-xs font-medium text-white hover:bg-red-600"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
