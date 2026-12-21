"use client";

import { motion } from "motion/react";
import { MonitorPlay } from "lucide-react";
import type { SoftwareToolItem } from "@/lib/defaults";

interface ToolkitSectionProps {
  tools: SoftwareToolItem[];
}

export function ToolkitSection({ tools }: ToolkitSectionProps) {
  if (!tools || tools.length === 0) return null;

  return (
    <section className="relative border-t border-[rgba(149,172,192,0.1)] bg-midnight py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
              Creative Toolkit
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-text-primary sm:text-4xl">
              SOFTWARE &amp; WORKFLOW.
            </h2>
          </div>
          <p className="max-w-md text-sm text-text-secondary">
            The post-production suite used to assemble, grade, animate, and finish every project.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {tools.map((tool, index) => (
            <motion.div
              key={`${tool.name}-${index}`}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="flex flex-col justify-between rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-5 transition-colors hover:border-[rgba(149,172,192,0.35)] hover:bg-navy"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <MonitorPlay className="h-4 w-4 text-ice-blue" />
              </div>
              <div className="mt-4">
                <h3 className="font-display text-base font-semibold text-text-primary">
                  {tool.name}
                </h3>
                {tool.role && (
                  <p className="mt-1 text-xs text-text-secondary">{tool.role}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
