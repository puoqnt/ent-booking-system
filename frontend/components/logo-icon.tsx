export default function LogoIcon() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      {/* outer ring */}
      <circle cx="100" cy="100" r="98" fill="url(#logo-gradient)" />
      <circle cx="100" cy="100" r="88" fill="white" />
      <circle
        cx="100"
        cy="100"
        r="78"
        fill="url(#logo-gradient)"
        opacity="0.08"
      />
      {/* cross */}
      <rect
        x="88"
        y="55"
        width="24"
        height="90"
        rx="5"
        fill="url(#logo-gradient)"
      />
      <rect
        x="55"
        y="88"
        width="90"
        height="24"
        rx="5"
        fill="url(#logo-gradient)"
      />
      {/* ear */}
      <path
        d="M52 82 Q36 100 52 118"
        stroke="#0369a1"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M57 88 Q45 100 57 112"
        stroke="#0369a1"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* nose */}
      <path
        d="M100 44 Q92 55 96 65"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M100 44 Q108 55 104 65"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      {/* throat */}
      <ellipse
        cx="148"
        cy="100"
        rx="10"
        ry="18"
        stroke="#0369a1"
        strokeWidth="4"
        fill="none"
      />
      <line
        x1="138"
        y1="94"
        x2="158"
        y2="94"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
      <line
        x1="138"
        y1="100"
        x2="158"
        y2="100"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
      <line
        x1="138"
        y1="106"
        x2="158"
        y2="106"
        stroke="#0369a1"
        strokeWidth="2.5"
      />
    </svg>
  );
}
