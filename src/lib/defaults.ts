export const PROJECT_CATEGORIES = [
  "Reels & Shorts",
  "YouTube",
  "Cinematic",
  "Commercial",
  "Motion Graphics",
  "Other",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const INQUIRY_PROJECT_TYPES = [
  "Reels & Shorts",
  "YouTube Editing",
  "Cinematic Video",
  "Commercial",
  "Motion Graphics",
  "Other",
] as const;

export type InquiryProjectType = (typeof INQUIRY_PROJECT_TYPES)[number];

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Progress",
  "Completed",
  "Archived",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface ServiceItem {
  title: string;
  description: string;
  icon: string;
}

export interface SoftwareToolItem {
  name: string;
  role?: string;
}

export interface ProfileData {
  name: string;
  tagline: string;
  biography: string;
  experienceLabel: string;
  creativeApproach: string;
  profileImage: string;
  profileImageFileId?: string;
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
}

export const DEFAULT_PROFILE: ProfileData = {
  name: "Rohit",
  tagline: "VIDEO EDITOR / VISUAL STORYTELLER",
  biography:
    "Hey, I'm Rohit — a video editor passionate about transforming raw footage into engaging visual stories. I enjoy working with rhythm, colour, transitions, sound and storytelling to create content that connects with people.",
  experienceLabel: "6–12 Months",
  creativeApproach:
    "Every cut serves the story. From pacing and rhythm to colour tone and sound design, I focus on intentional editing that elevates raw clips into memorable visual narratives.",
  profileImage: "/images/rohit-profile.jpg",
  profileImageFileId: "",
  heroHeadline: "I TURN RAW FOOTAGE INTO STORIES.",
  heroDescription:
    "Crafting visual experiences through creative editing, cinematic storytelling and attention to every frame.",
  heroVideoUrl: "",
  heroPosterUrl: "",
  contactEmail: process.env.CONTACT_EMAIL || "",
  whatsappNumber: "",
  socialLinks: {
    instagram: "",
    youtube: "",
    linkedin: "",
    email: process.env.CONTACT_EMAIL || "",
  },
  softwareTools: [
    { name: "Adobe Premiere Pro", role: "Primary Timeline & Editing" },
    { name: "Adobe After Effects", role: "Motion Graphics & Compositing" },
    { name: "DaVinci Resolve", role: "Colour Grading & Finishing" },
    { name: "Adobe Photoshop", role: "Thumbnails & Graphic Assets" },
    { name: "CapCut", role: "Rapid Social & Short-Form Cuts" },
  ],
  services: [
    {
      title: "Video Editing",
      description:
        "Structured narrative assembly, clean pacing, and rhythmic cutting tailored to your footage and audience.",
      icon: "Film",
    },
    {
      title: "Instagram Reels and Shorts",
      description:
        "High-retention vertical edits built with crisp hooks, dynamic captions, and beat-synced pacing.",
      icon: "Smartphone",
    },
    {
      title: "YouTube Video Editing",
      description:
        "Engaging long-form storytelling with seamless B-roll integration, retention pacing, and clean audio.",
      icon: "Youtube",
    },
    {
      title: "Cinematic Editing",
      description:
        "Atmospheric visual storytelling with deliberate pacing, emotional arcs, and filmic composition.",
      icon: "Clapperboard",
    },
    {
      title: "Colour Grading",
      description:
        "Balanced exposure, cohesive mood, and cinematic colour palettes that give every frame depth.",
      icon: "Palette",
    },
    {
      title: "Motion Graphics",
      description:
        "Clean lower thirds, kinetic typography, title sequences, and custom visual callouts.",
      icon: "Layers",
    },
    {
      title: "Transitions and Visual Effects",
      description:
        "Purposeful scene transitions, speed ramps, and subtle compositing that enhance flow without distraction.",
      icon: "Sparkles",
    },
    {
      title: "Sound Design",
      description:
        "Layered ambience, crisp foley, whooshes, and balanced dialogue mixing that bring visuals to life.",
      icon: "Volume2",
    },
  ],
};

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function computeAspectRatioLabel(width: number, height: number): string {
  if (!width || !height || width <= 0 || height <= 0) {
    return "16:9";
  }
  const ratio = width / height;
  const known: Array<{ label: string; value: number }> = [
    { label: "16:9", value: 16 / 9 },
    { label: "9:16", value: 9 / 16 },
    { label: "1:1", value: 1 },
    { label: "4:5", value: 4 / 5 },
    { label: "4:3", value: 4 / 3 },
    { label: "21:9", value: 21 / 9 },
  ];

  for (const k of known) {
    if (Math.abs(ratio - k.value) < 0.03) {
      return k.label;
    }
  }

  const divisor = gcd(width, height);
  const w = Math.round(width / divisor);
  const h = Math.round(height / divisor);
  if (w <= 32 && h <= 32) {
    return `${w}:${h}`;
  }
  return `${ratio.toFixed(2)}:1`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
