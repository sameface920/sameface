"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SfLogo } from "@/components/sf/SfLogo";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./ContactClient.module.css";

interface FormData {
  name: string;
  email: string;
  company: string;
  inquiryType: string;
  message: string;
}

const INQUIRY_TYPES = [
  { value: "sales", label: "Sales / Enterprise Inquiry" },
  { value: "support", label: "Technical Support" },
  { value: "partnership", label: "Partnership / Business Development" },
  { value: "press", label: "Press / Media Inquiry" },
  { value: "careers", label: "Careers" },
  { value: "other", label: "Other" },
];

export default function ContactClient() {
  const config = getLaunchConfig();
  const [formData, setFormData] = React.useState<FormData>({
    name: "",
    email: "",
    company: "",
    inquiryType: "sales",
    message: "",
  });
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errors, setErrors] = React.useState<Partial<FormData>>({});

  const validateForm = (data: FormData): Partial<FormData> => {
    const errors: Partial<FormData> = {};
    if (!data.name.trim()) errors.name = "Name is required";
    if (!data.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      errors.email = "Invalid email address";
    if (!data.message.trim()) errors.message = "Message is required";
    else if (data.message.trim().length < 20)
      errors.message = "Message must be at least 20 characters";
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      return;
    }
    setStatus("submitting");
    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setStatus("success");
      setFormData({ name: "", email: "", company: "", inquiryType: "sales", message: "" });
    } catch {
      setStatus("error");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <section id="contact" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
          Get in Touch
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
          Get in Touch
        </h2>
        <p className="text-sm sm:text-base text-sf-text-muted">
          Whether you have a question about our platform, want to partner with us, or just want to say hello — we'd love to hear from you.
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        {status === "success" ? (
          <div className="p-8 rounded-sf-xl bg-sf-success-subtle border border-sf-success/20 text-center">
            <div className="text-4xl mb-4">✓</div>
            <h3 className="text-xl font-bold font-sf-heading text-sf-success mb-2">Message Sent!</h3>
            <p className="text-sf-text-muted">
              Thanks for reaching out. We'll get back to you within 24 hours.
            </p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-medium text-sm transition-colors"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-sf-text mb-2">
                  Full Name <span className="text-sf-error">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-sf-md border bg-sf-surface text-sf-text placeholder-sf-text-muted focus:outline-none focus:ring-2 focus:ring-sf-focus-ring ${
                    errors.name ? "border-sf-error" : "border-sf-border"
                  }`}
                  placeholder="Your full name"
                  required
                  autoComplete="name"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-sf-error">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-sf-text mb-2">
                  Email Address <span className="text-sf-error">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-sf-md border bg-sf-surface text-sf-text placeholder-sf-text-muted focus:outline-none focus:ring-2 focus:ring-sf-focus-ring ${
                    errors.email ? "border-sf-error" : "border-sf-border"
                  }`}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-sf-error">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
                <label htmlFor="company" className="block text-sm font-medium text-sf-text mb-2">
                  Company / Organization
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-sf-md border-sf-border bg-sf-surface text-sf-text placeholder-sf-text-muted focus:outline-none focus:ring-2 focus:ring-sf-focus-ring"
                  placeholder="Your company or organization"
                />
              </div>

              <div>
                <label htmlFor="inquiryType" className="block text-sm font-medium text-sf-text mb-2">
                  Inquiry Type <span className="text-sf-error">*</span>
                </label>
                <select
                  id="inquiryType"
                  name="inquiryType"
                  value={formData.inquiryType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-sf-md border-sf-border bg-sf-surface text-sf-text focus:outline-none focus:ring-2 focus:ring-sf-focus-ring"
                  required
                >
                  <option value="">Select inquiry type</option>
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-sf-text mb-2">
                  Message <span className="text-sf-error">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={6}
                  className="w-full px-4 py-3 rounded-sf-md border-sf-border bg-sf-surface text-sf-text placeholder-sf-text-muted focus:outline-none focus:ring-2 focus:ring-sf-focus-ring resize-none"
                  placeholder="Tell us about your project, question, or how we can help..."
                  required
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-sf-error">{errors.message}</p>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-sf-md bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-sm shadow-sf-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Additional Contact Info */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-sf-xl border border-sf-border bg-sf-surface text-center">
            <div className="text-3xl mb-3">📧</div>
            <h3 className="text-lg font-bold font-sf-heading text-sf-text mb-2">Email Us</div>
            <p className="text-sf-text-muted">support@sameface.ai</p>
            <a
              href="mailto:support@sameface.ai"
              className="mt-3 inline-block text-sf-brand font-medium text-sm hover:text-sf-brand-hover"
            >
              Send Email
            </a>
          </div>

          <div className="p-6 rounded-sf-xl border border-sf-border bg-sf-surface text-center">
            <div className="text-3xl mb-3">💬</div>
            <h3 className="text-lg font-bold font-sf-heading text-sf-text mb-2">Discord Community</div>
            <p className="text-sf-text-muted mb-4">Join 2,000+ creators in our Discord</p>
            <a
              href="https://discord.gg/sameface"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-medium text-sm transition-colors"
            >
              Join Discord
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>

          <div className="p-6 rounded-sf-xl border border-sf-border bg-sf-surface text-center">
            <div className="text-3xl mb-3">📞</div>
            <h3 className="text-lg font-bold font-sf-heading text-sf-text mb-2">Enterprise Sales</h3>
            <p className="text-sf-text-muted mb-4">For enterprise partnerships and volume licensing</p>
            <a
              href="mailto:enterprise@sameface.in"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-medium text-sm transition-colors"
            >
              Contact Sales
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}