import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, className = "", ...rest }: InputProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-slate-200">{label}</span>
      <input
        className={`rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${className}`}
        {...rest}
      />
    </label>
  );
}


