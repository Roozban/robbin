"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatMoney, formatRial, formatToman } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

/** Sample presets. Toman figures are not a conversion of the dollar presets. */
const USD_PRESETS = [25, 50, 100, 250];
const TOMAN_PRESETS = [500_000, 1_000_000, 2_000_000, 5_000_000];

export function PledgeDialog({
  open,
  onOpenChange,
  title,
  description,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
}) {
  const { t, lang } = useLanguage();
  const toman = lang === "fa";
  const presets = toman ? TOMAN_PRESETS : USD_PRESETS;
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const [done, setDone] = useState(false);
  const chosen = selected != null && presets.includes(selected) ? selected : presets[1];

  function close(next: boolean) {
    if (!next) {
      setDone(false);
      setCustom("");
      setSelected(null);
    }
    onOpenChange(next);
  }

  const customValue = Number(custom);
  const amount = custom.trim() !== "" && customValue > 0 ? customValue : chosen;
  const formatted = toman ? formatToman(amount, lang) : formatMoney(amount, lang);

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description ?? t.funding.tiersNote}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-3">
            <p className="text-sm font-medium">{t.funding.noPaymentTitle}</p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t.funding.pledged(formatted)} {t.funding.noPaymentBody}
            </p>
            {toman ? (
              <p className="text-muted-foreground text-xs">
                {formatRial(amount * 10, lang)}
              </p>
            ) : null}
            <Button type="button" onClick={() => close(false)}>
              {t.common.close}
            </Button>
          </div>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              setDone(true);
            }}
          >
            <div
              role="radiogroup"
              aria-label={t.funding.supportAmount}
              className="grid grid-cols-2 gap-2"
            >
              {presets.map((preset) => {
                const on = custom.trim() === "" && chosen === preset;
                const label = toman
                  ? formatToman(preset, lang)
                  : formatMoney(preset, lang);
                return (
                  <button
                    key={preset}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={
                      on
                        ? "border-primary bg-accent rounded-lg border px-2 py-2 text-sm font-medium"
                        : "border-border hover:bg-muted rounded-lg border px-2 py-2 text-sm"
                    }
                    onClick={() => {
                      setCustom("");
                      setSelected(preset);
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {toman ? (
              <p className="text-muted-foreground text-xs">{formatRial(amount * 10, lang)}</p>
            ) : null}
            <label className="block text-sm">
              <span className="text-muted-foreground text-xs">{t.funding.supportCustom}</span>
              <Input
                className="mt-1"
                inputMode="numeric"
                value={custom}
                onChange={(event) => setCustom(event.target.value.replace(/[^\d]/g, ""))}
                placeholder={t.funding.supportAmount}
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">{t.funding.supportCta}</Button>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                {t.common.cancel}
              </Button>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {t.funding.supportDisabled}
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function SupportButton({
  title,
  label,
  variant = "outline",
  size = "sm",
}: {
  title: string;
  label: string;
  variant?: "default" | "outline" | "secondary";
  size?: "sm" | "default";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <PledgeDialog open={open} onOpenChange={setOpen} title={title} />
    </>
  );
}
