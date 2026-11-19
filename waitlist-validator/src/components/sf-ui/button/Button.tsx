import React, { forwardRef, ButtonHTMLAttributes, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import Spinner from "../utils/Spinner";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  disabledReason?: string;
  asChild?: boolean;
  className?: string;
  children?: ReactNode;
}

export type ButtonProps = ButtonBaseProps;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    fullWidth = false,
    loading = false,
    loadingText,
    disabled = false,
    disabledReason,
    asChild = false,
    type = "button",
    className = "",
    children,
    onClick,
    ...props
  },
  ref
) {
  const Comp = asChild ? Slot : "button";

  const isSoftDisabled = Boolean(disabledReason) && !disabled;
  const isAriaDisabled = disabled || isSoftDisabled || loading;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (loading || isSoftDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  const buttonProps = asChild
    ? {
        "data-variant": variant,
        "data-size": size,
        "data-full-width": fullWidth ? "true" : undefined,
        "data-loading": loading ? "true" : undefined,
        "data-disabled": isAriaDisabled ? "true" : undefined,
        "aria-disabled": isAriaDisabled ? true : undefined,
        "aria-busy": loading ? true : undefined,
        title: disabledReason,
        className: `${styles.button} ${className}`.trim(),
        onClick: handleClick,
        ...props,
      }
    : {
        type,
        disabled: disabled || loading,
        "data-variant": variant,
        "data-size": size,
        "data-full-width": fullWidth ? "true" : undefined,
        "data-loading": loading ? "true" : undefined,
        "data-disabled": isAriaDisabled ? "true" : undefined,
        "aria-disabled": isAriaDisabled ? true : undefined,
        "aria-busy": loading ? true : undefined,
        title: disabledReason,
        className: `${styles.button} ${className}`.trim(),
        onClick: handleClick,
        ...props,
      };

  if (asChild) {
    return (
      <Slot ref={ref} {...buttonProps}>
        {children}
      </Slot>
    );
  }

  return (
    <button ref={ref} {...buttonProps}>
      {loading && (
        <span className={styles.spinnerSlot} aria-hidden="true">
          <Spinner size={size === "lg" ? "md" : "sm"} />
          {loadingText && (
            <span style={{ marginInlineStart: "var(--sf-space-2)" }}>{loadingText}</span>
          )}
        </span>
      )}
      <span className={styles.content} data-hidden={loading && !loadingText ? "true" : undefined}>
        {leadingIcon && <span aria-hidden="true">{leadingIcon}</span>}
        {children}
        {trailingIcon && <span aria-hidden="true">{trailingIcon}</span>}
      </span>
    </button>
  );
});

Button.displayName = "Button";

// ── IconButton (Strictly enforces accessible label via TypeScript) ──
type AccessibleNameProps =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

export type IconButtonProps = Omit<ButtonBaseProps, "leadingIcon" | "trailingIcon" | "loadingText" | "fullWidth"> &
  AccessibleNameProps & {
    icon: ReactNode;
  };

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, className = "", ...props },
  ref
) {
  return (
    <Button
      ref={ref}
      data-icon-only="true"
      className={className}
      {...props}
    >
      <span aria-hidden="true">{icon}</span>
    </Button>
  );
});

IconButton.displayName = "IconButton";

// ── ButtonGroup ──
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  children: ReactNode;
  className?: string;
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { label, children, className = "", ...props },
  ref
) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={`${styles.group} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
});

ButtonGroup.displayName = "ButtonGroup";
