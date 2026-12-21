"use client";

import { motion } from "motion/react";
import {
  Clapperboard,
  Film,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
  Video,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import type { ServiceItem } from "@/lib/defaults";

const ICON_MAP: Record<string, LucideIcon> = {
  Film,
  Smartphone,
  Youtube: Video,
  Clapperboard,
  Palette,
  Layers,
  Sparkles,
  Volume2,
};

interface ServicesSectionProps {
  services: ServiceItem[];
}

export function ServicesSection({ services }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative border-t border-[rgba(149,172,192,0.1)] bg-deep-black py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
            Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-text-primary sm:text-5xl">
            WHAT I BRING TO THE FRAME.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = ICON_MAP[service.icon] || Film;
            return (
              <motion.div
                key={`${service.title}-${index}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
                whileHover={{ y: -4 }}
                className="group flex flex-col justify-between rounded-2xl border border-[rgba(149,172,192,0.14)] bg-navy p-6 transition-colors duration-300 hover:border-[rgba(149,172,192,0.4)] hover:bg-slate-navy"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(149,172,192,0.2)] bg-dark-navy text-ice-blue transition-colors group-hover:border-ice-blue/50 group-hover:text-text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-text-primary">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 h-px w-full bg-[rgba(149,172,192,0.1)] transition-colors group-hover:bg-[rgba(149,172,192,0.28)]" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
