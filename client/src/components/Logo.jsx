function Logo({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-label="ThreadLens logo"
      role="img"
    >
      <circle
        cx="52"
        cy="52"
        r="38"
        fill="#fff"
        stroke="#FF6A13"
        strokeWidth="10"
      />
      <path
        d="M80 80L106 106"
        stroke="#FF6A13"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M34 36H68M36 36V66H47M36 51H47M56 51H70M56 66H65"
        stroke="#1F1712"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default Logo
