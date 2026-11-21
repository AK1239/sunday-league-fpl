"use client";

import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/pick/bottom-sheet";
import { KitPicker } from "@/components/admin/kit-picker";
import { PlayerShirt } from "@/components/fantasy/player-shirt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toastActionResult } from "@/lib/app-toast";
import { AVAILABILITY_CHANCES, toAvailabilityChance } from "@/lib/availability";
import { isKitKey, type KitKey } from "@/lib/kits";
import { updatePlayerAction } from "@/server/actions/players";

export function EditPlayerModal({
  open,
  onClose,
  player,
}: {
  open: boolean;
  onClose: () => void;
  player: {
    id: string;
    displayName: string;
    kitKey: string | null;
    availabilityChance: number | null;
    availabilityReason: string | null;
  };
}) {
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(player.displayName);
  const [kit, setKit] = useState<KitKey>(
    player.kitKey && isKitKey(player.kitKey) ? player.kitKey : "neutral",
  );

  const [chance, setChance] = useState<string>(
    String(toAvailabilityChance(player.availabilityChance) ?? 100),
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Edit player"
      description={player.displayName}
    >
      <form
        className="space-y-5"
        action={(formData) => {
          startTransition(async () => {
            const result = await updatePlayerAction(player.id, formData);
            toastActionResult(result, "Player updated");
            if (result.ok) onClose();
          });
        }}
      >
        <div className="flex justify-center rounded-2xl bg-gradient-to-b from-primary/15 to-transparent py-4">
          <PlayerShirt
            name={name || player.displayName}
            kitKey={kit}
            size="xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`edit-name-${player.id}`}>Display name</Label>
          <Input
            id={`edit-name-${player.id}`}
            name="displayName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="off"
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label>Shirt</Label>
          <KitPicker
            value={kit}
            onChange={setKit}
            playerName={name || player.displayName}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`edit-availability-${player.id}`}>
            Chance of playing
          </Label>
          <select
            id={`edit-availability-${player.id}`}
            name="availabilityChance"
            value={chance}
            onChange={(e) => setChance(e.target.value)}
            disabled={pending}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="100">100% — fit</option>
            {[...AVAILABILITY_CHANCES].reverse().map((c) => (
              <option key={c} value={c}>
                {c}%
              </option>
            ))}
          </select>
          {chance !== "100" ? (
            <Input
              name="availabilityReason"
              defaultValue={player.availabilityReason ?? ""}
              placeholder="Reason, e.g. injury, exams"
              maxLength={80}
              autoComplete="off"
              disabled={pending}
              aria-label="Availability reason"
            />
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`edit-avatar-${player.id}`}>
            Avatar{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>
          <Input
            id={`edit-avatar-${player.id}`}
            name="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={pending}
          />
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
