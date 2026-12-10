const sizes = { sm: "h-10 w-10 text-2xl", md: "h-14 w-14 text-3xl", lg: "h-24 w-24 text-6xl" };

/** `avatar` is an emoji string (as stored in profiles.avatar). */
export function Avatar({
  avatar,
  label,
  size = "md",
}: {
  avatar: string;
  label: string;
  size?: keyof typeof sizes;
}) {
  return (
    <span
      role="img"
      aria-label={`${label}'s avatar`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-4 border-white bg-brand-100 shadow ${sizes[size]}`}
    >
      {avatar}
    </span>
  );
}
