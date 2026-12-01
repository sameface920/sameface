"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SfThemeToggle } from "@/components/sf/SfThemeToggle";
import styles from "./Hero.module.css";

interface HeroProps {
  onScrollToStudio: () => void;
}

const TRUST_LOGOS = [
  { name: "NVIDIA Inception", logo: "🟢", href: "https://www.nvidia.com/en-us/inception/" },
  { name: "Firebase", logo: "🔥", href: "https://firebase.google.com/" },
  { name: "Vercel", logo: "▲", href: "https://vercel.com/" },
  { name: "Sentry", logo: "🔍", href: "https://sentry.io/" },
  { name: "Playwright", logo: "▶", href: "https://playwright.dev/" },
];

const METRICS = [
  { value: "99.98%", label: "Character Consistency", sub: "DNA Lock™ v3.2" },
  { value: "120+", label: "Languages Supported", sub: "Native Lip-Sync" },
  { value: "< 90s", label: "Render Per Minute", sub: "4K 60fps Output" },
  { value: "100%", label: "Commercial IP Rights", sub: "Full Ownership" },
];

const STYLE_PRESETS = [
  { id: "pixar", label: "Pixar 3D", badge: "Popular", color: "from-blue-500 to-cyan-500", preview: "🎬" },
  { id: "anime", label: "Anime", badge: "Trending", color: "from-pink-500 to-red-500", preview: "⚔️" },
  { id: "ghibli", label: "Ghibli", badge: "Artistic", color: "from-green-500 to-emerald-500", preview: "🌿" },
  { id: "comic", label: "Comic", badge: "Bold", color: "from-yellow-500 to-orange-500", preview: "💥" },
  { id: "clay", label: "Claymation", badge: "Unique", color: "from-amber-500 to-orange-600", preview: "🏺" },
];

