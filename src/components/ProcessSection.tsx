"use client";

import { motion } from "motion/react";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "UNDERSTAND",
    description: "Understand the brief, audience and creative direction.",
  },
  {
    number: "02",
    title: "CREATE",
    description: "Organize footage and develop the story.",
  },
  {
    number: "03",
    title: "REFINE",
    description: "Polish colour, sound, transitions and details.",
  },
  {
    number: "04",
    title: "DELIVER",
    description: "Deliver the final video in the appropriate format.",
  },
];

export function ProcessSection() {
  return (
    <section className="relative border-t border-[rgba(149,172,192,0.1)] bg-deep-black py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
            Creative Process
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-text-primary sm:text-5xl">
            FROM RAW TO REMARKABLE.
          </h2>
        </motion.div>

        <div className="relative mt-14">
          {/* Desktop Timeline Connector */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-8 left-0 right-0 h-px bg-[rgba(149,172,192,0.16)]"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative flex flex-col rounded-2xl border border-[rgba(149,172,192,0.14)] bg-navy p-6 transition-colors hover:border-[rgba(149,172,192,0.38)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ice-blue/35 bg-dark-navy font-mono text-xs font-medium text-ice-blue">
                    {step.number}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-text-muted">
                    Step {step.number}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-text-primary">
                  {step.number} — {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
