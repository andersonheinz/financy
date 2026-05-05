import { cn } from "@/lib/utils";

type SelectOption = {
  label: string;
  value: string;
};

interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  hasIcon?: boolean;
}

export function SelectInput({
  options,
  className,
  hasIcon = false,
  ...props
}: SelectInputProps) {
  return (
    <select
      {...props}
      className={cn(
        "h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none transition focus:border-brand-base disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500",
        hasIcon && "pl-10",
        className,
      )}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
