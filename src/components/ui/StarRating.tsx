type Props = { stars: 0 | 1 | 2 | 3; size?: number; animate?: boolean; className?: string };

function Star({ filled, size, delay, animate }: { filled: boolean; size: number; delay: number; animate: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={filled && animate ? "animate-star-pop" : undefined}
      style={filled && animate ? { animationDelay: `${delay}ms` } : undefined}
    >
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
        fill={filled ? "var(--color-sun-400)" : "var(--color-ink-100)"}
        stroke={filled ? "var(--color-sun-500)" : "var(--color-ink-300)"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRating({ stars, size = 24, animate = false, className = "" }: Props) {
  return (
    <span
      role="img"
      aria-label={`${stars} out of 3 stars`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {[0, 1, 2].map((i) => (
        <Star key={i} filled={i < stars} size={size} delay={i * 180} animate={animate} />
      ))}
    </span>
  );
}
