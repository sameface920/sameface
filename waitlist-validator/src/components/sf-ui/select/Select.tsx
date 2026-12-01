"use client";

import React, { forwardRef, ReactNode } from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { useSfPortalContainer } from "../portal/SfPortalContext";
import { useFormField } from "../form/FormField";
import { useSfI18n } from "../utils/i18n";
import Spinner from "../utils/Spinner";
import styles from "./Select.module.css";

export type SelectSize = "sm" | "md" | "lg";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectGroupOption {
  label: string;
  options: SelectOption[];
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (val: string) => void;
  placeholder?: string;
  options?: (SelectOption | SelectGroupOption)[];
  size?: SelectSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  native?: boolean;
  loading?: boolean;
  emptyText?: string;
  id?: string;
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function Select({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  options,
  size = "md",
  invalid: propInvalid,
  disabled: propDisabled,
  required: propRequired,
  name,
  native = false,
  loading = false,
  emptyText,
  id: propId,
  className = "",
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: SelectProps) {
  const formField = useFormField();
  const i18n = useSfI18n();
  const portalContainer = useSfPortalContainer();

  const id = propId || formField?.id;
  const disabled = propDisabled ?? formField?.disabled ?? loading;
  const invalid = propInvalid ?? formField?.invalid;
  const required = propRequired ?? formField?.required;

  // Build aria-describedby
  const describedByParts: string[] = [];
  if (formField?.hasDescription) describedByParts.push(formField.descriptionId);
  if (formField?.hasError) describedByParts.push(formField.errorId);
  const ariaDescribedBy = describedByParts.length > 0 ? describedByParts.join(" ") : undefined;

  // Native <select> implementation for mobile accessibility & performance
  if (native) {
    return (
      <div className={styles.nativeSelectWrapper}>
        <select
          id={id}
          name={name}
          disabled={disabled}
          required={required}
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => onValueChange?.(e.target.value)}
          aria-invalid={invalid ? true : undefined}
          aria-required={required ? true : undefined}
          aria-describedby={ariaDescribedBy}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy || formField?.labelId}
          data-size={size}
          className={`${styles.nativeSelect} ${className}`.trim()}
        >
          {placeholder && (
            <option value="" disabled selected={!value && !defaultValue}>
              {placeholder}
            </option>
          )}
          {options?.map((item, idx) => {
            if ("options" in item) {
              return (
                <optgroup key={idx} label={item.label}>
                  {item.options.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              );
            }
            return (
              <option key={item.value} value={item.value} disabled={item.disabled}>
                {item.label}
              </option>
            );
          })}
        </select>
        <span className={styles.nativeChevron} aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </span>
      </div>
    );
  }

  // Radix UI Custom Select with Scoped Portal
  return (
    <RadixSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      required={required}
      name={name}
    >
      <RadixSelect.Trigger
        id={id}
        data-size={size}
        data-invalid={invalid ? "true" : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-required={required ? true : undefined}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy || formField?.labelId}
        className={`${styles.trigger} ${className}`.trim()}
      >
        <span className={styles.triggerValue}>
          {loading ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <Spinner size="sm" />
              <span>{i18n.loading}</span>
            </span>
          ) : (
            <RadixSelect.Value placeholder={placeholder || i18n.noOptions} />
          )}
        </span>
        <RadixSelect.Icon className={styles.triggerIcon}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </RadixSelect.Icon>
      </RadixSelect.Trigger>

      <RadixSelect.Portal container={portalContainer}>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          className={styles.content}
        >
          <RadixSelect.ScrollUpButton className={styles.scrollButton}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </RadixSelect.ScrollUpButton>

          <RadixSelect.Viewport className={styles.viewport}>
            {children ? (
              children
            ) : options && options.length > 0 ? (
              options.map((item, idx) => {
                if ("options" in item) {
                  return (
                    <RadixSelect.Group key={idx}>
                      <RadixSelect.Label className={styles.groupLabel}>
                        {item.label}
                      </RadixSelect.Label>
                      {item.options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled} icon={opt.icon} description={opt.description}>
                          {opt.label}
                        </SelectItem>
                      ))}
                      {idx < options.length - 1 && <RadixSelect.Separator className={styles.separator} />}
                    </RadixSelect.Group>
                  );
                }
                return (
                  <SelectItem key={item.value} value={item.value} disabled={item.disabled} icon={item.icon} description={item.description}>
                    {item.label}
                  </SelectItem>
                );
              })
            ) : (
              <div className={styles.emptyState}>{emptyText || i18n.noOptions}</div>
            )}
          </RadixSelect.Viewport>

          <RadixSelect.ScrollDownButton className={styles.scrollButton}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </RadixSelect.ScrollDownButton>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

// ── Composable Subcomponents ──
export interface SelectItemProps extends RadixSelect.SelectItemProps {
  icon?: ReactNode;
  description?: string;
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { children, icon, description, className = "", ...props },
  ref
) {
  return (
    <RadixSelect.Item
      ref={ref}
      className={`${styles.item} ${className}`.trim()}
      {...props}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "var(--sf-space-2)" }}>
        {icon && <span aria-hidden="true">{icon}</span>}
        <div className={styles.itemText}>
          <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
          {description && <span className={styles.itemDescription}>{description}</span>}
        </div>
      </div>
      <RadixSelect.ItemIndicator className={styles.itemCheckIndicator}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );
});

export const SelectGroup = RadixSelect.Group;
export const SelectLabel = forwardRef<HTMLDivElement, RadixSelect.SelectLabelProps>(function SelectLabel(
  { className = "", ...props },
  ref
) {
  return <RadixSelect.Label ref={ref} className={`${styles.groupLabel} ${className}`.trim()} {...props} />;
});
export const SelectSeparator = forwardRef<HTMLDivElement, RadixSelect.SelectSeparatorProps>(function SelectSeparator(
  { className = "", ...props },
  ref
) {
  return <RadixSelect.Separator ref={ref} className={`${styles.separator} ${className}`.trim()} {...props} />;
});
