type Props = { id: number; className?: string };

export function ArcanaMark({ id, className = "h-16 w-16" }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} text-wine`} aria-hidden="true">
      <Mark id={id} />
    </svg>
  );
}

function Mark({ id }: { id: number }) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (id) {
    case 0:
      return (
        <g {...stroke}>
          <circle cx="46" cy="14" r="4" />
          <path d="M46 10v-3M46 21v3M40 14h-3M55 14h3M41.5 9.5l-2-2M50.5 18.5l2 2M41.5 18.5l-2 2M50.5 9.5l2-2" />
          <circle cx="26" cy="24" r="4" />
          <path d="M26 28v14M26 42l-8 12M26 42l10 8M30 34h8l2 6" />
          <path d="M8 56h16" />
        </g>
      );
    case 1:
      return (
        <g {...stroke}>
          <path d="M18 18c0-6 8-6 8 0s8 6 8 0 8-6 8 0-8 6-8 0-8-6-8 0-8 6-8 0z" />
          <path d="M32 24v30" />
          <circle cx="16" cy="40" r="2" fill="currentColor" stroke="none" />
          <circle cx="48" cy="40" r="2" fill="currentColor" stroke="none" />
          <circle cx="22" cy="50" r="2" fill="currentColor" stroke="none" />
          <circle cx="42" cy="50" r="2" fill="currentColor" stroke="none" />
        </g>
      );
    case 2:
      return (
        <g {...stroke}>
          <path d="M18 12v40M46 12v40" />
          <path d="M40 24a8 8 0 1 0 0 16 10 10 0 0 1 0-16z" />
          <path d="M24 44h16M28 44v6h8v-6" />
        </g>
      );
    case 3:
      return (
        <g {...stroke}>
          <path d="M32 12l10 14H22z" />
          <circle cx="32" cy="38" r="8" />
          <path d="M32 46v8M28 50h8" />
          <path d="M14 50c2-8 4-8 6 0M48 50c-2-8-4-8-6 0" />
        </g>
      );
    case 4:
      return (
        <g {...stroke}>
          <path d="M22 20c-6-8-12-4-10 2M42 20c6-8 12-4 10 2" />
          <rect x="20" y="24" width="24" height="22" />
          <path d="M32 24v22M44 18v24" />
        </g>
      );
    case 5:
      return (
        <g {...stroke}>
          <path d="M20 22c0-8 8-10 12-10s12 2 12 10" />
          <path d="M26 16c0-4 4-5 6-5s6 1 6 5" />
          <circle cx="24" cy="36" r="5" />
          <circle cx="40" cy="36" r="5" />
          <path d="M24 41l10 12M40 41L30 53" />
        </g>
      );
    case 6:
      return (
        <g {...stroke}>
          <path d="M32 10l8 8h-16z" />
          <circle cx="20" cy="30" r="4" />
          <circle cx="44" cy="30" r="4" />
          <path d="M20 34v12M44 34v12M14 54h12M38 54h12M32 28v26" />
        </g>
      );
    case 7:
      return (
        <g {...stroke}>
          <rect x="16" y="16" width="32" height="18" />
          <path d="M32 16v28M24 34v6M40 34v6" />
          <circle cx="22" cy="50" r="6" />
          <circle cx="42" cy="50" r="6" />
        </g>
      );
    case 8:
      return (
        <g {...stroke}>
          <path d="M20 16c0-5 6-5 6 0s6 5 6 0 6-5 6 0-6 5-6 0-6-5-6 0-6 5-6 0z" />
          <circle cx="32" cy="40" r="10" />
          <path d="M24 32l-4-6M40 32l4-6M28 42h8" />
        </g>
      );
    case 9:
      return (
        <g {...stroke}>
          <path d="M40 14v40" />
          <path d="M22 22l8 6v12l-8 6-8-6V28z" />
          <circle cx="22" cy="34" r="3" />
          <path d="M22 16v3M14 26l2 2M30 26l-2 2" />
        </g>
      );
    case 10:
      return (
        <g {...stroke}>
          <circle cx="32" cy="32" r="18" />
          <circle cx="32" cy="32" r="6" />
          <path d="M32 14v10M32 40v10M14 32h10M40 32h10M19 19l7 7M38 38l7 7M45 19l-7 7M26 38l-7 7" />
        </g>
      );
    case 11:
      return (
        <g {...stroke}>
          <path d="M32 8v48M24 50h16M18 22h28" />
          <path d="M18 22l-6 10h12zM46 22l-6 10h12z" />
        </g>
      );
    case 12:
      return (
        <g {...stroke}>
          <path d="M16 14h32M32 14v18" />
          <circle cx="32" cy="44" r="5" />
          <path d="M24 32h16M28 32c6 6 10 8 14 6" />
        </g>
      );
    case 13:
      return (
        <g {...stroke}>
          <circle cx="32" cy="28" r="10" />
          <path d="M32 22c2 3 2 6 0 8-3-1-4-4-3-7" />
          <path d="M12 50h40" />
          <path d="M44 50a12 12 0 0 0-24 0" />
        </g>
      );
    case 14:
      return (
        <g {...stroke}>
          <path d="M16 18h12v8a6 6 0 0 1-12 0z" />
          <path d="M36 46h12v-8a6 6 0 0 0-12 0z" />
          <path d="M22 26c8 4 12 8 20 12" />
        </g>
      );
    case 15:
      return (
        <g {...stroke}>
          <path d="M32 14l4 8h-8z" />
          <circle cx="24" cy="36" r="7" />
          <circle cx="40" cy="36" r="7" />
          <path d="M18 50h28" />
        </g>
      );
    case 16:
      return (
        <g {...stroke}>
          <path d="M24 54V24h16v30" />
          <path d="M24 24l8-8 8 8M40 12l-8 16" />
          <rect x="16" y="30" width="5" height="5" />
          <rect x="44" y="38" width="5" height="5" />
        </g>
      );
    case 17:
      return (
        <g {...stroke}>
          <path d="M32 10l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z" />
          <path d="M14 50c4-3 6-3 10 0s6 3 10 0 6-3 10 0" />
        </g>
      );
    case 18:
      return (
        <g {...stroke}>
          <path d="M40 18a10 10 0 1 0 0 16 8 8 0 0 1 0-16z" />
          <path d="M16 40v14M22 40v14M42 40v14M48 40v14" />
          <path d="M18 58c6-6 10-6 14 0s8 6 14 0" />
        </g>
      );
    case 19:
      return (
        <g {...stroke}>
          <circle cx="32" cy="30" r="8" />
          <path d="M32 12v6M32 42v6M14 30h6M44 30h6M19 17l4 4M41 39l4 4M45 17l-4 4M23 39l-4 4" />
          <circle cx="18" cy="52" r="3" />
          <circle cx="46" cy="52" r="3" />
        </g>
      );
    case 20:
      return (
        <g {...stroke}>
          <path d="M18 18h10l8 10V14" />
          <path d="M36 24c6 0 10 2 10 2" />
          <path d="M16 52c4-6 8-6 10 0M28 52c4-6 8-6 10 0M40 52c4-6 8-6 8 0" />
        </g>
      );
    default:
      return (
        <g {...stroke}>
          <circle cx="32" cy="32" r="16" />
          <circle cx="32" cy="32" r="11" />
          <path d="M32 24l6 8h-12z" />
          <circle cx="32" cy="10" r="2" fill="currentColor" stroke="none" />
          <circle cx="32" cy="54" r="2" fill="currentColor" stroke="none" />
          <circle cx="10" cy="32" r="2" fill="currentColor" stroke="none" />
          <circle cx="54" cy="32" r="2" fill="currentColor" stroke="none" />
        </g>
      );
  }
}
