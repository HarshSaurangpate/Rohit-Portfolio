"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import type { ProfileData } from "@/lib/defaults";

interface HeroSectionProps {
  profile: ProfileData;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const hasShowreel = Boolean(profile.heroVideoUrl);

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-midnight pt-20 pb-16"
    >
      {/* Background Showreel or Midnight Atmospheric Canvas */}
      {hasShowreel ? (
        <motion.div
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <video
            src={profile.heroVideoUrl}
            poster={profile.heroPosterUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-45"
          />
        </motion.div>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-gradient-midnight"
        >
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(149,172,192,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(149,172,192,0.06) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
        </div>
      )}

      {/* Dark Overlay + Subtle Midnight Radial Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-b from-midnight/80 via-midnight/65 to-midnight"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-glow"
      />

      {/* Hero Content */}
      <div className="relative z-20 mx-auto max-w-6xl px-5 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[rgba(149,172,192,0.2)] bg-dark-navy/75 px-4 py-1.5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ice-blue" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ice-blue sm:text-xs">
            {profile.tagline}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="mx-auto max-w-5xl font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-text-primary sm:text-6xl lg:text-7xl"
        >
          {profile.heroHeadline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg"
        >
          {profile.heroDescription}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.36 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            href="#work"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-ice-blue px-7 py-3.5 font-mono text-xs font-medium tracking-[0.12em] text-midnight transition-colors hover:bg-text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice-blue"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            EXPLORE MY WORK
          </motion.a>

          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            href="#contact"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[rgba(149,172,192,0.28)] bg-dark-navy/80 px-7 py-3.5 font-mono text-xs font-medium tracking-[0.12em] text-text-primary transition-colors hover:border-[rgba(149,172,192,0.5)] hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice-blue"
          >
            LET&apos;S WORK TOGETHER
            <ArrowUpRight className="h-4 w-4 text-ice-blue" />
          </motion.a>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#work"
        aria-label="Scroll to Selected Works"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-text-muted transition-colors hover:text-ice-blue"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.div>
      </motion.a>
    </section>
  );
}
