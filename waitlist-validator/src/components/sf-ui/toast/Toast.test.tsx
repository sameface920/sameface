import React from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { SfToastProvider } from "./Toast";
import { toast, toastStore } from "./toastStore";
import { SfPortalProvider } from "../portal/SfPortalContext";

describe("Toast Primitive & Store", () => {
  beforeEach(() => {
    act(() => {
      toast.dismissAll();
    });
  });

  it("renders toast when triggered imperatively", async () => {
    render(
      <SfPortalProvider>
        <SfToastProvider />
      </SfPortalProvider>
    );

    // Allow Radix ToastViewport startTransition to register
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    act(() => {
      toast.success("Scene rendered!");
    });

    expect(await screen.findByText("Scene rendered!")).toBeInTheDocument();
  });

  it("queues toasts when exceeding maxVisible (3)", () => {
    act(() => {
      toast.info("Toast 1");
      toast.info("Toast 2");
      toast.info("Toast 3");
      toast.info("Toast 4");
    });

    const active = toastStore.getSnapshot();
    expect(active.length).toBe(3);
  });

  it("supports action button with click callback", async () => {
    const handleUndo = vi.fn();
    const user = userEvent.setup();

    render(
      <SfPortalProvider>
        <SfToastProvider />
      </SfPortalProvider>
    );

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    act(() => {
      toast.info("Deleted character", {
        action: { label: "Undo", onClick: handleUndo },
      });
    });

    const undoBtn = await screen.findByRole("button", { name: "Undo" });
    await user.click(undoBtn);
    expect(handleUndo).toHaveBeenCalledTimes(1);
  });
});
