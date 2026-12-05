"use client";

import { useSyncExternalStore } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Red confirm button, for deleting or losing work. */
  destructive?: boolean;
  /** Work to do after confirm, while the dialog stays open with a spinner. If it throws, the dialog stays open so the user can retry or cancel. */
  onConfirm?: () => Promise<void>;
};

type State = { open: boolean; options: ConfirmOptions | null; resolve?: (ok: boolean) => void; busy?: boolean };

// One dialog for the whole site, so any code can ask without adding its own dialog state.
let state: State = { open: false, options: null };
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((listener) => listener());
};

/** The site's own "Are you sure?" dialog, used instead of the browser's window.confirm. Resolves true on confirm. */
export const confirmDialog = (options: ConfirmOptions) =>
  new Promise<boolean>((resolve) => {
    state.resolve?.(false);
    set({ open: true, options, resolve });
  });

const answer = (ok: boolean) => {
  if (state.busy) return;
  state.resolve?.(ok);
  // Keep the text while the dialog fades out.
  set({ open: false, options: state.options });
};

const confirm = async () => {
  const work = state.options?.onConfirm;
  if (!work) return answer(true);
  set({ ...state, busy: true });
  try {
    await work();
    set({ ...state, busy: false });
    answer(true);
  } catch {
    set({ ...state, busy: false });
  }
};

/** Mounted once in the root layout. */
export function ConfirmDialogHost() {
  const { open, options, busy } = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && answer(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{options?.title}</AlertDialogTitle>
          {options?.description && <AlertDialogDescription>{options.description}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{options?.cancelLabel ?? "Cancel"}</AlertDialogCancel>
          <AlertDialogAction
            variant={options?.destructive ? "destructive" : "default"}
            onClick={() => void confirm()}
            disabled={busy}
            aria-busy={busy}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {options?.confirmLabel ?? "OK"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
