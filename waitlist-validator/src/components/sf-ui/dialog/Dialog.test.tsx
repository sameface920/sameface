import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  AlertDialog,
} from "./Dialog";
import { SfPortalProvider } from "../portal/SfPortalContext";
import { Button } from "../button/Button";

describe("Dialog & AlertDialog Primitive", () => {
  it("opens modal and displays title and description", async () => {
    const user = userEvent.setup();
    render(
      <SfPortalProvider>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open Modal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Project Settings</DialogTitle>
              <DialogDescription>Modify cartoon rendering defaults.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button>Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </SfPortalProvider>
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open Modal" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Project Settings")).toBeInTheDocument();
    expect(screen.getByText("Modify cartoon rendering defaults.")).toBeInTheDocument();
  });

  it("renders AlertDialog with alertdialog role and confirms action", async () => {
    const handleConfirm = vi.fn();
    const handleCancel = vi.fn();
    const user = userEvent.setup();

    render(
      <SfPortalProvider>
        <AlertDialog
          open={true}
          onOpenChange={() => {}}
          title="Delete Scene?"
          description="Action is irreversible."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      </SfPortalProvider>
    );

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Delete Scene?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });
});
