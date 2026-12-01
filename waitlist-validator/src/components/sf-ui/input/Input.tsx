"use client";

import React, {
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { useFormField } from "../form/FormField";
import { useSfI18n } from "../utils/i18n";
import { mergeRefs } from "../utils/mergeRefs";
import styles from "./Input.module.css";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  invalid?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  showCount?: boolean;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = "text",
    size = "md",
    invalid: propInvalid,
    disabled: propDisabled,
    required: propRequired,
    id: propId,
    startAdornment,
    endAdornment,
    clearable = false,
    onClear,
    showCount = false,
    maxLength,
    className = "",
    wrapperClassName = "",
    value: controlledValue,
    defaultValue,
    onChange,
    onWheel,
    ...props
  },
  forwardedRef
) {
  const formField = useFormField();
  const i18n = useSfI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const id = propId || formField?.id;
  const disabled = propDisabled ?? formField?.disabled;
  const invalid = propInvalid ?? formField?.invalid;
  const required = propRequired ?? formField?.required;

  // Track value for clearable & showCount
  const [innerValue, setInnerValue] = useState<string>(() => {
    if (controlledValue !== undefined) return String(controlledValue);
    if (defaultValue !== undefined) return String(defaultValue);
    return "";
  });

  useEffect(() => {
    if (controlledValue !== undefined) {
      setInnerValue(String(controlledValue));
    }
  }, [controlledValue]);

  // Password reveal toggle
  const isPasswordType = type === "password";
  const [showPassword, setShowPassword] = useState(false);
  const activeType = isPasswordType ? (showPassword ? "text" : "password") : type;

  const togglePasswordVisibility = () => {
    const el = inputRef.current;
    if (el) {
      const selectionStart = el.selectionStart;
      const selectionEnd = el.selectionEnd;
      setShowPassword((prev) => !prev);
      // Restore caret position after state update
      requestAnimationFrame(() => {
        el.setSelectionRange(selectionStart, selectionEnd);
        el.focus();
      });
    } else {
      setShowPassword((prev) => !prev);
    }
  };

  const handleClear = () => {
    setInnerValue("");
    if (inputRef.current) {
      inputRef.current.value = "";
      // Create synthetic change event for form libraries
      const event = new Event("input", { bubbles: true });
      inputRef.current.dispatchEvent(event);
      inputRef.current.focus();
    }
    onClear?.();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInnerValue(e.target.value);
    onChange?.(e);
  };

  // Prevent wheel scroll changes on number inputs
  const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    if (type === "number") {
      (e.target as HTMLElement).blur();
    }
    onWheel?.(e);
  };

  // Build aria-describedby
  const describedByParts: string[] = [];
  if (props["aria-describedby"]) {
    describedByParts.push(props["aria-describedby"]);
  }
  if (formField?.hasDescription) {
    describedByParts.push(formField.descriptionId);
  }
  if (formField?.hasError) {
    describedByParts.push(formField.errorId);
  }
  const ariaDescribedBy = describedByParts.length > 0 ? describedByParts.join(" ") : undefined;

  // Throttled polite character count live region
  const [announcedCount, setAnnouncedCount] = useState<string>("");
  const throttleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateAnnouncedCount = useCallback(
    (len: number) => {
      if (throttleTimeoutRef.current) clearTimeout(throttleTimeoutRef.current);
      throttleTimeoutRef.current = setTimeout(() => {
        if (maxLength) {
          setAnnouncedCount(i18n.charCount(len, maxLength));
        }
      }, 1000);
    },
    [i18n, maxLength]
  );

  useEffect(() => {
    if (showCount && maxLength) {
      updateAnnouncedCount(innerValue.length);
    }
    return () => {
      if (throttleTimeoutRef.current) clearTimeout(throttleTimeoutRef.current);
    };
  }, [innerValue, showCount, maxLength, updateAnnouncedCount]);

  const hasValue = innerValue.length > 0;

  return (
    <div className={styles?.container || undefined}>
      <div
        data-size={size}
        data-invalid={invalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className={`${styles?.wrapper || ""} ${wrapperClassName}`.trim() || undefined}
      >
        {startAdornment && (
          <span className={`${styles?.adornment || ""} ${styles?.startAdornment || ""}`.trim() || undefined} aria-hidden="true">
            {startAdornment}
          </span>
        )}

        <input
          ref={mergeRefs(inputRef, forwardedRef)}
          id={id}
          type={activeType}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          value={controlledValue !== undefined ? controlledValue : innerValue}
          aria-invalid={invalid ? true : undefined}
          aria-required={required ? true : undefined}
          aria-describedby={ariaDescribedBy}
          className={`${styles?.input || ""} ${className}`.trim() || undefined}
          onChange={handleChange}
          onWheel={handleWheel}
          {...props}
        />

        {(clearable || isPasswordType || endAdornment) && (
          <div className={`${styles?.adornment || ""} ${styles?.endAdornment || ""}`.trim()}>
            {clearable && hasValue && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                className={styles?.actionButton || undefined}
                style={{
                  minInlineSize: "24px",
                  minBlockSize: "24px",
                  minWidth: "24px",
                  minHeight: "24px",
                  width: "24px",
                  height: "24px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "none",
                  border: "none",
                  padding: 0,
                  margin: 0,
                  cursor: "pointer",
                  flexShrink: 0,
                  color: "var(--sf-color-text-muted)",
                }}
                aria-label={i18n.clear}
                tabIndex={-1}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}

            {isPasswordType && !disabled && (
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className={styles?.actionButton || undefined}
                style={{
                  minInlineSize: "24px",
                  minBlockSize: "24px",
                  minWidth: "24px",
                  minHeight: "24px",
                  width: "24px",
                  height: "24px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "none",
                  border: "none",
                  padding: 0,
                  margin: 0,
                  cursor: "pointer",
                  flexShrink: 0,
                  color: "var(--sf-color-text-muted)",
                }}
                aria-label={showPassword ? i18n.hidePassword : i18n.showPassword}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            )}

            {endAdornment && <span aria-hidden="true">{endAdornment}</span>}
          </div>
        )}
      </div>

      {showCount && maxLength && (
        <>
          <div className={styles.count} aria-hidden="true">
            {innerValue.length} / {maxLength}
          </div>
          <span className="sr-only" role="status" aria-live="polite">
            {announcedCount}
          </span>
        </>
      )}
    </div>
  );
});

Input.displayName = "Input";
