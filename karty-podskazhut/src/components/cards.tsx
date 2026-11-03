import { ArcanaMark } from "@/components/arcana-mark";

export function CardBack() {
  return (
    <div className="card-shadow rounded-2xl bg-gold p-1">
      <div className="card-ratio relative w-full overflow-hidden rounded-xl bg-wine-soft text-gold">
        <svg viewBox="0 0 200 320" className="h-full w-full" aria-hidden="true">
          <rect
            x="14"
            y="14"
            width="172"
            height="292"
            rx="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="100" cy="154" r="52" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="154" r="36" fill="none" stroke="currentColor" strokeWidth="1" />
          <path
            d="M100 104l14 30 32 4-24 22 7 32-29-16-29 16 7-32-24-22 32-4z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M30 30h18M152 30h18M30 290h18M152 290h18" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </div>
    </div>
  );
}

export function CardFace({ id, name }: { id: number; name: string }) {
  return (
    <div className="flex card-ratio w-full flex-col items-center justify-between rounded-2xl bg-cream px-3 py-4 text-center text-ink">
      <span className="font-display text-sm text-wine-soft">{id}</span>
      <ArcanaMark id={id} className="h-16 w-16 sm:h-20 sm:w-20" />
      <span className="font-display text-lg leading-tight">{name}</span>
    </div>
  );
}

export function Ornament() {
  return (
    <svg viewBox="0 0 160 16" className="mx-auto mt-3 h-4 w-36 text-gold" aria-hidden="true">
      <path d="M8 8h48M104 8h48" stroke="currentColor" strokeWidth="1" />
      <path d="M80 2c-7 4-7 8 0 12 7-4 7-8 0-12z" fill="currentColor" />
    </svg>
  );
}
