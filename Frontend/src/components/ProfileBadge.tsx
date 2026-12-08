"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { UserCircle } from "lucide-react";
import type { UserProfile } from "@/types";

/** Dispatched by the profile page after a successful save so the navbar
 *  avatar (which stays mounted across client-side navigation) updates
 *  immediately instead of waiting for a full page reload. */
export const PROFILE_UPDATED_EVENT = "studyos:profile-updated";

/** Whether the signed-in user's profile is still incomplete. Refetches on
 *  route change, tab focus, and PROFILE_UPDATED_EVENT. */
function useProfileIncomplete(): boolean {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname();

  const refetch = useCallback(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data: { exists: boolean; profile: UserProfile | null }) => {
        setProfile(data.profile);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch, pathname]);

  useEffect(() => {
    window.addEventListener(PROFILE_UPDATED_EVENT, refetch);
    window.addEventListener("focus", refetch);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, refetch);
      window.removeEventListener("focus", refetch);
    };
  }, [refetch]);

  return loaded && !profile?.completed;
}

/**
 * The user's profile photo, at the right end of the navbar. Its menu has a
 * "Profile" link, and a small amber dot sits on the photo while the profile
 * is incomplete (profile stays optional, so this never blocks anything).
 */
export function ProfileAvatar() {
  const incomplete = useProfileIncomplete();

  return (
    <span className="relative flex items-center">
      <UserButton>
        <UserButton.MenuItems>
          <UserButton.Link
            label={incomplete ? "Profile · Complete it for better results" : "Profile"}
            labelIcon={<UserCircle size={16} />}
            href="/profile"
          />
        </UserButton.MenuItems>
      </UserButton>
      {incomplete && (
        <span
          className="pointer-events-none absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-surface"
          aria-label="Profile incomplete"
          title="Complete your profile for better results"
        />
      )}
    </span>
  );
}
