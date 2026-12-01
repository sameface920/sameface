import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  SkeletonPage,
  SkeletonCardGrid,
  SkeletonList,
  SkeletonTable,
  RefreshingChip,
  TopProgressBar,
  JobProgress,
  EmptyState,
  ErrorState,
  ErrorAlert,
} from "./index";

describe("Sameface State Components Suite", () => {
  describe("Loading Skeletons & Compositions", () => {
    it("SkeletonPage renders with aria-busy='true', role='status' and polite announcement", () => {
      const { container } = render(<SkeletonPage loadingLabel="Loading dashboard..." />);
      const region = container.querySelector('[aria-busy="true"]');
      expect(region).toBeDefined();
      expect(region?.getAttribute("role")).toBe("status");
      expect(screen.getByText("Loading dashboard...")).toBeDefined();
    });

    it("SkeletonCardGrid renders expected number of cards with aria-hidden skeletons", () => {
      const { container } = render(<SkeletonCardGrid count={4} />);
      const cards = container.querySelectorAll("article");
      expect(cards.length).toBe(4);
      cards.forEach((card) => {
        expect(card.getAttribute("aria-hidden")).toBe("true");
      });
    });

    it("SkeletonList renders avatar circles and rows", () => {
      const { container } = render(<SkeletonList count={3} hasAvatar={true} />);
      const statusContainer = container.querySelector('[role="status"]');
      // Children of status container should be visually hidden label + 3 rows
      const rows = Array.from(statusContainer?.children || []).filter(
        (el) => el.getAttribute("aria-hidden") === "true"
      );
      expect(rows.length).toBe(3);
    });

    it("SkeletonTable renders header row and expected data rows", () => {
      const { container } = render(<SkeletonTable rows={4} />);
      const statusContainer = container.querySelector('[role="status"]');
      const rows = Array.from(statusContainer?.children || []).filter(
        (el) => el.getAttribute("aria-hidden") === "true"
      );
      expect(rows.length).toBe(5); // 1 header + 4 data rows
    });

    it("RefreshingChip renders subtle indicator with role='status' and aria-live='polite'", () => {
      render(<RefreshingChip label="Syncing..." />);
      const chip = screen.getByRole("status");
      expect(chip.getAttribute("aria-live")).toBe("polite");
      expect(screen.getByText("Syncing...")).toBeDefined();
    });

    it("TopProgressBar renders progressbar landmark", () => {
      const { container } = render(<TopProgressBar active={true} />);
      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toBeDefined();
    });

    it("JobProgress renders step statuses, progress bar, and stall warnings", () => {
      const onCancel = vi.fn();
      render(
        <JobProgress
          title="Rendering Episode 1"
          percent={45}
          steps={[
            { id: "1", label: "Face synthesis", status: "completed" },
            { id: "2", label: "Lip synchronization", status: "active" },
            { id: "3", label: "Final audio mix", status: "pending" },
          ]}
          etaSeconds={30}
          lastUpdated={new Date(Date.now() - 50000)} // 50s ago (stalled > 45s)
          stallThresholdSeconds={45}
          onCancel={onCancel}
        />
      );

      expect(screen.getByText("Rendering Episode 1")).toBeDefined();
      expect(screen.getByText("45%")).toBeDefined();
      expect(screen.getByText("Face synthesis")).toBeDefined();
      expect(screen.getByText("Lip synchronization")).toBeDefined();
      expect(screen.getByRole("alert")).toHaveTextContent("Processing is taking longer than expected");

      const cancelBtn = screen.getByRole("button", { name: "Cancel Job" });
      fireEvent.click(cancelBtn);
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe("EmptyState Component", () => {
    it("renders message catalog copy for characters domainKey", () => {
      render(<EmptyState domainKey="characters" variant="first-use" />);
      expect(screen.getByText("Create your first consistent character")).toBeDefined();
      expect(screen.getByText(/Generate consistent faces and multi-angle turnarounds/)).toBeDefined();
      expect(screen.getByRole("button", { name: "Create Character" })).toBeDefined();
    });

    it("renders filtered variant with Clear Filters action", () => {
      const onClear = vi.fn();
      render(
        <EmptyState
          domainKey="characters"
          variant="filtered"
          primaryAction={{ label: "Reset Filters", onClick: onClear }}
        />
      );

      expect(screen.getByText("No characters match your search")).toBeDefined();
      const btn = screen.getByRole("button", { name: "Reset Filters" });
      fireEvent.click(btn);
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("renders custom heading level tag correctly", () => {
      const { container } = render(
        <EmptyState title="Custom Title" headingLevel="h3" />
      );
      const h3 = container.querySelector("h3");
      expect(h3).toBeDefined();
      expect(h3?.textContent).toBe("Custom Title");
    });
  });

  describe("ErrorState & ErrorAlert Components", () => {
    it("ErrorState renders with role='alert', assertive live region, and copyable reference code", () => {
      const onRetry = vi.fn();
      render(
        <ErrorState
          state="error-initial"
          referenceCode="SF-TEST-REF"
          onRetry={onRetry}
        />
      );

      const alert = screen.getByRole("alert");
      expect(alert.getAttribute("aria-live")).toBe("assertive");
      expect(screen.getByText("Unable to load content")).toBeDefined();
      expect(screen.getByText(/Ref: SF-TEST-REF/)).toBeDefined();

      const retryBtn = screen.getByRole("button", { name: "Retry" });
      fireEvent.click(retryBtn);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it("ErrorAlert renders inline banner with retry action", () => {
      const onRetry = vi.fn();
      render(
        <ErrorAlert
          title="Scene Render Failed"
          message="GPU node timed out during face alignment."
          onRetry={onRetry}
        />
      );

      expect(screen.getByText("Scene Render Failed")).toBeDefined();
      expect(screen.getByText("GPU node timed out during face alignment.")).toBeDefined();

      const retryBtn = screen.getByRole("button", { name: "Retry" });
      fireEvent.click(retryBtn);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });
  });
});
