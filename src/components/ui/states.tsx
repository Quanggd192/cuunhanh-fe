import type { ReactNode } from "react";
import { errorMessage } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("animate-pulse rounded-lg bg-mist", className)} />
);

export const ListSkeleton = ({ rows = 3, className = "h-28" }: { rows?: number; className?: string }) => (
  <div role="status" aria-label="Đang tải" className="space-y-3">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className={className} />
    ))}
  </div>
);

export const Empty = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="rounded-lg bg-mist px-5 py-8">
    <p className="text-lg font-bold">{title}</p>
    {children && <div className="mt-1 max-w-prose text-muted">{children}</div>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const LoadError = ({ error, retry }: { error: unknown; retry?: () => void }) => (
  <div role="alert" className="rounded-lg border-2 border-urgent px-5 py-5">
    <p className="font-semibold">{errorMessage(error)}</p>
    {retry && (
      <Button variant="outline" size="sm" className="mt-3" onClick={retry}>
        Tải lại
      </Button>
    )}
  </div>
);

export const PageTitle = ({
  children,
  note,
  action,
}: {
  children: ReactNode;
  note?: ReactNode;
  action?: ReactNode;
}) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="sign-type text-2xl text-primary sm:text-3xl">{children}</h1>
      {note && <p className="mt-1 max-w-prose text-muted">{note}</p>}
    </div>
    {action}
  </div>
);
