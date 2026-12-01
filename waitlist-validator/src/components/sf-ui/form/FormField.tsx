"use client";

import React, { createContext, useContext, forwardRef, ReactNode, HTMLAttributes } from "react";
import { useSafeId } from "../utils/useSafeId";
import { useSfI18n } from "../utils/i18n";
import { VisuallyHidden } from "../utils/VisuallyHidden";
import styles from "./FormField.module.css";

interface FormFieldContextValue {
  id: string;
  labelId: string;
  descriptionId: string;
  errorId: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  hasDescription: boolean;
  hasError: boolean;
  setHasDescription: (v: boolean) => void;
  setHasError: (v: boolean) => void;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormField() {
  return useContext(FormFieldContext);
}

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  id?: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  { id: explicitId, required, invalid, disabled, children, className = "", ...props },
  ref
) {
  const generatedId = useSafeId(explicitId, "sf-field");
  const labelId = `${generatedId}-label`;
  const descriptionId = `${generatedId}-desc`;
  const errorId = `${generatedId}-error`;

  const [hasDescription, setHasDescription] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const contextValue: FormFieldContextValue = {
    id: generatedId,
    labelId,
    descriptionId,
    errorId,
    required,
    invalid,
    disabled,
    hasDescription,
    hasError,
    setHasDescription,
    setHasError,
  };

  return (
    <FormFieldContext.Provider value={contextValue}>
      <div
        ref={ref}
        data-disabled={disabled ? "true" : undefined}
        data-invalid={invalid ? "true" : undefined}
        className={`${styles.field} ${className}`.trim()}
        {...props}
      >
        {children}
      </div>
    </FormFieldContext.Provider>
  );
});

export interface FormLabelProps extends HTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
  requiredMarker?: boolean;
  optionalMarker?: boolean;
}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(function FormLabel(
  { children, requiredMarker = true, className = "", ...props },
  ref
) {
  const ctx = useFormField();
  const i18n = useSfI18n();
  const isRequired = ctx?.required;

  return (
    <div className={styles.labelWrapper}>
      <label
        ref={ref}
        id={ctx?.labelId}
        htmlFor={ctx?.id}
        className={`${styles.label} ${className}`.trim()}
        {...props}
      >
        {children}
        {isRequired && requiredMarker && (
          <span className={styles.requiredMarker} aria-hidden="true">
            *
            <VisuallyHidden> ({i18n.required})</VisuallyHidden>
          </span>
        )}
      </label>
    </div>
  );
});

export interface FormDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export const FormDescription = forwardRef<HTMLParagraphElement, FormDescriptionProps>(
  function FormDescription({ children, className = "", ...props }, ref) {
    const ctx = useFormField();

    React.useEffect(() => {
      ctx?.setHasDescription(true);
      return () => ctx?.setHasDescription(false);
    }, [ctx]);

    return (
      <p
        ref={ref}
        id={ctx?.descriptionId}
        className={`${styles.description} ${className}`.trim()}
        {...props}
      >
        {children}
      </p>
    );
  }
);

export interface FormErrorMessageProps extends HTMLAttributes<HTMLParagraphElement> {
  children?: ReactNode;
}

export const FormErrorMessage = forwardRef<HTMLParagraphElement, FormErrorMessageProps>(
  function FormErrorMessage({ children, className = "", ...props }, ref) {
    const ctx = useFormField();

    React.useEffect(() => {
      if (children) {
        ctx?.setHasError(true);
      } else {
        ctx?.setHasError(false);
      }
      return () => ctx?.setHasError(false);
    }, [children, ctx]);

    if (!children) return null;

    return (
      <p
        ref={ref}
        id={ctx?.errorId}
        role="alert"
        aria-live="polite"
        className={`${styles.error} ${className}`.trim()}
        {...props}
      >
        {children}
      </p>
    );
  }
);
