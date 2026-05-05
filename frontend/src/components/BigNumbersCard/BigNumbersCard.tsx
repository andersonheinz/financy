import { Skeleton } from "@/components/Skeleton";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface BigNumbersCardProps {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  value: string;
  loading: boolean;
}

export function BigNumbersCard({
  icon: Icon,
  iconClassName,
  title,
  value,
  loading,
}: BigNumbersCardProps) {
  return (
    <div className="flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <Icon className={cn("h-5 w-5", iconClassName)} />
        <span className="text-xs font-medium uppercase text-gray-500">
          {title}
        </span>
      </div>

      <span className="text-[28px] font-bold leading-8 text-gray-800">
        {loading ? <Skeleton className="h-8 w-[120px]" /> : value}
      </span>
    </div>
  );
}
