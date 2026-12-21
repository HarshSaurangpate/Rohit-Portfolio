"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Send,
} from "lucide-react";
import { INQUIRY_PROJECT_TYPES, type ProfileData } from "@/lib/defaults";

interface ContactSectionProps {
  profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState<string>("Reels & Shorts");
  const [budget, setBudget] = useState("");
  const [projectDetails, setProjectDetails] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const mountedAtRef = useRef<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setStatus(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          projectType,
          budget,
          projectDetails,
          message,
          website,
          submittedAtClient: mountedAtRef.current,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || "Unable to submit your inquiry. Please try again.",
        });
        return;
      }

      setStatus({
        type: "success",
        text: "Inquiry received! Thank you for reaching out — Rohit will review your project details and respond shortly.",
      });
      setName("");
      setEmail("");
      setBudget("");
      setProjectDetails("");
      setMessage("");
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending your inquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const displayEmail = profile.contactEmail || profile.socialLinks?.email;
  const whatsappClean = profile.whatsappNumber?.replace(/[^\d+]/g, "");

  return (
    <section
      id="contact"
      className="relative border-t border-[rgba(149,172,192,0.1)] bg-midnight py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
              Start a Project
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-text-primary sm:text-5xl">
              LET&apos;S CREATE SOMETHING WORTH WATCHING.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-text-secondary">
              Share your footage goals, timeline, and creative direction. Whether it&apos;s a high-retention reel, YouTube episode, or cinematic edit, let&apos;s build something memorable.
            </p>

            <div className="mt-8 space-y-4">
              {displayEmail && (
                <a
                  href={`mailto:${displayEmail}`}
                  className="flex items-center gap-4 rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-4 transition-colors hover:border-[rgba(149,172,192,0.38)] hover:bg-navy"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-ice-blue">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                      Direct Email
                    </p>
                    <p className="text-sm font-medium text-text-primary">
                      {displayEmail}
                    </p>
                  </div>
                </a>
              )}

              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean.replace(/^\+/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-[rgba(149,172,192,0.14)] bg-dark-navy p-4 transition-colors hover:border-[rgba(149,172,192,0.38)] hover:bg-navy"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-ice-blue">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                      WhatsApp
                    </p>
                    <p className="text-sm font-medium text-text-primary">
                      {profile.whatsappNumber}
                    </p>
                  </div>
                </a>
              )}
            </div>
          </motion.div>

          {/* Right Column Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[rgba(149,172,192,0.16)] bg-dark-navy p-6 sm:p-8"
            >
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                  >
                    Full Name *
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-ice-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                  >
                    Email Address *
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-ice-blue focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-type"
                    className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                  >
                    Project Type *
                  </label>
                  <select
                    id="inquiry-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary transition-colors focus:border-ice-blue focus:outline-none"
                  >
                    {INQUIRY_PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-budget"
                    className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                  >
                    Budget Range (Optional)
                  </label>
                  <input
                    id="inquiry-budget"
                    type="text"
                    maxLength={80}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. $200 – $500 / Flexible"
                    className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-ice-blue focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="inquiry-details"
                  className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                >
                  Project Details (Optional)
                </label>
                <input
                  id="inquiry-details"
                  type="text"
                  maxLength={1000}
                  value={projectDetails}
                  onChange={(e) => setProjectDetails(e.target.value)}
                  placeholder="Approximate length, aspect ratio, deadline, or reference style"
                  className="w-full rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-ice-blue focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="inquiry-message"
                  className="mb-2 block font-mono text-xs uppercase tracking-[0.12em] text-text-secondary"
                >
                  Message *
                </label>
                <textarea
                  id="inquiry-message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project, raw footage, and the story you want to tell..."
                  className="w-full resize-y rounded-xl border border-[rgba(149,172,192,0.18)] bg-midnight px-4 py-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-ice-blue focus:outline-none"
                />
              </div>

              {status && (
                <div
                  role="alert"
                  className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    status.type === "success"
                      ? "border-ice-blue/40 bg-navy text-text-primary"
                      : "border-red-400/35 bg-red-950/30 text-red-200"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ice-blue" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <div className="mt-6">
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-ice-blue px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-midnight transition-colors hover:bg-text-primary disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Inquiry...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Project Inquiry
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
