import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  SkeletonBlock,
  SkeletonGroup,
  SkeletonCard,
} from "./Skeleton";

describe("Skeleton Primitive", () => {
  it("renders basic skeleton shape with aria-hidden='true'", () => {
    const { container } = render(<Skeleton width={100} height={20} data-testid="skel" />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
  });

  it("renders SkeletonGroup with role='status' and aria-busy='true'", () => {
    render(
      <SkeletonGroup loadingLabel="Loading character list...">
        <SkeletonCard />
      </SkeletonGroup>
    );

    const group = screen.getByRole("status");
    expect(group).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading character list...")).toBeInTheDocument();
  });

  it("renders SkeletonText with expected number of lines", () => {
    const { container } = render(<SkeletonText lines={4} />);
    const group = container.firstElementChild as HTMLElement;
    expect(group.children.length).toBe(4);
  });

  it("renders SkeletonCircle with rounded styling", () => {
    const { container } = render(<SkeletonCircle size={50} />);
    const circle = container.firstChild as HTMLElement;
    expect(circle).toHaveStyle({ width: "50px", height: "50px" });
  });
});
