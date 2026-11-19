"use client";

import { useRef, useEffect } from "react";

interface OtpInputProps {
  value: string;
  onChange: (val: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  disabled?: boolean;
}

export default function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Focus first empty input on mount
    const firstEmpty = value.length < length ? value.length : length - 1;
    inputRefs.current[firstEmpty]?.focus();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const rawVal = e.target.value;
    const digit = rawVal.replace(/\D/g, "").slice(-1); // only last numeric char

    const chars = value.split("");
    while (chars.length < length) chars.push("");

    chars[idx] = digit;
    const newVal = chars.join("").slice(0, length);
    onChange(newVal);

    if (newVal.replace(/\D/g, "").length === length && onComplete) {
      onComplete(newVal);
    } else if (digit && idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace") {
      if (!value[idx] && idx > 0) {
        inputRefs.current[idx - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pasted) {
      onChange(pasted);
      if (pasted.length === length && onComplete) {
        onComplete(pasted);
      } else {
        const nextIdx = Math.min(pasted.length, length - 1);
        inputRefs.current[nextIdx]?.focus();
      }
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {Array.from({ length }).map((_, idx) => {
        const char = value[idx] || "";
        const isFilled = char !== "";
        return (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            disabled={disabled}
            value={char}
            onChange={(e) => handleChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPaste={handlePaste}
            className={`w-11 h-14 sm:w-13 sm:h-16 text-center text-xl sm:text-2xl font-black font-heading rounded-2xl border transition-all duration-200 outline-none select-none ${
              isFilled
                ? "bg-[#6C4DFF]/15 border-[#6C4DFF] text-white shadow-[0_0_20px_rgba(108,77,255,0.35)]"
                : "bg-white/[0.04] border-white/12 text-white/90 focus:border-[#6C4DFF] focus:bg-[#6C4DFF]/10 focus:shadow-[0_0_15px_rgba(108,77,255,0.25)]"
            } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-text"}`}
          />
        );
      })}
    </div>
  );
}
