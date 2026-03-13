import React from 'react'

/* Stylised portal / dinosaur footprint icon for Portal The Isle LATAM */
function PortalIcon({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer ring */}
      <circle cx="20" cy="20" r="18" fill="#0d1a12" stroke="#2d5a3d" strokeWidth="1.5" />
      {/* Inner glow ring */}
      <circle cx="20" cy="20" r="13" fill="none" stroke="#4ade80" strokeWidth="0.75" opacity="0.4" />
      {/* Dinosaur footprint — three toes pointing up */}
      {/* Central toe */}
      <ellipse cx="20" cy="13" rx="2.8" ry="4.2" fill="#4ade80" opacity="0.9" />
      {/* Left toe */}
      <ellipse
        cx="13.5"
        cy="16.5"
        rx="2.4"
        ry="3.8"
        transform="rotate(-30 13.5 16.5)"
        fill="#4ade80"
        opacity="0.9"
      />
      {/* Right toe */}
      <ellipse
        cx="26.5"
        cy="16.5"
        rx="2.4"
        ry="3.8"
        transform="rotate(30 26.5 16.5)"
        fill="#4ade80"
        opacity="0.9"
      />
      {/* Heel pad */}
      <ellipse cx="20" cy="25.5" rx="4.5" ry="3" fill="#2d5a3d" opacity="0.85" />
    </svg>
  )
}

export function Logo() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        padding: '0.25rem 0',
      }}
    >
      <PortalIcon size={34} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontWeight: 800,
            fontSize: '0.95rem',
            letterSpacing: '-0.02em',
            color: '#e8e8e8',
          }}
        >
          Portal The Isle
        </span>
        <span
          style={{
            fontWeight: 500,
            fontSize: '0.65rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#4ade80',
          }}
        >
          LATAM
        </span>
      </div>
    </div>
  )
}

export function Icon() {
  return <PortalIcon size={28} />
}

