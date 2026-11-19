"use client";

import React, {
  forwardRef,
  ReactNode,
  createContext,
  useContext,
  useState,
  useRef,
  RefObject,
} from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { useSfPortalContainer } from "../portal/SfPortalContext";
import { useSfI18n } from "../utils/i18n";
import { Button } from "../button/Button";
import styles from "./Dialog.module.css";

export type DialogSize = "sm" | "md" | "lg";

interface DialogContextValue {
  size: DialogSize;
  mobileSheet: boolean;
  preventClose?: boolean;
}

const DialogContext = createContext<DialogContextValue>({
  size: "md",
  mobileSheet: true,
});

export interface DialogProps extends RadixDialog.DialogProps {
  size?: DialogSize;
  mobileSheet?: boolean;
  preventClose?: boolean;
}

export function Dialog({
  size = "md",
  mobileSheet = true,
  preventClose = false,
  children,
  ...props
}: DialogProps) {
  return (
    <DialogContext.Provider value={{ size, mobileSheet, preventClose }}>
      <RadixDialog.Root {...props}>{children}</RadixDialog.Root>
    </DialogContext.Provider>
  );
}

export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export interface DialogContentProps extends RadixDialog.DialogContentProps {
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  {
    initialFocusRef,
    className = "",
    children,
    onPointerDownOutside,
    onEscapeKeyDown,
    ...props
  },
  ref
) {
  const { size, mobileSheet, preventClose } = useContext(DialogContext);
  const portalContainer = useSfPortalContainer();

  const handlePointerDownOutside = (e: CustomEvent) => {
    if (preventClose) {
      e.preventDefault();
      return;
    }
    onPointerDownOutside?.(e);
  };

  const handleEscapeKeyDown = (e: KeyboardEvent) => {
    if (preventClose) {
      e.preventDefault();
      return;
    }
    onEscapeKeyDown?.(e);
  };

  return (
    <RadixDialog.Portal container={portalContainer}>
      <RadixDialog.Overlay className={styles.overlay} />
      <RadixDialog.Content
        ref={ref}
        data-size={size}
        data-mobile-sheet={mobileSheet ? "true" : undefined}
        className={`${styles.content} ${className}`.trim()}
        onOpenAutoFocus={(e) => {
          if (initialFocusRef?.current) {
            e.preventDefault();
            initialFocusRef.current.focus();
          }
        }}
        onPointerDownOutside={handlePointerDownOutside}
        onEscapeKeyDown={handleEscapeKeyDown}
        {...props}
      >
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
});

export const DialogHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogHeader({ className = "", children, ...props }, ref) {
    const i18n = useSfI18n();
    const { preventClose } = useContext(DialogContext);

    return (
      <header ref={ref} className={`${styles.header} ${className}`.trim()} {...props}>
        <div className={styles.titleArea}>{children}</div>
        {!preventClose && (
          <RadixDialog.Close asChild>
            <button type="button" className={styles.closeButton} aria-label={i18n.close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </RadixDialog.Close>
        )}
      </header>
    );
  }
);

export const DialogTitle = forwardRef<HTMLHeadingElement, RadixDialog.DialogTitleProps>(
  function DialogTitle({ className = "", ...props }, ref) {
    return <RadixDialog.Title ref={ref} className={`${styles.title} ${className}`.trim()} {...props} />;
  }
);

export const DialogDescription = forwardRef<HTMLParagraphElement, RadixDialog.DialogDescriptionProps>(
  function DialogDescription({ className = "", ...props }, ref) {
    return (
      <RadixDialog.Description
        ref={ref}
        className={`${styles.description} ${className}`.trim()}
        {...props}
      />
    );
  }
);

export const DialogBody = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogBody({ className = "", ...props }, ref) {
    return <div ref={ref} className={`${styles.body} ${className}`.trim()} {...props} />;
  }
);

export const DialogFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogFooter({ className = "", ...props }, ref) {
    return <footer ref={ref} className={`${styles.footer} ${className}`.trim()} {...props} />;
  }
);

// ── AlertDialog Component ──
export interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  loading?: boolean;
  errorMessage?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  loading = false,
  errorMessage,
  onConfirm,
  onCancel,
}: AlertDialogProps) {
  const i18n = useSfI18n();
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  const handleConfirm = async () => {
    await onConfirm();
  };

  const handleCancel = () => {
    if (loading) return;
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} preventClose={loading} size="sm">
      <DialogContent
        role="alertdialog"
        initialFocusRef={cancelRef}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {errorMessage && (
          <div className={styles.body} style={{ paddingBottom: 0 }}>
            <div className={styles.alertErrorBanner} role="alert">
              {errorMessage}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            ref={cancelRef}
            variant="outline"
            size="md"
            onClick={handleCancel}
            disabled={loading}
          >
            {cancelLabel || i18n.cancel}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            size="md"
            loading={loading}
            onClick={handleConfirm}
          >
            {confirmLabel || i18n.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── useConfirm Hook & Provider ──
interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within a ConfirmProvider");
  }
  return ctx;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [dialogState, setDialogState] = useState<{
    open: boolean;
    options: ConfirmOptions;
    resolve: (val: boolean) => void;
  } | null>(null);

  const confirm: ConfirmFn = (options) => {
    return new Promise<boolean>((resolve) => {
      setDialogState({
        open: true,
        options,
        resolve,
      });
    });
  };

  const handleClose = (result: boolean) => {
    if (dialogState) {
      dialogState.resolve(result);
      setDialogState(null);
    }
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialogState && (
        <AlertDialog
          open={dialogState.open}
          onOpenChange={(open) => !open && handleClose(false)}
          title={dialogState.options.title}
          description={dialogState.options.description}
          confirmLabel={dialogState.options.confirmLabel}
          cancelLabel={dialogState.options.cancelLabel}
          tone={dialogState.options.tone}
          onConfirm={() => handleClose(true)}
          onCancel={() => handleClose(false)}
        />
      )}
    </ConfirmContext.Provider>
  );
}
