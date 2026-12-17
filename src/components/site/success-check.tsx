"use client";

import * as React from "react";

/**
 * A tick that draws itself once. Used only where a message has really been
 * delivered, so the movement confirms something rather than decorates. The
 * stroke is drawn in CSS and shows fully drawn when motion is off.
 */
export function SuccessCheck({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle className="check-circle" cx="24" cy="24" r="21" />
      <path className="check-mark" d="M14 25l7 7 13-15" />
    </svg>
  );
}

/**
 * Replaces a form once its message has gone. It is a status region and takes
 * focus, because the form it replaces held focus until a moment ago.
 */
export function FormSent({
  title,
  message,
  resetLabel = "Send another message",
  onReset,
  compact = false,
}: {
  title: string;
  message: string;
  resetLabel?: string;
  onReset: () => void;
  compact?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div
      ref={ref}
      role="status"
      tabIndex={-1}
      className={
        compact
          ? "flex items-start gap-3 text-left outline-none"
          : "flex flex-col items-center rounded-2xl border border-border bg-card p-8 text-center outline-none sm:p-12"
      }
    >
      <SuccessCheck
        className={`shrink-0 text-primary ${compact ? "h-7 w-7" : "h-14 w-14"}`}
      />
      <div>
        <p
          className={`font-display text-foreground ${compact ? "text-base" : "mt-5 text-sub"}`}
        >
          {title}
        </p>
        <p
          className={`leading-relaxed text-muted-foreground ${compact ? "mt-1 text-sm" : "mx-auto mt-3 max-w-md text-base"}`}
        >
          {message}
        </p>
        <button
          type="button"
          onClick={onReset}
          className={`cursor-pointer text-sm font-semibold text-primary underline underline-offset-4 hover:text-foreground ${compact ? "mt-2" : "mt-6"}`}
        >
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
