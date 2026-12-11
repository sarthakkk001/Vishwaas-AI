import React from 'react'

export function HeroSeniorIllustration() {
  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of an Indian senior citizen smiling while using a smartphone protected by a Vishwaas AI shield"
      className="w-full h-auto max-w-lg mx-auto drop-shadow-sm"
    >
      <rect x="20" y="24" width="480" height="352" rx="28" fill="#EAF2FA" />
      <circle cx="110" cy="95" r="52" fill="#D5E6F7" />
      <circle cx="425" cy="300" r="64" fill="#D9F0EE" />

      {/* Warm senior figure */}
      <circle cx="195" cy="148" r="50" fill="#F2C7A5" />
      {/* Silver hair & gentle smile */}
      <path
        d="M148 140C148 110 170 92 195 92C222 92 243 111 243 139C232 126 215 121 195 121C175 121 159 126 148 140Z"
        fill="#CBD5E1"
      />
      {/* Glasses */}
      <circle cx="177" cy="148" r="11" stroke="#163A5F" strokeWidth="3" fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx="212" cy="148" r="11" stroke="#163A5F" strokeWidth="3" fill="#FFFFFF" fillOpacity="0.45" />
      <line x1="188" y1="148" x2="201" y2="148" stroke="#163A5F" strokeWidth="3" />
      <path d="M182 170C188 177 202 177 208 170" stroke="#9A5B3C" strokeWidth="3.2" strokeLinecap="round" />

      {/* Kurta shoulders */}
      <path
        d="M116 320C116 254 148 214 195 214C242 214 274 254 274 320V350H116V320Z"
        fill="#163A5F"
      />
      <path d="M180 214L195 256L210 214" fill="#EAF2FA" />

      {/* Smartphone held comfortably */}
      <rect x="236" y="182" width="118" height="174" rx="20" fill="#172B4D" />
      <rect x="244" y="194" width="102" height="148" rx="12" fill="#FFFFFF" />
      <rect x="256" y="210" width="78" height="16" rx="8" fill="#EAF2FA" />
      <rect x="256" y="236" width="78" height="44" rx="10" fill="#E6F5F3" />
      <path d="M276 258L289 270L314 246" stroke="#16865B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="256" y="292" width="78" height="12" rx="6" fill="#DCE5EF" />
      <rect x="256" y="312" width="54" height="12" rx="6" fill="#DCE5EF" />

      {/* Protective Vishwaas Shield */}
      <path
        d="M398 76L334 102V150C334 196 361 234 398 246C435 234 462 196 462 150V102L398 76Z"
        fill="#138A83"
      />
      <path
        d="M398 92L348 113V150C348 187 370 219 398 229C426 219 448 187 448 150V113L398 92Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      <path d="M374 158L391 175L425 140" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />

      {/* Family connection badge */}
      <rect x="52" y="242" width="136" height="62" rx="16" fill="#FFFFFF" stroke="#DCE5EF" strokeWidth="2" />
      <circle cx="80" cy="273" r="14" fill="#E6F5F3" />
      <path d="M74 273L79 278L88 268" stroke="#16865B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="102" y="261" width="68" height="10" rx="5" fill="#163A5F" />
      <rect x="102" y="277" width="50" height="8" rx="4" fill="#94A3B8" />
    </svg>
  )
}
