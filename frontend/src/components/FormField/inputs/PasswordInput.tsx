import { Eye, EyeClosed } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PasswordInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  hasIcon?: boolean;
}

export function PasswordInput({
  className,
  hasIcon = false,
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <input
        {...props}
        type={showPassword ? "text" : "password"}
        className={cn(
          "h-12 w-full rounded-lg border border-gray-300 bg-white px-4 pr-10 text-base text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-base disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500",
          hasIcon && "pl-10",
          className,
        )}
      />

      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-gray-700"
      >
        {showPassword ? (
          <Eye className="h-4 w-4" />
        ) : (
          <EyeClosed className="h-4 w-4" />
        )}
      </button>
    </>
  );
}
