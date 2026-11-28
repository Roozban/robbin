"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  currentUsername,
  libraryVersion,
  readLibrary,
  subscribeLibrary,
  updateLibrary,
} from "@/lib/user-library";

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

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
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
  useSyncExternalStore(subscribeLibrary, libraryVersion, () => 0);
  const [followed, setFollowed] = useState<Set<string>>(() => new Set());
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const [endorsed, setEndorsed] = useState<Set<string>>(() => new Set());
  const [skills, setSkills] = useState<Set<string>>(() => new Set());

  const toggleFollow = useCallback(
    (id: string) => {
      const username = currentUsername();
      if (username) {
        updateLibrary(username, (library) => ({
          ...library,
          followedIds: toggleId(library.followedIds, id),
        }));
        return;
      }
      setFollowed((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [],
  );
  const toggleSave = useCallback(
    (id: string) => {
      const username = currentUsername();
      if (username) {
        updateLibrary(username, (library) => ({
          ...library,
          savedIds: toggleId(library.savedIds, id),
        }));
        return;
      }
      setSaved((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [],
  );
  const toggleEndorse = useToggle(setEndorsed);
  const toggleSkill = useToggle(setSkills);

  const value = useMemo<SocialPreviewValue>(
    () => ({
      isFollowing: (id) =>
        currentUsername()
          ? readLibrary(currentUsername()).followedIds.includes(id)
          : followed.has(id),
      isSaved: (id) =>
        currentUsername()
          ? readLibrary(currentUsername()).savedIds.includes(id)
          : saved.has(id),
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
