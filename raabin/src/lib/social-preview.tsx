"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

/**
 * Follow, save and endorse, held in memory for the design preview.
 *
 * Nothing is written to storage and nothing is sent anywhere. The sets
 * exist so a button pressed on the catalog still reads as pressed on the
 * dataset page during the same visit — the way a social product would —
 * without pretending there is an account behind it.
 */

interface SocialPreviewValue {
  isFollowing: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  isEndorsed: (id: string) => boolean;
  isSkillEndorsed: (personId: string, area: string) => boolean;
  toggleFollow: (id: string) => void;
  toggleSave: (id: string) => void;
  toggleEndorse: (id: string) => void;
  toggleSkillEndorse: (personId: string, area: string) => void;
}

function skillKey(personId: string, area: string): string {
  return `${personId}::${area}`;
}

const SocialPreviewContext = createContext<SocialPreviewValue | null>(null);

function useToggle(set: Dispatch<SetStateAction<Set<string>>>) {
  return useCallback(
    (id: string) => {
      set((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [set],
  );
}

export function SocialPreviewProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [followed, setFollowed] = useState<Set<string>>(() => new Set());
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const [endorsed, setEndorsed] = useState<Set<string>>(() => new Set());
  const [skills, setSkills] = useState<Set<string>>(() => new Set());

  const toggleFollow = useToggle(setFollowed);
  const toggleSave = useToggle(setSaved);
  const toggleEndorse = useToggle(setEndorsed);
  const toggleSkill = useToggle(setSkills);

  const value = useMemo<SocialPreviewValue>(
    () => ({
      isFollowing: (id) => followed.has(id),
      isSaved: (id) => saved.has(id),
      isEndorsed: (id) => endorsed.has(id),
      isSkillEndorsed: (personId, area) => skills.has(skillKey(personId, area)),
      toggleFollow,
      toggleSave,
      toggleEndorse,
      toggleSkillEndorse: (personId, area) => toggleSkill(skillKey(personId, area)),
    }),
    [followed, saved, endorsed, skills, toggleFollow, toggleSave, toggleEndorse, toggleSkill],
  );

  return (
    <SocialPreviewContext.Provider value={value}>
      {children}
    </SocialPreviewContext.Provider>
  );
}

export function useSocialPreview(): SocialPreviewValue {
  const value = useContext(SocialPreviewContext);
  if (!value) {
    throw new Error("useSocialPreview must be used inside <SocialPreviewProvider>.");
  }
  return value;
}
