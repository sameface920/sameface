import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import "vitest-axe/extend-expect";
import { describe, it, expect, vi } from "vitest";
import { Button, IconButton, ButtonGroup } from "./Button";

describe("Button Primitive", () => {
  it("renders with default type='button' and primary variant", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: "Click me" });
    expect(btn).toHaveAttribute("type", "button");
    expect(btn).toHaveAttribute("data-variant", "primary");
    expect(btn).toHaveAttribute("data-size", "md");
  });

  it("handles click events when active", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={handleClick}>Submit</Button>);
    await user.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("prevents clicks and sets aria-busy when loading", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button loading loadingText="Processing..." onClick={handleClick}>
        Save
      </Button>
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toBeDisabled();
    await user.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("handles soft-disabled with disabledReason and prevents click", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabledReason="Requires Pro Tier" onClick={handleClick}>
        Upgrade
      </Button>
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(btn).toHaveAttribute("title", "Requires Pro Tier");
    await user.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders IconButton with accessible name", () => {
    render(
      <IconButton
        aria-label="Delete scene"
        icon={<span>Icon</span>}
      />
    );
    expect(screen.getByRole("button", { name: "Delete scene" })).toBeInTheDocument();
  });

  it("renders ButtonGroup with group role and accessible label", () => {
    render(
      <ButtonGroup label="Playback Actions">
        <Button>Play</Button>
        <Button>Pause</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole("group", { name: "Playback Actions" })).toBeInTheDocument();
  });

  it("passes axe accessibility checks without violations", async () => {
    const { container } = render(
      <div>
        <Button variant="primary">Confirm</Button>
        <Button variant="outline" size="sm">Cancel</Button>
        <IconButton aria-label="Settings" icon={<span>⚙</span>} />
      </div>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
