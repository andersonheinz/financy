import { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={twMerge("bg-gray-300 rounded-lg animate-pulse", className)}
      {...props}
    />
  );
}
