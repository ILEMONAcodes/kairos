/**
 * The design's custom line icons and shared gradients, copied exactly from
 * the SVG symbols at the top of design/homepage-source.html.
 */
export function IconSprite() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="rib" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#936013" />
          <stop offset=".45" stopColor="#E5BB63" />
          <stop offset="1" stopColor="#BB8A2F" />
        </linearGradient>
        <linearGradient id="kg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E5BB63" />
          <stop offset=".55" stopColor="#BB8A2F" />
          <stop offset="1" stopColor="#936013" />
        </linearGradient>
      </defs>
      <symbol id="i-pin" viewBox="0 0 24 24">
        <path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </symbol>
      <symbol id="i-plot" viewBox="0 0 24 24">
        <path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3" />
        <path d="M9 15l6-6" />
      </symbol>
      <symbol id="i-tag" viewBox="0 0 24 24">
        <path d="M12.6 3.5H19a1.5 1.5 0 0 1 1.5 1.500v6.400a2 2 0 0 1-.6 1.400l-6.900 6.900a2 2 0 0 1-2.800 0l-5.900-5.900a2 2 0 0 1 0-2.800l6.900-6.900a2 2 0 0 1 1.400-.6z" />
        <circle cx="16" cy="8" r="1.300" />
      </symbol>
      <symbol id="i-go" viewBox="0 0 24 24">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </symbol>
      <symbol id="i-goal" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8.500" />
        <circle cx="12" cy="12" r="4.500" />
        <circle cx="12" cy="12" r=".8" />
      </symbol>
      <symbol id="i-map" viewBox="0 0 24 24">
        <path d="M9 5L4 7v12.500l5-2 6 2 5-2V5l-5 2z" />
        <path d="M9 5v12.500M15 7v12.500" />
      </symbol>
      <symbol id="i-doc" viewBox="0 0 24 24">
        <path d="M13.500 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.500z" />
        <path d="M13.500 3v5.500H19M9 14.500l2.200 2.200 4-4.200" />
      </symbol>
      <symbol id="i-key" viewBox="0 0 24 24">
        <circle cx="8" cy="15.500" r="4.500" />
        <path d="M11.300 12.300L20 3.600M16.500 7l2.800 2.800M13.800 9.800l1.900 1.900" />
      </symbol>
      <symbol id="i-home" viewBox="0 0 24 24">
        <path d="M4 11l8-7 8 7v7.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500z" />
        <path d="M9.500 20v-5.500h5V20" />
      </symbol>
      <symbol id="i-cal" viewBox="0 0 24 24">
        <rect x="4" y="5.500" width="16" height="14.500" rx="3" />
        <path d="M4 10h16M8.500 3.500v4M15.500 3.500v4" />
      </symbol>
      <symbol id="i-chat" viewBox="0 0 24 24">
        <path d="M20 11.500a8 8 0 0 1-11.700 7.100L4 20l1.400-4.200A8 8 0 1 1 20 11.500z" />
        <path d="M9 10.500h6M9 13.500h4" />
      </symbol>
      <symbol id="i-mail" viewBox="0 0 24 24">
        <rect x="3.500" y="5.500" width="17" height="13" rx="3" />
        <path d="M4.500 8l7.500 5.500L19.500 8" />
      </symbol>
      <symbol id="i-office" viewBox="0 0 24 24">
        <path d="M5 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M15 10h2.500a1.500 1.500 0 0 1 1.500 1.500V20M3.500 20h17M8.500 8h3M8.500 12h3M8.500 16h3" />
      </symbol>
      <symbol id="i-ig" viewBox="0 0 24 24">
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.700" />
        <path d="M16.700 7.300h.01" />
      </symbol>
      <symbol id="i-fb" viewBox="0 0 24 24">
        <path d="M14 21v-8h2.700l.5-3.200H14V8c0-1 .5-1.700 1.800-1.700h1.500V3.500S16 3.200 14.800 3.200C12.300 3.200 10.800 4.700 10.800 7.300v2.500H8V13h2.800v8z" />
      </symbol>
    </svg>
  );
}

export type IconName =
  | "pin"
  | "plot"
  | "tag"
  | "go"
  | "goal"
  | "map"
  | "doc"
  | "key"
  | "home"
  | "cal"
  | "chat"
  | "mail"
  | "office"
  | "ig"
  | "fb";

export function Icon({ name, size }: { name: IconName; size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} className="ico">
      <use href={`#i-${name}`} />
    </svg>
  );
}

/** A round badge holding the right-pointing arrow, as used on buttons. */
export function ArrowDot({
  size = 42,
  icon = 20,
  className,
}: {
  size?: number;
  icon?: number;
  className: string;
}) {
  return (
    <span className={`dot ${className}`} style={{ width: size, height: size }}>
      <Icon name="go" size={icon} />
    </span>
  );
}
