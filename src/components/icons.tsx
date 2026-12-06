// Small inline icons (stroke style), sized by className.

type P = { className?: string }

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
}

export const SunIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M12 2.5v2.5" transform={`rotate(${a} 12 12)`} />
    ))}
  </svg>
)

export const MoonIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="currentColor" stroke="none" />
  </svg>
)

/** Five-pointed star; also drawn on the forest days with dental floss (FlossStar). */
export const STAR_PATH =
  'M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z'

export const StarIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d={STAR_PATH} fill="currentColor" strokeWidth={1.6} />
  </svg>
)

export const ToothbrushIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 20 13 11" strokeWidth={3} />
    <rect x="12" y="4.5" width="9" height="6" rx="2.5" transform="rotate(-45 16.5 7.5)" />
    <path d="m14.5 5.5-1.5-1.5m3.5-.5L15 2m-2.5 5.5L11 6" strokeWidth={1.8} />
  </svg>
)

/** A floss pick: handle and fork with the thread between the two tips. */
export const FlossIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 22v-9" strokeWidth={3} />
    <path d="M12 13 7 5m5 8 5-8" />
    <path d="M7 5h10" strokeWidth={1.4} />
  </svg>
)

export const PlayIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M7 4.5v15l12-7.5Z" fill="currentColor" />
  </svg>
)

export const PauseIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
    <rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
  </svg>
)

export const CloseIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const GearIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
  </svg>
)

export const ChevronLeft = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

export const ChevronRight = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)

export const MusicIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" fill="currentColor" />
    <circle cx="17" cy="16" r="3" fill="currentColor" />
  </svg>
)

export const MusicOffIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M9 18V5l11-2v13" opacity="0.5" />
    <circle cx="6" cy="18" r="3" opacity="0.5" />
    <circle cx="17" cy="16" r="3" opacity="0.5" />
    <path d="M3 3l18 18" />
  </svg>
)

export const CalendarIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)

/** A picture frame with a hill and a sun: the reward photo of the week. */
export const FrameIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <circle cx="9" cy="10" r="1.8" fill="currentColor" stroke="none" />
    <path d="M3.5 17.5 9.5 13l4 3 3-2.5 4 3.5" />
  </svg>
)

/** A speaker with sound waves: the forest sound is on. */
export const SoundIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" fill="currentColor" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
)

export const SoundOffIcon = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" opacity="0.5" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </svg>
)
