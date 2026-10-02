const base = (size, props = {}) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...props,
})

export function CategoryIcon({ name, size = 22 }) {
  switch (name) {
    case 'comida':
      return (
        <svg {...base(size)}>
          <path d="M7 3v7.5a2.5 2.5 0 0 0 5 0V3" />
          <path d="M9.5 3v18" />
          <path d="M17 3v3a3 3 0 0 1-3 3v3" />
        </svg>
      )
    case 'transporte':
      return (
        <svg {...base(size)}>
          <path d="M5 13l1.6-4.7A2 2 0 0 1 8.5 7h7a2 2 0 0 1 1.9 1.3L19 13" />
          <rect x="3.5" y="13" width="17" height="5.5" rx="1.5" />
          <circle cx="8" cy="18.5" r="1.5" />
          <circle cx="16" cy="18.5" r="1.5" />
        </svg>
      )
    case 'ocio':
      return (
        <svg {...base(size)}>
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      )
    case 'compras':
      return (
        <svg {...base(size)}>
          <path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
          <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
        </svg>
      )
    case 'servicios':
      return (
        <svg {...base(size)}>
          <path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12L13 2z" />
        </svg>
      )
    case 'salud':
      return (
        <svg {...base(size)}>
          <path d="M9.5 3.5h5V9H20v5h-5.5v5.5h-5V14H4V9h5.5V3.5z" />
        </svg>
      )
    case 'casa':
      return (
        <svg {...base(size)}>
          <path d="M3.5 11L12 3.5 20.5 11" />
          <path d="M5.5 9.5V20.5h13V9.5" />
        </svg>
      )
    case 'mascotas':
      return (
        <svg {...base(size)}>
          <path d="M7.5 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
          <path d="M16.5 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
          <path d="M12 12.5a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z" />
          <path d="M5 16.5c1 3 3 4 7 4s6-1 7-4c-1.2-1.5-2.6-2.2-4-2.2-1 0-1.8.6-3 .6s-2-.6-3-.6c-1.4 0-2.8.7-4 2.2z" />
        </svg>
      )
    case 'educacion':
      return (
        <svg {...base(size)}>
          <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22.5V4.5z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
        </svg>
      )
    case 'regalo':
      return (
        <svg {...base(size)}>
          <rect x="4" y="9" width="16" height="4" />
          <path d="M12 9v12" />
          <path d="M12 9c-2.2 0-4-1-4-3s2.2-2.6 4-.8C14 3.4 16.2 4 16.2 6s-1.8 3-4 3z" />
        </svg>
      )
    case 'vuelo':
      return (
        <svg {...base(size)}>
          <path d="M3 11l18-7-7 18-2.5-7.5L3 11z" />
          <path d="M11.5 14.5L17 10" />
        </svg>
      )
    case 'cafe':
      return (
        <svg {...base(size)}>
          <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" />
          <path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" />
          <path d="M8 21h6" />
        </svg>
      )
    case 'salario':
      return (
        <svg {...base(size)}>
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      )
    case 'freelance':
      return (
        <svg {...base(size)}>
          <rect x="4" y="4.5" width="16" height="10" rx="1.5" />
          <path d="M3 18.5h18l-1-3.5H4l-1 3.5z" />
        </svg>
      )
    case 'reembolso':
      return (
        <svg {...base(size)}>
          <path d="M3.5 9a8.5 8.5 0 0 1 14.6-3.6L20 7" />
          <path d="M20 3v4h-4" />
          <path d="M20.5 15a8.5 8.5 0 0 1-14.6 3.6L4 17" />
          <path d="M4 21v-4h4" />
        </svg>
      )
    case 'ventas':
      return (
        <svg {...base(size)}>
          <path d="M20.6 12.4L13 4.8a2 2 0 0 0-1.4-.6H5a2 2 0 0 0-2 2v6.6a2 2 0 0 0 .6 1.4l7.6 7.6a2 2 0 0 0 2.8 0l7.6-7.6a2 2 0 0 0 0-2.8z" />
          <circle cx="8" cy="8" r="1.4" />
        </svg>
      )
    default:
      return (
        <svg {...base(size)}>
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      )
  }
}

export function ReceiptIcon({ size = 22 }) {
  return (
    <svg {...base(size)}>
      <path d="M5 3h14v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4L5 21V3z" />
      <path d="M9 8h6M9 12h6M9 16h3.5" />
    </svg>
  )
}

export function TrashIcon({ size = 17 }) {
  return (
    <svg {...base(size)}>
      <path d="M4 7h16" />
      <path d="M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" />
      <path d="M6.5 7l1 13a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l1-13" />
      <path d="M10 10.5v6M14 10.5v6" />
    </svg>
  )
}

export function ChevronIcon({ size = 18, open = false }) {
  return (
    <svg
      {...base(size)}
      style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}
    >
      <path d="M6 9.5l6 6 6-6" />
    </svg>
  )
}

export function SignOutIcon({ size = 18 }) {
  return (
    <svg {...base(size)}>
      <path d="M9 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2" />
      <path d="M16 8l4 4-4 4" />
      <path d="M20 12H10" />
    </svg>
  )
}

export function PencilIcon({ size = 16 }) {
  return (
    <svg {...base(size)}>
      <path d="M4 20l4.5-1 11-11-3.5-3.5-11 11L4 20z" />
      <path d="M13.5 6.5l3.5 3.5" />
    </svg>
  )
}

export function SunIcon({ size = 16 }) {
  return (
    <svg {...base(size)}>
      <circle cx="8" cy="8" r="3.2" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4" />
    </svg>
  )
}

export function MoonIcon({ size = 16 }) {
  return (
    <svg {...base(size)}>
      <path d="M13.6 8.7A5.5 5.5 0 1 1 7.3 2.4a4.4 4.4 0 0 0 6.3 6.3z" />
    </svg>
  )
}

export function FilterIcon({ size = 16 }) {
  return (
    <svg {...base(size)}>
      <path d="M3 5h14l-5 6v4l-4 2v-6L3 5z" />
    </svg>
  )
}

export function ChartIcon({ size = 18 }) {
  return (
    <svg {...base(size)}>
      <rect x="4.5" y="13.5" width="4" height="6" rx="1" />
      <rect x="10" y="9.5" width="4" height="10" rx="1" />
      <rect x="15.5" y="5.5" width="4" height="14" rx="1" />
      <path d="M3.5 20.5h17" />
    </svg>
  )
}

export function HomeIcon({ size = 18 }) {
  return (
    <svg {...base(size)}>
      <path d="M3.5 11L12 3.5 20.5 11" />
      <path d="M5.5 9.5V20.5h13V9.5" />
    </svg>
  )
}

export function RepeatIcon({ size = 13 }) {
  return (
    <svg {...base(size)}>
      <path d="M4 8a8 8 0 0 1 14-3l1.5 1.5" />
      <path d="M20 4v4h-4" />
      <path d="M20 16a8 8 0 0 1-14 3L4.5 17.5" />
      <path d="M4 20v-4h4" />
    </svg>
  )
}

export function PlusIcon({ size = 22 }) {
  return (
    <svg {...base(size)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export const CUSTOM_ICONS = [
  'otros',
  'comida',
  'transporte',
  'ocio',
  'compras',
  'servicios',
  'salud',
  'casa',
  'mascotas',
  'educacion',
  'regalo',
  'vuelo',
  'cafe',
]

export function GoogleIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  )
}