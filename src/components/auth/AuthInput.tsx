import type { InputHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Something to show at the right edge of the field, such as a show/hide button */
  trailing?: ReactNode;
  /** Small message under the field */
  hint?: ReactNode;
};

export default function AuthInput({
  id,
  label,
  icon: Icon,
  trailing,
  hint,
  ...inputProps
}: AuthInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-800">
        {label}
      </label>

      <div className="group relative">
        <Icon
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-stone-400 transition-colors duration-200 group-focus-within:text-[#1C3516]"
        />
        <input
          id={id}
          {...inputProps}
          className={`h-12 w-full rounded-xl border border-stone-300 bg-white/90 pl-11 text-[15px] text-stone-900 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-stone-400 hover:border-stone-400 focus:border-[#1C3516] focus:bg-white focus:ring-4 focus:ring-[#1C3516]/10 disabled:opacity-60 ${
            trailing ? "pr-12" : "pr-4"
          }`}
        />
        {trailing && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</div>
        )}
      </div>

      {hint}
    </div>
  );
}