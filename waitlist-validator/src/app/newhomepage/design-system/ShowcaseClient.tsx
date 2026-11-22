"use client";

import React, { useState } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { useSfTheme } from "@/components/sf/SfThemeContext";
import {
  Button,
  IconButton,
  ButtonGroup,
} from "@/components/sf-ui/button";
import { Input } from "@/components/sf-ui/input";
import { Select } from "@/components/sf-ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  useConfirm,
} from "@/components/sf-ui/dialog";
import { toast } from "@/components/sf-ui/toast";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/sf-ui/tabs";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  SkeletonBlock,
  SkeletonGroup,
  SkeletonCard,
  SkeletonListRow,
  SkeletonTableRow,
} from "@/components/sf-ui/skeleton";
import {
  FormField,
  FormLabel,
  FormDescription,
  FormErrorMessage,
} from "@/components/sf-ui/form";
import styles from "./Showcase.module.css";

export default function ShowcaseClient() {
  const { theme, setTheme } = useSfTheme();
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const [reducedMotion, setReducedMotion] = useState(false);
  const confirm = useConfirm();

  // Form interactive state
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formBio, setFormBio] = useState("");
  const [formErrors, setFormErrors] = useState<{ email?: string; role?: string }>({});

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { email?: string; role?: string } = {};
    if (!formEmail.includes("@")) {
      errors.email = "Please enter a valid work email address.";
    }
    if (!formRole) {
      errors.role = "Please select a studio role.";
    }
    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      toast.success("Studio profile saved successfully!");
    } else {
      toast.error("Please correct the form errors before submitting.");
    }
  };

  const handleConfirmDelete = async () => {
    const ok = await confirm({
      title: "Delete cartoon character?",
      description:
        "This will permanently delete the locked facial geometry for 'Chhota Bheem AI'. This cannot be undone.",
      confirmLabel: "Delete Character",
      cancelLabel: "Cancel",
      tone: "danger",
    });

    if (ok) {
      toast.success("Character deleted.");
    } else {
      toast.info("Deletion canceled.");
    }
  };

  const selectOptions = [
    { value: "director", label: "Animation Director", description: "Full pipeline control" },
    { value: "voice", label: "Voice Actor", description: "Dubbing & audio sync" },
    { value: "animator", label: "Character Animator", description: "Pose & keyframing" },
    { value: "producer", label: "Studio Producer", description: "Billing & export rights", disabled: true },
  ];

  return (
    <DirectionProvider dir={direction}>
      <div
        className={styles.container}
        style={reducedMotion ? { transition: "none" } : undefined}
      >
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <div>
              <h1 className={styles.title}>Sameface UI Primitives Showcase</h1>
              <p style={{ color: "var(--sf-color-text-muted)", margin: "4px 0 0" }}>
                Enterprise production primitives strictly scoped to /newhomepage
              </p>
            </div>

            <div className={styles.controlsRow}>
              {/* Theme Toggle */}
              <ButtonGroup label="Theme Mode">
                <Button
                  size="sm"
                  variant={theme === "light" ? "primary" : "outline"}
                  onClick={() => setTheme("light")}
                >
                  Light
                </Button>
                <Button
                  size="sm"
                  variant={theme === "dark" ? "primary" : "outline"}
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </Button>
                <Button
                  size="sm"
                  variant={theme === "system" ? "primary" : "outline"}
                  onClick={() => setTheme("system")}
                >
                  System
                </Button>
              </ButtonGroup>

              {/* RTL Toggle */}
              <Button
                size="sm"
                variant={direction === "rtl" ? "primary" : "outline"}
                onClick={() => setDirection((d) => (d === "ltr" ? "rtl" : "ltr"))}
              >
                {direction === "rtl" ? "RTL Active" : "LTR Active"}
              </Button>

              {/* Reduced Motion Toggle */}
              <Button
                size="sm"
                variant={reducedMotion ? "primary" : "outline"}
                onClick={() => setReducedMotion((m) => !m)}
              >
                {reducedMotion ? "Motion Off" : "Motion On"}
              </Button>
            </div>
          </div>
        </header>

        {/* ── 1. BUTTON PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>1. Button Primitives</h2>
          <div className={styles.card}>
            <span className={styles.label}>Variants & Sizes</span>
            <div className={styles.row}>
              <Button variant="primary" size="sm">Primary SM</Button>
              <Button variant="primary" size="md">Primary MD</Button>
              <Button variant="primary" size="lg">Primary LG</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="link">Link Style</Button>
            </div>

            <span className={styles.label}>States (Loading, Disabled, Icon)</span>
            <div className={styles.row}>
              <Button loading>Loading Default</Button>
              <Button loading loadingText="Exporting Video...">With Text</Button>
              <Button disabled>Disabled Native</Button>
              <Button disabledReason="Requires Pro subscription">Soft Disabled</Button>
              <IconButton
                aria-label="Add new cartoon scene"
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                }
              />
              <ButtonGroup label="Video Playback Controls">
                <Button size="sm" variant="outline">Play</Button>
                <Button size="sm" variant="outline">Pause</Button>
                <Button size="sm" variant="outline">Stop</Button>
              </ButtonGroup>
            </div>
          </div>
        </section>

        {/* ── 2. INPUT & FORM PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>2. Input & FormField Primitives</h2>
          <div className={styles.grid}>
            <div className={styles.card}>
              <span className={styles.label}>Input Types & Features</span>
              <FormField>
                <FormLabel>Character Name</FormLabel>
                <Input placeholder="e.g. Professor Dhoomketu" clearable />
                <FormDescription>The primary identification for your locked 3D face.</FormDescription>
              </FormField>

              <FormField>
                <FormLabel>Studio Password</FormLabel>
                <Input type="password" placeholder="Enter secure passphrase" />
                <FormDescription>Includes accessible reveal toggle with caret preservation.</FormDescription>
              </FormField>

              <FormField>
                <FormLabel>Character Tagline</FormLabel>
                <Input
                  showCount
                  maxLength={50}
                  placeholder="Short funny catchphrase"
                />
              </FormField>
            </div>

            <div className={styles.card}>
              <span className={styles.label}>Interactive Form Validation</span>
              <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <FormField required invalid={Boolean(formErrors.email)}>
                  <FormLabel>Producer Email</FormLabel>
                  <Input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="director@animationstudio.in"
                  />
                  <FormDescription>We notify you when multi-language rendering finishes.</FormDescription>
                  <FormErrorMessage>{formErrors.email}</FormErrorMessage>
                </FormField>

                <FormField required invalid={Boolean(formErrors.role)}>
                  <FormLabel>Studio Role</FormLabel>
                  <Select
                    value={formRole}
                    onValueChange={setFormRole}
                    placeholder="Select role..."
                    options={selectOptions}
                  />
                  <FormErrorMessage>{formErrors.role}</FormErrorMessage>
                </FormField>

                <Button type="submit" variant="primary">
                  Save Studio Profile
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* ── 3. SELECT PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>3. Select Primitives</h2>
          <div className={styles.card}>
            <div className={styles.row}>
              <div style={{ flex: 1, minWidth: "240px" }}>
                <span className={styles.label}>Custom Radix Select</span>
                <Select
                  placeholder="Select language track..."
                  options={[
                    { value: "hi", label: "Hindi (हिन्दी)", description: "High naturalness voice model" },
                    { value: "ta", label: "Tamil (தமிழ்)", description: "Chennai dialect" },
                    { value: "te", label: "Telugu (తెలుగు)", description: "Tollywood animation tuned" },
                    { value: "bn", label: "Bengali (বাংলা)", description: "Expressive cartoon tone" },
                  ]}
                />
              </div>

              <div style={{ flex: 1, minWidth: "240px" }}>
                <span className={styles.label}>Native Select (Mobile Optimized)</span>
                <Select
                  native
                  placeholder="Choose video format..."
                  options={[
                    { value: "mp4", label: "MP4 Video (1080p 60fps)" },
                    { value: "webm", label: "WebM Alpha Transparency" },
                    { value: "prores", label: "Apple ProRes 4444" },
                  ]}
                />
              </div>

              <div style={{ flex: 1, minWidth: "240px" }}>
                <span className={styles.label}>Loading State</span>
                <Select loading placeholder="Fetching assets..." />
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. DIALOG & CONFIRM PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>4. Dialog & AlertDialog Primitives</h2>
          <div className={styles.card}>
            <span className={styles.label}>Standard Modal & Destructive Confirmation</span>
            <div className={styles.row}>
              {/* Standard Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open Character Settings</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Facial Lock Settings</DialogTitle>
                    <DialogDescription>
                      Configure biometric anchors to ensure zero face warping across scenes.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogBody>
                    <FormField>
                      <FormLabel>Eye Distance Ratio</FormLabel>
                      <Input defaultValue="0.32" />
                    </FormField>
                    <div style={{ height: "12px" }} />
                    <FormField>
                      <FormLabel>Jaw Roundness Constraint</FormLabel>
                      <Input defaultValue="0.75" />
                    </FormField>
                  </DialogBody>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button variant="primary" onClick={() => toast.success("Biometrics updated!")}>
                      Save Changes
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Destructive Confirmation */}
              <Button variant="danger" onClick={handleConfirmDelete}>
                Delete Character (Imperative Confirm)
              </Button>
            </div>
          </div>
        </section>

        {/* ── 5. TOAST PLAYGROUND ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>5. Toast Notifications</h2>
          <div className={styles.card}>
            <span className={styles.label}>Imperative Toast Triggers</span>
            <div className={styles.row}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.success("Character geometry saved!")}
              >
                Toast Success
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info("New lip-sync audio track uploaded.")}
              >
                Toast Info
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.warning("Low export credits: 2 renders remaining.")}
              >
                Toast Warning
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.error("Render failed: Frame 124 timeout.")}
              >
                Toast Error
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const demoPromise = new Promise((resolve) => setTimeout(resolve, 2000));
                  toast.promise(demoPromise, {
                    loading: "Synthesizing 14 Indian languages...",
                    success: "Multi-language audio rendered successfully!",
                    error: "Failed to synthesize audio.",
                  });
                }}
              >
                Toast Promise Tracker
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  toast.info("Scene 3 deleted", {
                    action: {
                      label: "Undo",
                      onClick: () => toast.success("Scene restored!"),
                    },
                  });
                }}
              >
                Toast with Action (Undo)
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast.dismissAll()}
              >
                Dismiss All
              </Button>
            </div>
          </div>
        </section>

        {/* ── 6. TABS PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>6. Tabs Primitives</h2>
          <div className={styles.grid}>
            <div className={styles.card}>
              <span className={styles.label}>Underline Variant</span>
              <Tabs defaultValue="scenes" variant="underline">
                <TabsList>
                  <TabsTrigger value="scenes" badge={3}>Scenes</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="voices">Voice Sync</TabsTrigger>
                </TabsList>
                <TabsContent value="scenes">
                  <p>3 animated scenes currently queued for cartoon render.</p>
                </TabsContent>
                <TabsContent value="timeline">
                  <p>Audio timeline locked at 24 frames per second.</p>
                </TabsContent>
                <TabsContent value="voices">
                  <p>Hindi and Tamil lip-sync active.</p>
                </TabsContent>
              </Tabs>
            </div>

            <div className={styles.card}>
              <span className={styles.label}>Pill Variant (Segmented)</span>
              <Tabs defaultValue="draft" variant="pill">
                <TabsList>
                  <TabsTrigger value="draft">Drafts</TabsTrigger>
                  <TabsTrigger value="rendering">Rendering</TabsTrigger>
                  <TabsTrigger value="published">Published</TabsTrigger>
                </TabsList>
                <TabsContent value="draft">
                  <p>Draft scripts and character poses.</p>
                </TabsContent>
                <TabsContent value="rendering">
                  <p>Active background render jobs.</p>
                </TabsContent>
                <TabsContent value="published">
                  <p>Live cartoon episodes broadcasted to YouTube.</p>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </section>

        {/* ── 7. SKELETON PRIMITIVE ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>7. Skeleton Loading Placeholders</h2>
          <div className={styles.card}>
            <span className={styles.label}>Grouped Layout & Pre-built Compositions</span>
            <SkeletonGroup loadingLabel="Loading studio workspace...">
              <div className={styles.grid}>
                <SkeletonCard />
                <div>
                  <SkeletonListRow />
                  <SkeletonListRow />
                  <SkeletonListRow />
                </div>
              </div>

              <div style={{ height: "16px" }} />
              <SkeletonTableRow />
            </SkeletonGroup>
          </div>
        </section>
      </div>
    </DirectionProvider>
  );
}

export default ShowcaseClient;
