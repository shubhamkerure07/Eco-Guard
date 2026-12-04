interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer civic wreath ring */}
        <circle
          cx="18"
          cy="18"
          r="16.2"
          stroke={inverted ? '#60bc71' : '#32745A'}
          strokeWidth="1.6"
          strokeDasharray="6 3"
        />
        <circle
          cx="18"
          cy="18"
          r="13.5"
          fill={inverted ? '#0f2417' : '#173D32'}
        />
        {/* Leaf silhouette */}
        <path
          d="M18 8.5C13.8 11.1 12 14.8 12 18.4C12 21.8 14.6 24.4 18 24.4C21.4 24.4 24 21.8 24 18.4C24 14.8 22.2 11.1 18 8.5Z"
          fill="#60bc71"
          fillOpacity="0.25"
          stroke="#eef4ed"
          strokeWidth="1.3"
        />
        {/* Water ripple & central vein */}
        <path
          d="M18 12V24"
          stroke="#eef4ed"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M14.2 19.2C15.6 18.1 16.8 18.1 18 19.2C19.2 20.3 20.4 20.3 21.8 19.2"
          stroke="#72adfb"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[17px] font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-[var(--foreground)]'
          }`}
        >
          ecoguard
        </span>
        {!compact && (
          <span
            className={`text-[9px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${
              inverted ? 'text-[#a9e2b0]' : 'text-[var(--muted-foreground)]'
            }`}
          >
            Civic Environment
          </span>
        )}
      </span>
    </span>
  );
}
