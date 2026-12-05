"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, startTransition } from "react";
import {
  deleteManagerUserAction,
  resetManagerPasswordAction,
  setManagerStatusAction,
} from "@/server/actions/admin-users";
import type { AdminManagerRow } from "@/server/queries/admin-managers";
import type { ActionResult } from "@/server/actions/action-result";
import { useActionResultToast } from "@/hooks/use-action-result-toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

async function statusAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult | null> {
  return setManagerStatusAction(formData);
}

async function deleteAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult | null> {
  return deleteManagerUserAction(formData);
}

async function resetAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult | null> {
  return resetManagerPasswordAction(formData);
}

export function AdminManagersPanel({
  managers,
  currentUserId,
}: {
  managers: AdminManagerRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [statusState, statusForm, statusPending] = useActionState(
    statusAction,
    null,
  );
  useActionResultToast(statusState, "Manager updated");

  const [deleteState, deleteForm, deletePending] = useActionState(
    deleteAction,
    null,
  );
  useActionResultToast(deleteState, "Manager removed");

  const [resetState, resetForm, resetPending] = useActionState(
    resetAction,
    null,
  );
  useActionResultToast(resetState, "Password reset");
  const [resetTarget, setResetTarget] = useState<AdminManagerRow | null>(null);
  const [newPassword, setNewPassword] = useState("");

  // State object at the time the dialog opened; a newer ok result closes it.
  const [resetBaseline, setResetBaseline] = useState<ActionResult | null>(null);
  const resetDone = resetState?.ok === true && resetState !== resetBaseline;
  const activeResetTarget = resetDone ? null : resetTarget;

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const pendingDelete =
    deletePending && confirmDeleteId ? confirmDeleteId : null;

  useEffect(() => {
    if (statusState?.ok === true || deleteState?.ok === true) {
      router.refresh();
    }
  }, [statusState, deleteState, router]);

  return (
    <div className="space-y-6">
      <div
        className="surface divide-y divide-border/40 overflow-hidden rounded-2xl"
        role="region"
        aria-label="Manager accounts"
      >
        {managers.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No manager accounts yet.
          </p>
        ) : (
          <ul>
            {managers.map((m) => {
              const isSelf = m.id === currentUserId;
              return (
                <li
                  key={m.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{m.displayName}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {m.email}
                    </p>
                    {m.teamName ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Team: {m.teamName}
                      </p>
                    ) : null}
                    <p className="mt-1 text-[0.65rem] text-muted-foreground tabular-nums">
                      Joined {m.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        m.status === "active"
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {m.status === "active" ? "Active" : "Disabled"}
                    </span>
                    {isSelf ? (
                      <span className="text-xs text-muted-foreground">
                        (you)
                      </span>
                    ) : (
                      <>
                        <form action={statusForm}>
                          <input type="hidden" name="userId" value={m.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={
                              m.status === "active" ? "disabled" : "active"
                            }
                          />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={statusPending}
                          >
                            {m.status === "active" ? "Disable" : "Enable"}
                          </Button>
                        </form>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setNewPassword("");
                            setResetBaseline(resetState);
                            setResetTarget(m);
                          }}
                        >
                          Reset password
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={deletePending}
                          onClick={() => setConfirmDeleteId(m.id)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {activeResetTarget ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetTarget(null);
          }}
        >
          <form
            action={resetForm}
            className="glass w-full max-w-sm space-y-4 rounded-3xl border border-border/60 bg-popover/95 p-6 shadow-2xl"
          >
            <div>
              <h2 className="font-heading text-xl font-semibold tracking-tight">
                Reset password
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Set a new password for {activeResetTarget.displayName} (
                {activeResetTarget.email}). Share it with them; they sign in with it
                as-is.
              </p>
            </div>
            <input type="hidden" name="userId" value={activeResetTarget.id} />
            <Input
              name="password"
              type="text"
              autoComplete="off"
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
              autoFocus
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={resetPending}
                onClick={() => setResetTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={resetPending}>
                {resetPending ? "Saving…" : "Set password"}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmDeleteId != null}
        title="Delete manager account?"
        description="This removes the account and related data (teams, transfers, scores). You cannot undo this. Season awards where they were named manager may be cleared."
        confirmLabel="Delete"
        destructive
        pending={pendingDelete != null}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (!confirmDeleteId) return;
          const id = confirmDeleteId;
          setConfirmDeleteId(null);
          const fd = new FormData();
          fd.set("userId", id);
          startTransition(() => {
            deleteForm(fd);
          });
        }}
      />
    </div>
  );
}
