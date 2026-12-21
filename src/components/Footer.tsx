"use client";

import { ArrowUp, Mail } from "lucide-react";
import type { ProfileData } from "@/lib/defaults";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface FooterProps {
  profile: ProfileData;
}

export function Footer({ profile }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const emailLink = profile.socialLinks?.email || profile.contactEmail;

  const socials = [
    {
      label: "Instagram",
      href: profile.socialLinks?.instagram,
      icon: InstagramIcon,
    },
    {
      label: "YouTube",
      href: profile.socialLinks?.youtube,
      icon: YoutubeIcon,
    },
    {
      label: "LinkedIn",
      href: profile.socialLinks?.linkedin,
      icon: LinkedinIcon,
    },
    {
      label: "Email",
      href: emailLink ? `mailto:${emailLink}` : "",
      icon: Mail,
    },
  ];

  return (
    <footer className="border-t border-[rgba(149,172,192,0.14)] bg-deep-black py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-center">
          <div>
            <a
              href="#home"
              className="font-display text-xl font-bold tracking-[0.08em] text-text-primary"
            >
              ROHIT®
            </a>
            <p className="mt-2 text-sm text-text-secondary">
              Editing stories. Creating experiences.
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap gap-6">
            <a
              href="#home"
              className="text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Home
            </a>
            <a
              href="#work"
              className="text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Work
            </a>
            <a
              href="#about"
              className="text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              About
            </a>
            <a
              href="#services"
              className="text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Services
            </a>
            <a
              href="#contact"
              className="text-sm text-text-secondary transition-colors hover:text-text-primary"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {socials.map((item) => {
              const Icon = item.icon;
              if (!item.href) {
                return (
                  <span
                    key={item.label}
                    title={`${item.label} (not configured)`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.1)] bg-dark-navy/50 text-text-muted opacity-50"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                );
              }
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.label === "Email" ? undefined : "_blank"}
                  rel={item.label === "Email" ? undefined : "noopener noreferrer"}
                  aria-label={item.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.16)] bg-dark-navy text-text-secondary transition-colors hover:border-[rgba(149,172,192,0.4)] hover:text-ice-blue"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[rgba(149,172,192,0.1)] pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-text-muted">
            © {currentYear} ROHIT®. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-xl border border-[rgba(149,172,192,0.16)] bg-dark-navy px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-text-secondary transition-colors hover:border-[rgba(149,172,192,0.4)] hover:text-text-primary"
          >
            Back to Top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
