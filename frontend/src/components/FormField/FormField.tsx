import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  error?: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}

export function FormField({
  label,
  error = "",
  description,
  icon: Icon,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2 font-inter group">
      <label
        className={cn(
          "text-sm leading-5 text-gray-700 group-focus-within:text-brand-base",
          error && "text-danger",
        )}
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-base",
              error && "text-danger",
            )}
          />
        )}

        {children}
      </div>

      {description && !error && (
        <span className="text-xs leading-4 text-gray-500">{description}</span>
      )}

      {error && <span className="text-xs leading-4 text-danger">{error}</span>}
    </div>
  );
}
