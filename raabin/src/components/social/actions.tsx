"use client";

import { Bookmark, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Dataset, Researcher } from "@/data/types";
import { localiseDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { useSocialPreview } from "@/lib/social-preview";
import { cn } from "@/lib/utils";

export function FollowButton({
  person,
  className,
  size = "xs",
}: {
  person: Researcher;
  className?: string;
  size?: "xs" | "sm";
}) {
  const { t, lang } = useLanguage();
  const social = useSocialPreview();
  const on = social.isFollowing(person.id);
  const name = person.name[lang];

  return (
    <Button
      type="button"
      size={size}
      variant={on ? "secondary" : "outline"}
      aria-pressed={on}
      aria-label={localiseDigits(
        on ? t.social.followingPerson(name) : t.social.followPerson(name),
        lang,
      )}
      className={cn("shrink-0", className)}
      onClick={() => social.toggleFollow(person.id)}
    >
      {on ? <Check /> : null}
      {on ? t.social.following : t.social.follow}
    </Button>
  );
}

export function EndorseButton({
  person,
  size = "xs",
}: {
  person: Researcher;
  size?: "xs" | "sm";
}) {
  const { t, lang } = useLanguage();
  const social = useSocialPreview();
  const on = social.isEndorsed(person.id);
  const name = person.name[lang];

  return (
    <Button
      type="button"
      size={size}
      variant={on ? "secondary" : "outline"}
      aria-pressed={on}
      aria-label={localiseDigits(
        on ? t.social.endorsedPerson(name) : t.social.endorsePerson(name),
        lang,
      )}
      onClick={() => social.toggleEndorse(person.id)}
    >
      {on ? t.social.endorsed : t.social.endorse}
    </Button>
  );
}

export function SaveButton({
  dataset,
  labeled = false,
  className,
}: {
  dataset: Dataset;
  /** Show the word as well as the icon. Cards use the icon alone. */
  labeled?: boolean;
  className?: string;
}) {
  const { t, lang } = useLanguage();
  const social = useSocialPreview();
  const on = social.isSaved(dataset.id);
  const title = dataset.title[lang];

  return (
    <Button
      type="button"
      size={labeled ? "sm" : "icon-sm"}
      variant={on ? "secondary" : "outline"}
      aria-pressed={on}
      aria-label={localiseDigits(
        on ? t.social.savedDataset(title) : t.social.saveDataset(title),
        lang,
      )}
      title={on ? t.social.saved : t.social.save}
      className={cn(labeled ? undefined : "bg-card/90 backdrop-blur", className)}
      onClick={() => social.toggleSave(dataset.id)}
    >
      <Bookmark className={on ? "fill-current" : undefined} />
      {labeled ? (on ? t.social.saved : t.social.save) : null}
    </Button>
  );
}
