import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import "vitest-axe/extend-expect";
import { describe, it, expect, vi } from "vitest";
import { Input } from "./Input";
import {
  FormField,
  FormLabel,
  FormDescription,
  FormErrorMessage,
} from "../form/FormField";

describe("Input Primitive & FormField", () => {
  it("renders standard text input and handles value changes", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    render(<Input placeholder="Enter username" onChange={handleChange} />);
    const input = screen.getByPlaceholderText("Enter username");
    await user.type(input, "chhota_bheem");
    expect(handleChange).toHaveBeenCalled();
    expect(input).toHaveValue("chhota_bheem");
  });

  it("supports password reveal toggle with aria-pressed", async () => {
    const user = userEvent.setup();
    render(<Input type="password" placeholder="Passphrase" defaultValue="secret123" />);
    const input = screen.getByPlaceholderText("Passphrase");
    expect(input).toHaveAttribute("type", "password");

    const toggleBtn = screen.getByRole("button", { name: "Show password" });
    expect(toggleBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(toggleBtn);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  });

  it("renders clear button when clearable and resets value on click", async () => {
    const user = userEvent.setup();
    render(<Input clearable defaultValue="temporary" placeholder="Search..." />);
    const clearBtn = screen.getByRole("button", { name: "Clear input" });
    expect(clearBtn).toBeInTheDocument();

    await user.click(clearBtn);
    expect(screen.getByPlaceholderText("Search...")).toHaveValue("");
  });

  it("wires aria-describedby and aria-invalid properly inside FormField", () => {
    render(
      <FormField required invalid>
        <FormLabel>Studio Email</FormLabel>
        <Input placeholder="name@domain.com" />
        <FormDescription>Official communications only.</FormDescription>
        <FormErrorMessage>Invalid email address format.</FormErrorMessage>
      </FormField>
    );

    const input = screen.getByPlaceholderText("name@domain.com");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAttribute("aria-describedby");

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Invalid email address format.");
  });

  it("passes axe accessibility checks inside FormField", async () => {
    const { container } = render(
      <FormField>
        <FormLabel>Character Tagline</FormLabel>
        <Input placeholder="Catchphrase" />
        <FormDescription>Up to 50 characters</FormDescription>
      </FormField>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
