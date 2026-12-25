"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Download, Loader2, Mail, Send } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { scrollState } from "@/lib/scrollState";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const { contact, links, profile } = portfolioData;
  const hasEmail = Boolean(links.email.trim());
  const hasLinkedin = Boolean(links.linkedinUrl.trim());
  const hasGithub = Boolean(links.githubUrl.trim());
  const hasResume = Boolean(links.resumeUrl.trim());

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = "Please enter a message (at least 10 characters).";
    }
    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Honeypot against automated spam
    if (botcheck.trim().length > 0) {
      setStatus("success");
      setStatusMessage("Message received. Thank you.");
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("idle");
      return;
    }

    setErrors({});

    if (!contact.web3formsAccessKey.trim()) {
      setStatus("error");
      setStatusMessage(
        "Contact form is not yet configured (add web3formsAccessKey in src/data/portfolio.ts)."
      );
      return;
    }

    setStatus("submitting");
    setStatusMessage("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: contact.web3formsAccessKey,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          subject: `Portfolio inquiry from ${name.trim()}`,
          from_name: `${profile.name} Portfolio`,
          botcheck: "",
        }),
      });

      const result = (await response.json()) as { success?: boolean; message?: string };

      if (response.ok && result.success) {
        scrollState.contactSuccessAt = performance.now();
        setStatus("success");
        setStatusMessage("200 OK — Message sent successfully. Thank you for reaching out.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
        setStatusMessage(
          result.message || "Unable to send your message right now. Please try again."
        );
      }
    } catch {
      setStatus("error");
      setStatusMessage("Network error while sending message. Please check your connection.");
    }
  };

  return (
    <section
      id="contact"
      data-chapter="contact"
      aria-labelledby="contact-heading"
      className="mx-auto max-w-7xl scroll-mt-24 border-t border-[#f4efe6]/10 px-6 py-16 lg:px-10 lg:py-24"
    >
      {/* Keep heading & form in the left half so the Server Endpoint sits in the open right half beside the heading */}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-6">
          <div>
            <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              Chapter 05 — Endpoint
            </p>
            <h2
              id="contact-heading"
              className="font-display mt-3 text-4xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-5xl"
            >
              {contact.heading}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#a39b8f]">
              {contact.subheading}
            </p>
          </div>

          <div className="border border-[#f4efe6]/12 bg-[#141210]/90 p-6 sm:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Honeypot against spam */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="botcheck">Do not fill this field</label>
                <input
                  id="botcheck"
                  name="botcheck"
                  type="checkbox"
                  tabIndex={-1}
                  checked={Boolean(botcheck)}
                  onChange={(e) => setBotcheck(e.target.checked ? "1" : "")}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="font-mono-label mb-2 block text-[11px] tracking-[0.18em] text-[#a39b8f] uppercase"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    placeholder="Your name"
                    className="w-full border border-[#f4efe6]/15 bg-[#0b0a09] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#6e675d] transition-colors focus:border-accent focus:outline-none"
                  />
                  {errors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-xs text-rose-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="font-mono-label mb-2 block text-[11px] tracking-[0.18em] text-[#a39b8f] uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    placeholder="you@example.com"
                    className="w-full border border-[#f4efe6]/15 bg-[#0b0a09] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#6e675d] transition-colors focus:border-accent focus:outline-none"
                  />
                  {errors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-xs text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="font-mono-label mb-2 block text-[11px] tracking-[0.18em] text-[#a39b8f] uppercase"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "contact-message-error" : undefined}
                  placeholder="Share details about your team, project, or opportunity..."
                  className="w-full resize-y border border-[#f4efe6]/15 bg-[#0b0a09] px-4 py-3 text-sm text-[#f4efe6] placeholder:text-[#6e675d] transition-colors focus:border-accent focus:outline-none"
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {status === "success" && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {status === "error" && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 border border-rose-500/45 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="font-mono-label inline-flex items-center justify-center gap-2.5 bg-accent px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] uppercase transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {(hasEmail || hasLinkedin || hasGithub || hasResume) && (
            <div className="flex flex-wrap gap-3 pt-2">
              {hasEmail && (
                <a
                  href={`mailto:${links.email}`}
                  className="font-mono-label inline-flex items-center gap-2.5 border border-[#f4efe6]/15 bg-[#141210] px-4 py-3 text-xs tracking-wider text-[#f4efe6] transition-colors hover:border-accent"
                >
                  <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{links.email}</span>
                </a>
              )}

              {hasLinkedin && (
                <a
                  href={links.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/15 bg-[#141210] px-4 py-3 text-xs tracking-wider text-[#f4efe6] uppercase transition-colors hover:border-accent"
                >
                  <LinkedInIcon className="h-3.5 w-3.5 text-accent" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3 w-3 text-[#6e675d]" aria-hidden="true" />
                </a>
              )}

              {hasGithub && (
                <a
                  href={links.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/15 bg-[#141210] px-4 py-3 text-xs tracking-wider text-[#f4efe6] uppercase transition-colors hover:border-accent"
                >
                  <GitHubIcon className="h-3.5 w-3.5 text-accent" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3 w-3 text-[#6e675d]" aria-hidden="true" />
                </a>
              )}

              {hasResume && (
                <a
                  href={links.resumeUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-label inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-4 py-3 text-xs tracking-wider text-[#f4efe6] uppercase transition-colors hover:border-accent hover:bg-accent/20"
                >
                  <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Resume</span>
                </a>
              )}
            </div>
          )}
        </div>

        <div className="hidden min-h-[380px] lg:col-span-6 lg:block" aria-hidden="true" />
      </div>
    </section>
  );
}
