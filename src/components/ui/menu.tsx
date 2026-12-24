"use client";
import { DropdownMenu as Radix } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Menu = Radix.Root;
export const MenuTrigger = Radix.Trigger;

export const MenuContent = ({ className, ...props }: ComponentProps<typeof Radix.Content>) => (
  <Radix.Portal>
    <Radix.Content
      sideOffset={8}
      className={cn("z-50 min-w-56 rounded-2xl border border-line bg-white p-2 shadow-float", className)}
      {...props}
    />
  </Radix.Portal>
);

export const MenuItem = ({ className, ...props }: ComponentProps<typeof Radix.Item>) => (
  <Radix.Item
    className={cn(
      "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 font-medium outline-none data-[highlighted]:bg-notice data-[highlighted]:text-primary-dark [&_svg]:size-5",
      className,
    )}
    {...props}
  />
);
