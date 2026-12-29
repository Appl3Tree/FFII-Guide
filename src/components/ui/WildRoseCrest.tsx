import { useId } from 'react';

interface WildRoseCrestProps {
  className?: string;
  decorative?: boolean;
}

export function WildRoseCrest({
  className = 'h-9 w-9 shrink-0',
  decorative = true,
}: WildRoseCrestProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const shieldGradId = `${uid}-rose-shield`;
  const goldGradId = `${uid}-rose-gold`;
  const petalOuterId = `${uid}-rose-outer`;
  const petalInnerId = `${uid}-rose-inner`;
  const thornGlowId = `${uid}-rose-glow`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'Wild Rose Rebellion gilded crimson seal'}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={shieldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6d142e" />
          <stop offset="55%" stopColor="#3c0918" />
          <stop offset="100%" stopColor="#1b060d" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#e6b85c" />
          <stop offset="100%" stopColor="#a1701e" />
        </linearGradient>
        <radialGradient id={petalOuterId} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="55%" stopColor="#be123c" />
          <stop offset="100%" stopColor="#6d0e28" />
        </radialGradient>
        <radialGradient id={petalInnerId} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="50%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id={thornGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#e6b85c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer Gilded Rebel Seal */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill={`url(#${shieldGradId})`}
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.4"
      />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="none"
        stroke="#e6b85c"
        strokeWidth="0.9"
        strokeOpacity="0.7"
        strokeDasharray="3 2"
      />

      {/* Subtle brass-gold radiance behind the blossom */}
      <circle cx="32" cy="31" r="19" fill={`url(#${thornGlowId})`} />

      {/* Crossed Rebel Sabers / Thorns */}
      <line x1="16" y1="48" x2="48" y2="16" stroke="#e6b85c" strokeWidth="1.4" strokeOpacity="0.75" />
      <line x1="48" y1="48" x2="16" y2="16" stroke="#e6b85c" strokeWidth="1.4" strokeOpacity="0.75" />

      {/* Emerald-Bronze Sepals */}
      <path
        d="M32 45 C26 45 20 49 18 52 C23 51 28 50 32 48 C36 50 41 51 46 52 C44 49 38 45 32 45 Z"
        fill="#065f46"
        stroke="#e6b85c"
        strokeWidth="0.9"
      />

      {/* 5 Outer Wild Rose Petals */}
      <path
        d="M32 13 C26 13 22 18 24 24 C27 22 37 22 40 24 C42 18 38 13 32 13 Z"
        fill={`url(#${petalOuterId})`}
        stroke="#fde68a"
        strokeWidth="0.85"
      />
      <path
        d="M49 25 C47 19 41 18 36 22 C39 25 41 33 39 37 C46 37 51 31 49 25 Z"
        fill={`url(#${petalOuterId})`}
        stroke="#fde68a"
        strokeWidth="0.85"
      />
      <path
        d="M43 46 C48 42 48 36 42 33 C40 37 35 41 31 41 C33 47 39 49 43 46 Z"
        fill={`url(#${petalOuterId})`}
        stroke="#fde68a"
        strokeWidth="0.85"
      />
      <path
        d="M21 46 C25 49 31 47 33 41 C29 41 24 37 22 33 C16 36 16 42 21 46 Z"
        fill={`url(#${petalOuterId})`}
        stroke="#fde68a"
        strokeWidth="0.85"
      />
      <path
        d="M15 25 C13 31 18 37 25 37 C23 33 25 25 28 22 C23 18 17 19 15 25 Z"
        fill={`url(#${petalOuterId})`}
        stroke="#fde68a"
        strokeWidth="0.85"
      />

      {/* Inner Layered Rose Crown */}
      <circle
        cx="32"
        cy="31"
        r="10.2"
        fill={`url(#${petalInnerId})`}
        stroke="#fde68a"
        strokeWidth="0.95"
      />
      <path
        d="M26 29 C28 24 36 24 38 29 C36 33 32 34 29 32 C27 31 28 27 32 27 C34.5 27 35.5 29.5 33.5 31"
        fill="none"
        stroke="#fff1f2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Gilded Center Stamen */}
      <circle cx="32" cy="30.5" r="2.6" fill={`url(#${goldGradId})`} />
    </svg>
  );
}
