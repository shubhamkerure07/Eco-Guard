interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="4"
          fill={inverted ? '#235243' : '#173D32'}
          stroke={inverted ? '#A9BFA7' : '#32745A'}
          strokeWidth="1.2"
        />
        {/* Leaf silhouette */}
        <path
          d="M16 6.5C11.2 9.4 9 13.7 9 17.8C9 21.6 12.1 24.5 16 24.5C19.9 24.5 23 21.6 23 17.8C23 13.7 20.8 9.4 16 6.5Z"
          fill="#32745A"
          stroke="#F6F5EF"
          strokeWidth="1.2"
        />
        {/* Water ripple & central vein */}
        <path
          d="M16 10.5V24.2"
          stroke="#F6F5EF"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M11.8 18.8C13.4 17.6 14.8 17.6 16 18.8C17.2 20 18.6 20 20.2 18.8"
          stroke="#4B9EB4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[15px] font-bold tracking-[0.06em] ${
            inverted ? 'text-[#F6F5EF]' : 'text-[#173D32]'
          }`}
        >
          ECOGUARD
        </span>
        {!compact && (
          <span
            className={`text-[10px] font-medium tracking-[0.08em] uppercase mt-0.5 ${
              inverted ? 'text-[#A9BFA7]' : 'text-[#526057]'
            }`}
          >
            Civic Environment
          </span>
        )}
      </span>
    </span>
  );
}
