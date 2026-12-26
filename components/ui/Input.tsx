"use client";

import type { InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, className = "", id, ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">{label}</span>}
      <input
        id={inputId}
        className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/40 dark:bg-slate-950 dark:text-slate-100 ${
          error
            ? "border-rose-400 focus:border-rose-500 dark:border-rose-500"
            : "border-slate-300 focus:border-teal-500 dark:border-slate-700"
        } ${className}`}
        {...props}
      />
      {error ? (
        <span className="mt-1.5 block text-xs text-rose-600 dark:text-rose-400">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
      ) : null}
    </label>
  );
}
