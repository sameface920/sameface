import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import "vitest-axe/extend-expect";
import { describe, it, expect, vi } from "vitest";
import { Select } from "./Select";
import { SfPortalProvider } from "../portal/SfPortalContext";

describe("Select Primitive", () => {
  const options = [
    { value: "hi", label: "Hindi" },
    { value: "ta", label: "Tamil" },
    { value: "te", label: "Telugu" },
  ];

  it("renders trigger with placeholder", () => {
    render(
      <SfPortalProvider>
        <Select placeholder="Choose language" options={options} />
      </SfPortalProvider>
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("Choose language");
  });

  it("renders native select variant for mobile", async () => {
    const handleValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Select
        native
        placeholder="Choose language"
        options={options}
        onValueChange={handleValueChange}
        aria-label="Language"
      />
    );
    const select = screen.getByRole("combobox", { name: "Language" });
    expect(select.tagName).toBe("SELECT");

    await user.selectOptions(select, "ta");
    expect(handleValueChange).toHaveBeenCalledWith("ta");
  });

  it("renders loading state correctly", () => {
    render(
      <SfPortalProvider>
        <Select loading placeholder="Loading..." />
      </SfPortalProvider>
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("passes axe accessibility checks on native select", async () => {
    const { container } = render(
      <Select
        native
        aria-label="Language selection"
        options={options}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
