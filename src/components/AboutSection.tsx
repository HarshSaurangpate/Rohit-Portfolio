"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Clapperboard, Clock, Compass } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/media-url";
import type { ProfileData } from "@/lib/defaults";

interface AboutSectionProps {
  profile: ProfileData;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative border-t border-[rgba(149,172,192,0.1)] bg-midnight py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait / Visual Frame */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[rgba(149,172,192,0.18)] bg-gradient-surface p-3 shadow-2xl">
              <div className="relative w-full overflow-hidden rounded-xl bg-dark-navy">
                {profile.profileImage ? (
                  <div className="relative w-full overflow-hidden">
                    <Image
                      src={getOptimizedImageUrl(profile.profileImage, 1000)}
                      alt={`${profile.name} — Video Editor`}
                      width={1000}
                      height={1000}
                      unoptimized
                      className="block h-auto w-full object-contain brightness-[0.94] contrast-[1.06] saturate-[0.78]"
                    />
                    {/* Midnight Network cinematic colour grade & vignette */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-navy/20 mix-blend-color"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-midnight/20"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[rgba(149,172,192,0.16)] rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center bg-gradient-midnight p-8 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[rgba(149,172,192,0.22)] bg-navy font-display text-3xl font-bold tracking-wider text-ice-blue">
                      R®
                    </div>
                    <p className="mt-5 font-mono text-xs uppercase tracking-[0.2em] text-text-muted">
                      {profile.name}
                    </p>
                    <p className="mt-2 text-xs text-text-muted">
                      Portrait configurable from Admin Profile Settings
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-[rgba(149,172,192,0.12)] bg-midnight/80 px-4 py-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                  Experience
                </span>
                <span className="font-mono text-xs font-medium text-ice-blue">
                  {profile.experienceLabel || "6–12 Months"}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Editorial Story & Creative Philosophy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
              About {profile.name}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-text-primary sm:text-5xl">
              BEHIND THE FRAMES.
            </h2>

            <p className="mt-6 text-base leading-relaxed text-text-secondary sm:text-lg">
              {profile.biography}
            </p>

            {profile.creativeApproach && (
              <div className="mt-8 rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-6">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ice-blue">
                  <Compass className="h-4 w-4" />
                  Creative Philosophy
                </div>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {profile.creativeApproach}
                </p>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy/80 p-5">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ice-blue">
                  <Clock className="h-4 w-4" />
                  Editing Experience
                </div>
                <p className="mt-2 font-display text-lg font-semibold text-text-primary">
                  {profile.experienceLabel || "6–12 Months"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Focused hands-on editing across short-form, YouTube, and cinematic storytelling.
                </p>
              </div>

              <div className="rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy/80 p-5">
                <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ice-blue">
                  <Clapperboard className="h-4 w-4" />
                  Editing Focus
                </div>
                <p className="mt-2 font-display text-lg font-semibold text-text-primary">
                  Rhythm, Colour &amp; Sound
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Intentional pacing, clean transitions, and mood-driven visual finishing.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
