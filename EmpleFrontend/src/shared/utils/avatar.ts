/** Up to two initials from a name; the first two characters of an email when there is no name. */
export function getInitials(name?: string | null, email?: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const letters = words
    .map((word) => Array.from(word).find((ch) => /[\p{L}\p{N}]/u.test(ch)) ?? "")
    .filter(Boolean);
  if (letters.length) return letters.slice(0, 2).join("").toUpperCase();
  const fromEmail = Array.from((email ?? "").trim()).filter((ch) => /[\p{L}\p{N}]/u.test(ch)).slice(0, 2).join("");
  return fromEmail ? fromEmail.toUpperCase() : "U";
}

/** The photo carried by an `emple:profile-updated` event; none means the photo was removed. */
export function photoFromProfileEvent(detail: unknown): string {
  if (!detail || typeof detail !== "object") return "";
  const value = (detail as { profilePhoto?: unknown }).profilePhoto;
  return typeof value === "string" ? value : "";
}
