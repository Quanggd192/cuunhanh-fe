"use client";
import { type ReactNode, useState } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "./ui/dialog";

interface Props {
  title: string;
  description: string;
  confirm: string;
  danger?: boolean;
  trigger: ReactNode;
  onConfirm: () => Promise<unknown>;
}

export function ConfirmDialog({ title, description, confirm, danger, trigger, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} description={description}>
        <div className="flex justify-end gap-3">
          <DialogClose asChild>
            <Button variant="outline">Quay lại</Button>
          </DialogClose>
          <Button
            variant={danger ? "danger" : "primary"}
            pending={pending}
            onClick={async () => {
              setPending(true);
              await onConfirm();
              setPending(false);
              setOpen(false);
            }}
          >
            {confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
