import React from 'react'

export function Logo() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.25rem 0',
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="13" fill="#16a34a" />
        <text
          x="14"
          y="19"
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          fill="white"
          fontFamily="sans-serif"
        >
          T
        </text>
      </svg>
      <span
        style={{
          fontWeight: 700,
          fontSize: '0.95rem',
          letterSpacing: '-0.01em',
        }}
      >
        Portal The Isle LATAM
      </span>
    </div>
  )
}

export function Icon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Portal The Isle LATAM"
    >
      <circle cx="14" cy="14" r="13" fill="#16a34a" />
      <text
        x="14"
        y="19"
        textAnchor="middle"
        fontSize="14"
        fontWeight="bold"
        fill="white"
        fontFamily="sans-serif"
      >
        T
      </text>
    </svg>
  )
}
