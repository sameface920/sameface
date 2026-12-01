import React, { forwardRef, HTMLAttributes } from "react";
import styles from "./Spinner.module.css";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = "md", className = "", ...props },
  ref
) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-size={size}
      className={`${styles.spinner} ${className}`.trim()}
      {...props}
    />
  );
});

Spinner.displayName = "Spinner";
export default Spinner;
