"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { getMyProfile } from "@/features/user/profile/services/profile.service";
import { resolveImageUrl } from "@/shared/utils/imageUrl";
import { getInitials, photoFromProfileEvent } from "@/shared/utils/avatar";

/** Last photo seen for each user, so a remounted header paints at once. Keyed by user, never shared. */
const photoCache = new Map<string, string>();

/**
 * The signed-in user's profile photo. It belongs to one user id: when the user changes
 * the previous photo is never shown, and nothing is shown until the new one is known.
 */
function useProfilePhoto(userKey: string | undefined, enabled: boolean) {
  const [state, setState] = useState<{ key?: string; photo: string }>({ photo: "" });

  useEffect(() => {
    if (!enabled || !userKey) return;
    let active = true;
    getMyProfile()
      .then((res) => {
        if (!active || !res.success) return;
        const photo = res.data?.profilePhoto || "";
        photoCache.set(userKey, photo);
        setState({ key: userKey, photo });
      })
      .catch(() => {
        // No profile yet, or the server is unreachable: keep whatever is known for this user.
      });

    const onUpdated = (event: Event) => {
      const photo = photoFromProfileEvent((event as CustomEvent).detail);
      photoCache.set(userKey, photo);
      setState({ key: userKey, photo });
    };
    window.addEventListener("emple:profile-updated", onUpdated);
    return () => {
      active = false;
      window.removeEventListener("emple:profile-updated", onUpdated);
    };
  }, [enabled, userKey]);

  if (!enabled || !userKey) return "";
  return state.key === userKey ? state.photo : photoCache.get(userKey) ?? "";
}

/**
 * Circle with the photo. The coloured fallback and initials exist ONLY while there is no
 * usable image (none, loading, or failed); once the image has loaded the circle has no
 * background of its own, so transparent PNG areas show the page behind, as on the Portfolio card.
 */
export function Avatar({ src, initials, className = "h-10 w-10 text-sm" }: { src: string; initials: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setFailed(false);
    setLoaded(Boolean(img.current?.complete && img.current.naturalWidth > 0));
  }, [src]);
  const showImage = Boolean(src) && !failed;
  const ready = showImage && loaded;
  return (
    <span
      className={`relative inline-flex aspect-square shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-bold text-white ${className}`}
      style={ready ? undefined : { background: "linear-gradient(135deg, #f15a22, #ff9a5c)" }}
    >
      {!ready && <span aria-hidden>{initials}</span>}
      {showImage && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={img}
          key={src}
          src={src}
          alt=""
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full rounded-full object-cover object-center ${ready ? "" : "opacity-0"}`}
        />
      )}
    </span>
  );
}

type Props = {
  userKey?: string;
  name?: string;
  email?: string;
  onLogout: () => void | Promise<void>;
};

export default function UserMenu({ userKey, name, email, onLogout }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const photo = resolveImageUrl(useProfilePhoto(userKey, true));
  const initials = getInitials(name, email);
  const label = name || email || "User";

  const close = useCallback((refocus = false) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const item =
    "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:bg-orange-500/10";

  return (
    <div className="relative shrink-0" ref={root}>
      <button
        ref={trigger}
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-transparent p-0 transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)] sm:h-10 sm:w-10"
      >
        <Avatar src={photo} initials={initials} className="h-full w-full text-xs sm:text-sm" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-[0_12px_32px_rgba(0,0,0,0.3)] animate-[fadeIn_0.15s_ease]"
        >
          <div className="flex items-center gap-3 px-4 py-3.5">
            <Avatar src={photo} initials={initials} className="h-11 w-11 text-sm" />
            <div className="min-w-0">
              <p className="m-0 truncate text-sm font-semibold">{label}</p>
              {email && email !== label && <p className="m-0 truncate text-xs text-[var(--muted2)]">{email}</p>}
            </div>
          </div>
          <div className="h-px bg-[var(--border)]" />
          <button
            type="button"
            role="menuitem"
            className={`${item} hover:bg-orange-500/10 hover:text-orange-500`}
            onClick={() => {
              close();
              router.push("/user/profile");
            }}
          >
            <User size={16} aria-hidden /> Profile
          </button>
          <div className="h-px bg-[var(--border)]" />
          <button
            type="button"
            role="menuitem"
            className={`${item} text-red-500 hover:bg-red-500/10`}
            onClick={() => {
              photoCache.clear();
              close();
              void onLogout();
            }}
          >
            <LogOut size={16} aria-hidden /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
