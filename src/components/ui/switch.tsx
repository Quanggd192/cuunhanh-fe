"use client";
import { Switch as Radix } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Switch = ({ className, ...props }: ComponentProps<typeof Radix.Root>) => (
  <Radix.Root
    className={cn(
      "inline-flex h-7 w-12 shrink-0 items-center rounded-full bg-[#7683ab] p-1 transition-colors disabled:opacity-55 data-[state=checked]:bg-duty",
      className,
    )}
    {...props}
  >
    <Radix.Thumb className="size-5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
  </Radix.Root>
);