export function Hero({ onScrollToStudio }: HeroProps) {
  const [selectedStyle, setSelectedStyle] = useState("pixar");
  const [isPlaying, setIsPlaying] = useState(true);
  const [particles, setParticles] = useState<Array<{ x: number; y: number; size: number; opacity: number; delay: number }>>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate ambient particles
  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.1,
      delay: Math.random() * 20,
    }));
    setParticles(newParticles);
  }, []);

  // Video playback simulation
  useEffect(() => {
    if (videoRef.current && isPlaying) {
      videoRef.current.play().catch(() => {});
    }
  }, [isPlaying]);

  const currentPreset = STYLE_PRESETS.find((s) => s.id === selectedStyle)!;

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      {/* Ambient Background */}
      <div className={styles.bgLayer} aria-hidden="true">
        <div className={styles.gradientOrb} style={{ "--orb-color": "rgba(108, 77, 255, 0.15)" }} />
        <div className={styles.gradientOrb} style={{ "--orb-color": "rgba(255, 200, 61, 0.1)" }} />
        <div className={styles.gradientOrb} style={{ "--orb-color": "rgba(255, 92, 147, 0.08)" }} />
        <div className={styles.gridOverlay} />
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className={styles.particle}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
            }}
            initial={false}
            animate={{
              y: [-20, 20, -20],
              opacity: [p.opacity, p.opacity * 0.3, p.opacity],
            }}
            transition={{
              duration: 20 + p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Foreground Content */}
      <div className={styles.content}>
        {/* Trust Bar */}
        <div className={styles.trustBar} role="list" aria-label="Trusted by industry leaders">
          <span className={styles.trustLabel}>TRUSTED BY INNOVATORS AT</span>
          <div className={styles.trustLogos}>
            {TRUST_LOGOS.map((logo) => (
              <a
                key={logo.name}
                href={logo.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.trustLogo}
                aria-label={logo.name}
              >
                <span className={styles.trustLogoIcon} aria-hidden="true">{logo.logo}</span>
                <span className={styles.trustLogoText}>{logo.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Main Hero */}
        <div className={styles.main}>
          {/* Badge */}
          <motion.div
            className={styles.badge}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <span className={styles.badgeDot} aria-hidden="true" />
            <span className={styles.badgeText}>Next-Gen AI Animation Engine</span>
            <span className={styles.badgeSeparator} aria-hidden="true" />
            <span className={styles.badgeHighlight}>120+ Languages</span>
            <span className={styles.badgeSeparator} aria-hidden="true" />
            <span className={styles.badgeSuccess}>Zero Character Drift</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            id="hero-title"
            className={styles.headline}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            The AI Cartoon Studio
            <br />
            <span className={styles.headlineAccent}>Built For The Entire World.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            className={styles.subheadline}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Direct complete episodic animated series from a single script. Lock your character&apos;s face
            and signature style across <strong>thousands of scenes</strong> with <strong>120+ global language lip-sync</strong>
            and 1-click multi-platform publishing.
          </motion.p>

          {/* Metrics Row */}
          <motion.div
            className={styles.metrics}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            role="list"
            aria-label="Key metrics"
          >
            {METRICS.map((metric, i) => (
              <div key={metric.label} className={styles.metric} style={{ transitionDelay: `${0.4 + i * 0.1}s` }}>
                <div className={styles.metricValue}>{metric.value}</div>
                <div className={styles.metricLabel}>{metric.label}</div>
                <div className={styles.metricSub}>{metric.sub}</div>
              </div>
            ))}
          </motion.div>

          {/* CTAs */}
          <motion.div
            className={styles.ctaGroup}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <button
              onClick={onScrollToStudio}
              className={`${styles.cta} ${styles.ctaPrimary}`}
              aria-label="Launch Interactive Studio"
            >
              <span className={styles.ctaIcon} aria-hidden="true">▶</span>
              <span>Launch Interactive Studio</span>
              <motion.span className={styles.ctaArrow} animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }} />
            </button>
            <Link
              href="mailto:enterprise@sameface.in"
              className={`${styles.cta} ${styles.ctaSecondary}`}
              aria-label="Contact Enterprise Sales"
            >
              <span className={styles.ctaIcon} aria-hidden="true">💼</span>
              <span>Contact Enterprise Sales</span>
            </Link>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            className={styles.trustIndicators}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className={styles.trustItem}>
              <span className={styles.trustIcon} aria-hidden="true">✓</span>
              <span>No credit card required</span>
            </div>
            <div className={styles.trustItem}>
              <span className={styles.trustIcon} aria-hidden="true">⚡</span>
              <span>Sub-90s 4K render pipeline</span>
            </div>
            <div className={styles.trustItem}>
              <span className={styles.trustIcon} aria-hidden="true">🛡️</span>
              <span>100% Commercial IP ownership</span>
            </div>
          </motion.div>
        </div>

        {/* Interactive Video Preview */}
        <motion.div
          className={styles.videoPreview}
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {/* Style Selector */}
          <div className={styles.styleSelector} role="group" aria-label="Select artistic style">
            {STYLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => setSelectedStyle(preset.id)}
                className={`${styles.styleBtn} ${selectedStyle === preset.id ? styles.styleBtnActive : ""}`}
                aria-pressed={selectedStyle === preset.id}
                aria-label={`${preset.label} style${preset.badge ? `, ${preset.badge}` : ""}`}
              >
                <span className={styles.styleBtnPreview} aria-hidden="true">{preset.preview}</span>
                <div className={styles.styleBtnText}>
                  <span className={styles.styleBtnLabel}>{preset.label}</span>
                  <span className={styles.styleBtnBadge}>{preset.badge}</span>
                </div>
                {selectedStyle === preset.id && <span className={styles.styleBtnGlow} aria-hidden="true" />}
              </button>
            ))}
          </div>

          {/* Video Canvas */}
          <div className={styles.videoCanvas} role="img" aria-label={`Video preview: ${currentPreset.label} style character animation`}>
            <canvas ref={canvasRef} className={styles.canvas} width={640} height={360} aria-hidden="true" />
            <video
              ref={videoRef}
              className={styles.video}
              autoPlay
              muted
              loop
              playsInline
              poster="/hero-poster.jpg"
              aria-hidden="true"
            >
              <source src="/hero-demo.mp4" type="video/mp4" />
            </video>

            {/* Overlay UI */}
            <div className={styles.videoOverlay}>
              {/* Top Bar */}
              <div className={styles.videoTopBar}>
                <div className={styles.videoStatus}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  <span>DNA LOCK ACTIVE</span>
                  <span className={styles.statusValue}>99.98%</span>
                </div>
                <div className={styles.videoMeta}>
                  <span className={styles.metaItem}>
                    <span className={styles.metaLabel}>4K 60fps</span>
                  </span>
                  <span className={styles.metaItem}>
                    <span className={styles.metaLabel}>16:9</span>
                  </span>
                </div>
              </div>

              {/* Character Preview */}
              <div className={styles.characterPreview} aria-hidden="true">
                <div className={styles.characterAvatar}>
                  🦊
                </div>
                <div className={styles.characterInfo}>
                  <p className={styles.characterName}>Sam the Fox</p>
                  <p className={styles.characterStyle}>{currentPreset.label}</p>
                </div>
              </div>

              {/* Bottom Controls */}
              <div className={styles.videoBottomBar}>
                <div className={styles.playbackControl}>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={styles.playBtn}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    aria-pressed={isPlaying}
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
                        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>
                  <div className={styles.progressBar} role="progressbar" aria-valuenow={67} aria-valuemin={0} aria-valuemax={100}>
                    <div className={styles.progressFill} style={{ width: "67%" }} />
                  </div>
                  <span className={styles.timecode}>00:42 / 01:00</span>
                </div>
                <div className={styles.qualitySelector}>
                  <button className={styles.qualityBtn} aria-label="Quality: 4K">
                    4K
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Prompt Input */}
          <div className={styles.promptInput} role="search" aria-label="Scene prompt">
            <label htmlFor="hero-prompt" className={styles.promptLabel}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16" aria-hidden="true">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Describe your scene...</span>
            </label>
            <input
              id="hero-prompt"
              type="text"
              defaultValue="A brave young animated mascot wearing a brass aviator helmet navigates a neon hovercraft through a rain-soaked futuristic metropolis, cinematic studio lighting, photorealistic cartoon style."
              className={styles.promptField}
              placeholder="Describe your scene in natural language..."
              aria-label="Scene description"
            />
            <button className={styles.promptAction} aria-label="Generate scene">
              <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              <span>Generate</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className={styles.scrollIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
        onClick={onScrollToStudio}
        role="button"
        tabIndex={0}
        aria-label="Scroll to interactive studio"
        onKeyDown={(e) => e.key === "Enter" && onScrollToStudio()}
      >
        <span className={styles.scrollText}>Explore Studio</span>
        <motion.div
          className={styles.scrollArrow}
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24" aria-hidden="true">
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}