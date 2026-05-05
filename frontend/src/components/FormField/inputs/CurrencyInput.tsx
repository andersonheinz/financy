import { cn } from "@/lib/utils";

interface CurrencyInputProps {
  value: number;
  onChangeValue: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  hasIcon?: boolean;
  className?: string;
}

function formatCurrencyValue(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0);
}

export function CurrencyInput({
  value,
  onChangeValue,
  placeholder,
  disabled = false,
  hasIcon = false,
  className,
}: CurrencyInputProps) {
  function handleChange(value: string) {
    const digitsOnly = value.replace(/\D/g, "");

    if (!digitsOnly) {
      onChangeValue(0);
      return;
    }

    onChangeValue(Number(digitsOnly) / 100);
  }

  return (
    <input
      type="text"
      value={formatCurrencyValue(value)}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(event) => handleChange(event.target.value)}
      className={cn(
        "h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-base disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500",
        hasIcon && "pl-10",
        className,
      )}
    />
  );
}
