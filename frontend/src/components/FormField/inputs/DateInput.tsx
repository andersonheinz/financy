import { cn } from "@/lib/utils";

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasIcon?: boolean;
}

export function DateInput({
  className,
  hasIcon = false,
  ...props
}: DateInputProps) {
  return (
    <input
      {...props}
      type="date"
      className={cn(
        "h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none transition focus:border-brand-base disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500",
        hasIcon && "pl-10",
        className,
      )}
    />
  );
}
