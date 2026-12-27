import { forwardRef, type SVGProps } from 'react'

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** Both dimensions, in pixels or any CSS length. */
  size?: number | string
  /** Accent applied to a detail without changing the surrounding stroke. */
  accent?: string
  /** Set to zero to remove the secondary plane. */
  depth?: number
  title?: string
}

// One 24-unit grid, 2-unit optical margins, clipped diagonals and a second
// translucent plane. Geometry is kept inside named exports for tree shaking.
function glyph(
  name: string,
  outline: string,
  plane?: string,
  detail?: string,
  ink?: string,
  pen?: Pick<IconProps, 'strokeWidth' | 'strokeLinecap' | 'strokeLinejoin'>,
) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
    {
      size,
      accent = 'currentColor',
      title,
      depth = 0.145,
      strokeWidth = pen?.strokeWidth ?? 1.7,
      style,
      ...props
    },
    ref,
  ) {
    const labeled = Boolean(title || props['aria-label'] || props['aria-labelledby'])
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size ?? '1em'}
        height={size ?? '1em'}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap={pen?.strokeLinecap ?? 'round'}
        strokeLinejoin={pen?.strokeLinejoin ?? 'round'}
        role={labeled ? 'img' : undefined}
        aria-hidden={labeled ? undefined : true}
        focusable="false"
        data-f1-icon={name}
        {...props}
        style={{ ...(size != null ? { width: size, height: size } : {}), ...style }}
      >
        {title && <title>{title}</title>}
        {plane && depth > 0 && (
          <path d={plane} fill={accent} fillOpacity={Math.min(1, depth)} stroke="none" />
        )}
        {outline && <path d={outline} />}
        {detail && <path d={detail} fill="none" stroke={accent} />}
        {ink && <path d={ink} fill={accent} stroke="none" fillRule="evenodd" />}
      </svg>
    )
  })
  Icon.displayName = name
  return Icon
}

// Navigation
export const ArrowRight = /* @__PURE__ */ glyph('ArrowRight', 'M3.5 12H20M13 5l7 7-7 7')
export const ArrowLeft = /* @__PURE__ */ glyph('ArrowLeft', 'M20.5 12H4m7-7-7 7 7 7')
export const ArrowDown = /* @__PURE__ */ glyph('ArrowDown', 'M12 3.5V20M5 13l7 7 7-7')
export const ArrowUp = /* @__PURE__ */ glyph('ArrowUp', 'M12 20.5V4M5 11l7-7 7 7')
export const ArrowUpDown = /* @__PURE__ */ glyph(
  'ArrowUpDown',
  'M7.5 20V4L3 8.5m4.5-4.5L12 8.5',
  undefined,
  'M16.5 4v16L12 15.5m4.5 4.5 4.5-4.5',
)
export const ArrowUpRight = /* @__PURE__ */ glyph(
  'ArrowUpRight',
  'M5.5 18.5 18.5 5.5',
  undefined,
  'M6 5H19V18',
  undefined,
  { strokeWidth: 2.1, strokeLinecap: 'square', strokeLinejoin: 'miter' },
)
export const ChevronDown = /* @__PURE__ */ glyph('ChevronDown', 'm5.5 9 6.5 6.5L18.5 9')
export const ChevronRight = /* @__PURE__ */ glyph('ChevronRight', 'm9 5.5 6.5 6.5L9 18.5')
export const ChevronLeft = /* @__PURE__ */ glyph('ChevronLeft', 'm15 5.5-6.5 6.5 6.5 6.5')
export const ReturnKey = /* @__PURE__ */ glyph(
  'ReturnKey',
  'M21 5v7a2 2 0 0 1-2 2H3m5.5-5.5L3 14l5.5 5.5',
)
export const Reset = /* @__PURE__ */ glyph(
  'Reset',
  'M4 10a8.1 8.1 0 1 1 .5 6.1M3.5 4.3v6.2h6.2',
  undefined,
  'M12.4 8v4.2l2.6 1.5',
)
export const FullScreen = /* @__PURE__ */ glyph(
  'FullScreen',
  'M9 3H5L3 5v4m12-6h6v6M3 15v6h6m12-6v4l-2 2h-4',
)
export const Expand = /* @__PURE__ */ glyph(
  'Expand',
  'M14.6 3H21v6.4M21 3l-7.5 7.5M9.4 21H3v-6.4M3 21l7.5-7.5',
)
export const Menu = /* @__PURE__ */ glyph('Menu', 'M3 6h18M3 12h18M3 18h12', undefined, 'M19 18h2')
export const More = /* @__PURE__ */ glyph(
  'More',
  '',
  undefined,
  undefined,
  'M3.2 10.4h3.2v3.2H3.2zM10.4 10.4h3.2v3.2h-3.2zM17.6 10.4h3.2v3.2h-3.2z',
)
export const LayoutGrid = /* @__PURE__ */ glyph(
  'LayoutGrid',
  'M3 5.5 5.5 3H10v7H3Zm11-2.5h7v7h-7ZM3 14h7v7H3Zm11 0h7v4.5L18.5 21H14Z',
  'M3 5.5 5.5 3H10v7H3Zm11 8.5h7v4.5L18.5 21H14Z',
)
export const List = /* @__PURE__ */ glyph(
  'List',
  'M9 5h12M9 12h12M9 19h12',
  undefined,
  undefined,
  'M3 3.6h2.7v2.8H3zm0 7h2.7v2.8H3zm0 7h2.7v2.8H3z',
)
export const ListTree = /* @__PURE__ */ glyph(
  'ListTree',
  'M4 3v13a3 3 0 0 0 3 3h3M4 8h6m4 0h7m-7 11h7',
  undefined,
  'M14 4h5m-5 11h5',
)
export const Compass = /* @__PURE__ */ glyph(
  'Compass',
  'M21.25 12a9.25 9.25 0 1 1-18.5 0 9.25 9.25 0 1 1 18.5 0ZM16.7 7.3l-3.1 6.3-6.3 3.1 3.1-6.3Z',
  'M7.3 16.7l3.1-6.3 3.2 3.2Z',
  undefined,
  'M10.4 10.4l6.3-3.1-3.1 6.3z',
)

// Tools and editing
export const Check = /* @__PURE__ */ glyph('Check', 'M4.2 12.3 9.6 17.7 20.2 6.8')
export const X = /* @__PURE__ */ glyph('X', 'm5.75 5.75 12.5 12.5m0-12.5-12.5 12.5')
export const Plus = /* @__PURE__ */ glyph('Plus', 'M4 12h16M12 4v16')
export const Minus = /* @__PURE__ */ glyph('Minus', 'M4 12h16')
export const Search = /* @__PURE__ */ glyph(
  'Search',
  'M17.8 10.5a7.3 7.3 0 1 1-14.6 0 7.3 7.3 0 0 1 14.6 0Zm-2.1 5.2 5.55 5.55',
  'M4 13A7 7 0 0 0 17 8Z',
  'M7.1 9.9a3.55 3.55 0 0 1 2.4-2.8',
)
export const Copy = /* @__PURE__ */ glyph(
  'Copy',
  'M9.1 8.7 11.3 6.5h8.3a1.4 1.4 0 0 1 1.4 1.4v11.7a1.4 1.4 0 0 1-1.4 1.4h-9.1a1.4 1.4 0 0 1-1.4-1.4ZM5.8 16.5H4.5a1.5 1.5 0 0 1-1.5-1.5V4.5A1.5 1.5 0 0 1 4.5 3H15',
  'M9 9l2-2h9.5v13H9Z',
)
export const Download = /* @__PURE__ */ glyph(
  'Download',
  'M3 15.5v4a1 1 0 0 0 1 1h14.6l2.4-2.4v-2.6',
  'M3 16.5h18v2l-2 2H3Z',
  'M12 3v12M7.4 10.4 12 15l4.6-4.6',
)
export const Save = /* @__PURE__ */ glyph(
  'Save',
  'M4.6 3H16l5 5v11.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5V4.6A1.6 1.6 0 0 1 4.6 3ZM7.5 21v-7.5h9V21M7.5 3v5.5h7V3',
  'M7.5 21v-7.5h9V21Z',
)
export const Pencil = /* @__PURE__ */ glyph(
  'Pencil',
  'm3 21 1-5L16.6 3.4a1.6 1.6 0 0 1 2.3 0l1.7 1.7a1.6 1.6 0 0 1 0 2.3L8 20ZM14.3 5.7l4 4',
  'M3 21l1-5 4 4ZM15 5l2-2 4 4-2 2Z',
)
export const Trash = /* @__PURE__ */ glyph(
  'Trash',
  'M3 6h18M8.5 6l1-3h5l1 3M5.4 6l.9 13a2 2 0 0 0 2 2h7.4a2 2 0 0 0 2-2l.9-13',
  'M6 6h12l-1 14H7Z',
  'M10 10.5v6m4-6v6',
)
export const Paperclip = /* @__PURE__ */ glyph(
  'Paperclip',
  'm8.2 12.3 7.8-7.8a3.7 3.7 0 0 1 5.2 5.2L11 19.9a5.5 5.5 0 0 1-7.8-7.8L13 2.3M18 7.7 8.1 17.6a1.9 1.9 0 0 1-2.7-2.7l8.5-8.5',
)
export const Star = /* @__PURE__ */ glyph(
  'Star',
  'm12 2.2 3.05 6.05 6.65 1-4.9 4.72 1.21 6.65L12 17.5l-6.01 3.12 1.21-6.65-4.9-4.72 6.65-1Z',
  'M12 2.2v15.3l-6 3.12 1.21-6.65-4.91-4.72 6.65-1Z',
)
export const Eye = /* @__PURE__ */ glyph(
  'Eye',
  'M2 12C4.7 7.4 8 5.3 12 5.3S19.3 7.4 22 12c-2.7 4.6-6 6.7-10 6.7S4.7 16.6 2 12Zm13.3 0a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0Z',
  'M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0Z',
)
export const EyeOff = /* @__PURE__ */ glyph(
  'EyeOff',
  'm3 3 18 18M9 5.8c1-.3 2-.5 3-.5 4 0 7.3 2.1 10 6.7-.8 1.4-1.7 2.5-2.7 3.4M5.5 7.5C4 8.7 3 10 2 12c2.7 4.6 6 6.7 10 6.7 1.6 0 3-.3 4.4-1M9.6 9.6a3.4 3.4 0 0 0 4.8 4.8',
)
export const Adjustments = /* @__PURE__ */ glyph(
  'Adjustments',
  'M3 6.5h3m6 0h9m-18 11h9m6 0h3M11.5 6.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Zm6.5 11a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z',
  'M11.5 6.5a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Zm6.5 11a2.75 2.75 0 1 1-5.5 0 2.75 2.75 0 0 1 5.5 0Z',
)
export const Command = /* @__PURE__ */ glyph(
  'Command',
  'M8.5 8.5H5.8a2.8 2.8 0 1 1 2.7-2.7v12.4a2.8 2.8 0 1 1-2.7-2.7h12.4a2.8 2.8 0 1 1-2.7 2.7V5.8a2.8 2.8 0 1 1 2.7 2.7Z',
)
export const Translate = /* @__PURE__ */ glyph(
  'Translate',
  'M2 5.5h12M8 3v2.5M5 9a13 13 0 0 0 5.8 5.2M12 6a15 15 0 0 1-9.3 10.3',
  undefined,
  'M11.3 21 16 9h1l4.7 12m-8.5-4h6.6',
)
export const Pointer = /* @__PURE__ */ glyph(
  'Pointer',
  'M3 3 10.7 21l2.1-7.1 7.7-2.1Z',
  'M3 3l9.8 10.9L20.5 11.8Z',
  'M14 15.5 19.3 21',
)
export const Focus = /* @__PURE__ */ glyph(
  'Focus',
  'M8 3H5L3 5v3m13-5h5v5M3 16v5h5m13-5v3l-2 2h-3',
  undefined,
  'M16.25 12a4.25 4.25 0 1 1-8.5 0 4.25 4.25 0 1 1 8.5 0Z',
)
export const Gauge = /* @__PURE__ */ glyph(
  'Gauge',
  'M4 18a9.45 9.45 0 1 1 16 0H4ZM6.5 12l.85.3M12 8v1m5.5 3-.85.3',
  'M4 18c-1-2-1.5-3-1-5.5H21c.5 2-.5 4.5-1 5.5Z',
  'm11 16 4-6',
)
export const Clock = /* @__PURE__ */ glyph(
  'Clock',
  'M21.25 12a9.25 9.25 0 1 1-18.5 0 9.25 9.25 0 1 1 18.5 0Z',
  'M12 2.75v9.3l6 7.05A9.25 9.25 0 0 0 12 2.75Z',
  'M12 7v5l3.4 2.3',
)

// Status
const ring = 'M21.4 12a9.4 9.4 0 1 1-18.8 0 9.4 9.4 0 0 1 18.8 0Z'
export const Circle = /* @__PURE__ */ glyph('Circle', ring)
export const CheckCircle = /* @__PURE__ */ glyph('CheckCircle', ring, ring, 'm7.7 12.1 2.9 2.9 5.9-6')
export const AlertCircle = /* @__PURE__ */ glyph(
  'AlertCircle',
  ring,
  ring,
  'M12 7v5.5',
  'M10.8 16a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0-2.4 0Z',
)
export const PauseCircle = /* @__PURE__ */ glyph('PauseCircle', ring, ring, 'M9.8 8.5v7m4.4-7v7')
export const StopCircle = /* @__PURE__ */ glyph(
  'StopCircle',
  ring,
  ring,
  undefined,
  'M8.8 8.8h6.4v6.4H8.8z',
)
export const CrossCircle = /* @__PURE__ */ glyph('CrossCircle', ring, ring, 'M9 9l6 6m0-6-6 6')
export const SpinnerRing = /* @__PURE__ */ glyph(
  'SpinnerRing',
  'M4 16a9 9 0 0 1 10-12.8M20 8a9 9 0 0 1-10 12.8',
  undefined,
  'm17 4.5.25.2M7 19.5l-.25-.2',
)
export const Stop = /* @__PURE__ */ glyph(
  'Stop',
  'M6 5h12l1 1v12l-1 1H6l-1-1V6Z',
  'M6 5h12l1 1v12l-1 1H6l-1-1V6Z',
)
export const Info = /* @__PURE__ */ glyph(
  'Info',
  ring,
  ring,
  'M10.6 11h1.5v5.4m-1.7 0h3.4',
  'M10.8 7.5a1.2 1.2 0 1 0 2.4 0 1.2 1.2 0 0 0-2.4 0Z',
)
export const WarningTriangle = /* @__PURE__ */ glyph(
  'WarningTriangle',
  'M10.75 3.7a1.45 1.45 0 0 1 2.5 0l8.4 14.7a1.45 1.45 0 0 1-1.26 2.2H3.61a1.45 1.45 0 0 1-1.26-2.2Z',
  'M12 2l10 18.5H2Z',
  'M12 9v4.3',
  'M10.9 16.7a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Z',
)

// Workspace
export const BookOpen = /* @__PURE__ */ glyph(
  'BookOpen',
  'M12 6.3C8.8 4 5.7 3.8 2.5 4.5v14c3.2-.7 6.3-.5 9.5 1.8 3.2-2.3 6.3-2.5 9.5-1.8v-14C18.3 3.8 15.2 4 12 6.3Zm0 0v14',
  'M12 6.3C8.8 4 5.7 3.8 2.5 4.5v14c3.2-.7 6.3-.5 9.5 1.8Z',
  'M15.5 9a8 8 0 0 1 3-.7',
)
export const Layers = /* @__PURE__ */ glyph(
  'Layers',
  'm2.1 7.7 9.9-5.1 9.9 5.1-9.9 5.1Zm0 8.6 9.9 5.1 9.9-5.1',
  'm2.1 7.7 9.9-5.1 9.9 5.1-9.9 5.1Z',
  'M2.1 12 12 17.1l9.9-5.1',
)
export const Boxes = /* @__PURE__ */ glyph(
  'Boxes',
  'M12 2 20.7 7v10L12 22l-8.7-5V7ZM3.3 7 12 12l8.7-5M12 12v10',
  'M12 12 3.3 7v10L12 22Z',
  'M7.6 4.55l8.7 5.05v3.5',
)
export const Folder = /* @__PURE__ */ glyph(
  'Folder',
  'M2.5 7.5v-2a1.5 1.5 0 0 1 1.5-1.5h5l2.4 2.7h8.3a1.8 1.8 0 0 1 1.8 1.8v9.7a1.8 1.8 0 0 1-1.8 1.8H4.3a1.8 1.8 0 0 1-1.8-1.8Z',
  'M2.5 10h19v8l-2 2H4l-1.5-1.5Z',
  'M2.5 10H21',
)
const sheet =
  'M5 4.5A1.5 1.5 0 0 1 6.5 3H14l5 5v11.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5ZM14 3v5h5'
export const FileText = /* @__PURE__ */ glyph('FileText', sheet, 'M14 3v5h5Z', 'M8.5 12H15m-6.5 4H13')
export const CodeFile = /* @__PURE__ */ glyph(
  'CodeFile',
  sheet,
  'M14 3v5h5Z',
  'm10 11.5-2 2.5 2 2.5m4-5 2 2.5-2 2.5',
)
export const CodeBrackets = /* @__PURE__ */ glyph(
  'CodeBrackets',
  'm7 6-5 6 5 6m10-12 5 6-5 6',
  undefined,
  'M14.2 3.5 9.8 20.5',
)
export const Terminal = /* @__PURE__ */ glyph('Terminal', 'm3 5 7 7-7 7', undefined, 'M12 19h9')
export const TerminalPanel = /* @__PURE__ */ glyph(
  'TerminalPanel',
  'M4.5 3.5h15A2 2 0 0 1 21.5 5.5v11L19 20H4.5a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z',
  'M3 7h18v10l-2 3H4l-1-2Z',
  'm6.5 9.25 3.5 3.5-3.5 3.5m6.5-.5h4.5',
)
export const Inbox = /* @__PURE__ */ glyph(
  'Inbox',
  'M2.5 13 6 4.5h12l3.5 8.5v5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z',
  'M3 13h5l1.5 3h5l1.5-3h5v5l-2 2H5l-2-2Z',
  'M3 13h5l1.5 3h5l1.5-3h5',
)
export const Bell = /* @__PURE__ */ glyph(
  'Bell',
  'M4 17.3c-.9 0-1.1-.8-.6-1.4 1.5-1.8 2-3.3 2-6.1 0-3.65 2.4-6.18 6.6-6.18s6.6 2.53 6.6 6.18c0 2.8.5 4.3 2 6.1.5.6.3 1.4-.6 1.4ZM12 2v1.6',
  'M12 3.7v13.6h8l-1.4-4.1V9q0-5-6.6-5.3Z',
  'M9.7 20.1c.8 2.1 3.8 2.1 4.6 0',
)
export const ShieldQuestion = /* @__PURE__ */ glyph(
  'ShieldQuestion',
  'm12 2 8 3v6c0 5.5-4.4 8.9-8 11-3.6-2.1-8-5.5-8-11V5Z',
  'M12 2v20c3.6-2.1 8-5.5 8-11V5Z',
  'M9.8 9.6c0-3.1 4.5-3.2 4.5-.3 0 1.6-2.3 1.9-2.3 3.5',
  'M10.9 16a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 0 0-2.2 0Z',
)
export const Profile = /* @__PURE__ */ glyph(
  'Profile',
  'M16.4 7.3A4.4 4.4 0 1 1 7.6 7.3a4.4 4.4 0 0 1 8.8 0ZM3.5 21l.5-2.5c.5-2.9 3.8-4.2 8-4.2s7.5 1.3 8 4.2l.5 2.5Z',
  'M3.5 21c.3-4 2.5-6.6 8.5-6.6s8.2 2.6 8.5 6.6Z',
)
const cloud = 'M6.4 18.5a4.4 4.4 0 0 1-.7-8.75A6.35 6.35 0 0 1 18 8.3a5.15 5.15 0 0 1-.7 10.2Z'
export const Cloud = /* @__PURE__ */ glyph('Cloud', cloud, cloud, 'M6 9.7q1.7-.2 2.9.8')
export const UploadCloud = /* @__PURE__ */ glyph(
  'UploadCloud',
  'M6.3 17.5a4.3 4.3 0 0 1-.65-8.5A6.35 6.35 0 0 1 18 7.6a5.1 5.1 0 0 1-.5 9.9',
  cloud,
  'M12 21v-9.7m-3.25 3.25L12 11.3l3.25 3.25',
)
export const Server = /* @__PURE__ */ glyph(
  'Server',
  'M3 6.2 5.2 4H21v6.5H3ZM3 13.5h18v4.3L18.8 20H3Z',
  'M3 6.2 5.2 4H21v6.5H3Z',
  'M13.5 7.2H18m-4.5 9.6H18',
  'M6.2 6.2h2v2h-2zm0 9.6h2v2h-2z',
)
export const Assistant = /* @__PURE__ */ glyph(
  'Assistant',
  'M10 4.15c.97 5.17 2.7 6.92 7.85 7.85-5.15.93-6.88 2.68-7.85 7.85C9.03 14.68 7.3 12.93 2.15 12 7.3 11.07 9.03 9.32 10 4.15Z',
  'M2.15 12H10v7.85C9 15 7.3 13 2.15 12ZM10 4.15V12h7.85C13 11 11 9 10 4.15Z',
  'M18.5 2v5.5M15.75 4.75h5.5M19.5 16.7v4.6m-2.3-2.3h4.6',
)
export const Workflow = /* @__PURE__ */ glyph(
  'Workflow',
  'M3 5.5 5 3.5h5v7H3Zm11 8h7v5l-2 2h-5Z',
  'M3 5.5 5 3.5h5v7H3Zm11 8h7v5l-2 2h-5Z',
  'M10.5 7H15a3 3 0 0 1 3 3v3.5M14 17H9a3 3 0 0 1-3-3v-3.5',
)
export const Wrench = /* @__PURE__ */ glyph(
  'Wrench',
  'M21 6.4 17 10.3l-3.3-.9-.9-3.2L16.7 2a6.45 6.45 0 0 0-7.2 8.4l-6 6a2.9 2.9 0 0 0 4.1 4.1l6-6A6.5 6.5 0 0 0 21 6.4Z',
  'M3.4 16.7 9.9 10l4 4-6.2 6.2q-5.7 1.2-4.3-3.5Z',
)
export const ThumbsUp = /* @__PURE__ */ glyph(
  'ThumbsUp',
  'M7.6 20H3V9.5h4.6V20Zm0-10.5c3-1.8 4.1-6.8 4.1-6.8 2.4 0 3.3 1.3 2.25 6.3h5.2c1.6 0 2.3.95 2 2.5l-1.5 6.3c-.36 1.5-1.1 2.2-2.55 2.2H7.6',
  'M3 9.5h4.6V20H3Z',
)
export const ThumbsDown = /* @__PURE__ */ glyph(
  'ThumbsDown',
  'M7.6 4H3v10.5h4.6V4Zm0 10.5c3 1.8 4.1 6.8 4.1 6.8 2.4 0 3.3-1.3 2.25-6.3h5.2c1.6 0 2.3-.95 2-2.5l-1.5-6.3C19.29 4.7 18.55 4 17.1 4H7.6',
  'M3 4h4.6v10.5H3Z',
)

// Appearance and media
export const Monitor = /* @__PURE__ */ glyph(
  'Monitor',
  'M2.5 6 5 3.5h15A1.5 1.5 0 0 1 21.5 5v10l-2 2H4a1.5 1.5 0 0 1-1.5-1.5ZM8 21h8m-4-4v4',
  'M2.5 6 5 3.5h15L5 17H2.5Z',
  'M3 13.5h18',
)
export const Sun = /* @__PURE__ */ glyph(
  'Sun',
  'M12 1.8v2.1m0 16.2v2.1m10.2-10.2h-2.1M3.9 12H1.8M4.8 4.8l1.5 1.5m11.4 11.4 1.5 1.5m0-14.4-1.5 1.5M6.3 17.7l-1.5 1.5',
  'M17.1 12a5.1 5.1 0 1 1-10.2 0 5.1 5.1 0 0 1 10.2 0Z',
  'M17.1 12a5.1 5.1 0 1 1-10.2 0 5.1 5.1 0 0 1 10.2 0Z',
)
export const Sunset = /* @__PURE__ */ glyph(
  'Sunset',
  'M2.3 16.3h19.4m-16.1 4h12.8M12 2.3V5M3.4 7.2l1.9 1.9m15.3-1.9-1.9 1.9',
  'M6 16a6 6 0 0 1 12 0Z',
  'M6 16a6 6 0 0 1 12 0',
)
const crescent = 'M21 14.3A9.15 9.15 0 1 1 9.7 3a8.05 8.05 0 0 0 11.3 11.3Z'
export const Moon = /* @__PURE__ */ glyph(
  'Moon',
  crescent,
  crescent,
  undefined,
  'M17.4 2Q18 5.6 21.6 6.2 18 6.8 17.4 10.4 16.8 6.8 13.2 6.2 16.8 5.6 17.4 2Z',
)
export const Headphones = /* @__PURE__ */ glyph(
  'Headphones',
  'M3 15v-3a9 9 0 0 1 18 0v3M3 14l2-1.5h3V21H6a3 3 0 0 1-3-3ZM21 14l-2-1.5h-3V21h2a3 3 0 0 0 3-3Z',
  'M3 14l2-1.5h3V21H6a3 3 0 0 1-3-3ZM21 14l-2-1.5h-3V21h2a3 3 0 0 0 3-3Z',
)
export const Volume = /* @__PURE__ */ glyph(
  'Volume',
  'M2.8 8.6h4L12 4v16l-5.2-4.6h-4Z',
  'M2.8 8.6h4L12 4v16l-5.2-4.6h-4Z',
  'M15.6 8.5a5 5 0 0 1 0 7M18.8 5.4a9.4 9.4 0 0 1 0 13.2',
)
export const Camera = /* @__PURE__ */ glyph(
  'Camera',
  'M3.8 7H7l2-3h6l2 3h3.2a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H3.8A1.8 1.8 0 0 1 2 18.2V8.8A1.8 1.8 0 0 1 3.8 7Z',
  'M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  'M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  'M18 9h2v2h-2z',
)
export const Image = /* @__PURE__ */ glyph(
  'Image',
  'M3 6l3-3h13a2 2 0 0 1 2 2v13l-3 3H5a2 2 0 0 1-2-2Z',
  'M3 17l5-5 3.2 3.2 5-5L21 15v3l-3 3H3Z',
  'M3.3 16.7 8 12l6 6m-2.8-2.8 5-5 4.8 4.7',
  'M11.7 7.6a1.65 1.65 0 1 1-3.3 0 1.65 1.65 0 1 1 3.3 0Z',
)
export const ImageOff = /* @__PURE__ */ glyph(
  'ImageOff',
  'M3 3l18 18M3.5 7.5V19A1.5 1.5 0 0 0 5 20.5h11.5M7.5 3.5H19A1.5 1.5 0 0 1 20.5 5v11.5M3.5 17 8 12.5l6 6',
  undefined,
  undefined,
  'M17.8 8.1a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 1 1 3.6 0Z',
)
export const Spark = /* @__PURE__ */ glyph(
  'Spark',
  '',
  undefined,
  undefined,
  'M12 0c1.72 8.79 3.21 10.28 12 12-8.79 1.72-10.28 3.21-12 12C10.28 15.21 8.79 13.72 0 12 8.79 10.28 10.28 8.79 12 0Z',
)
export const Components = /* @__PURE__ */ glyph(
  'Components',
  'm7.3 2.5 5 5-5 5-5-5Zm7.2 12h6.8v6.8h-6.8ZM3 16.4 5 14h5.25v7H3Z',
  'm7.3 2.5 5 5-5 5-5-5Zm7.2 12h6.8v6.8h-6.8Z',
  'M21 7.1a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 1 1 6.4 0Z',
)
export const Prism = /* @__PURE__ */ glyph(
  'Prism',
  'M12 2.5 22 17l-10 4.5L2 17Zm0 0-2.3 11L2 17m7.7-3.5L22 17M12 21.5l-2.3-8',
  'm12 2.5-2.3 11L22 17ZM2 17l7.7-3.5 2.3 8Z',
)
export const Swatches = /* @__PURE__ */ glyph(
  'Swatches',
  'M3 3h7v14.4a3.5 3.5 0 0 1-7 0ZM10 10l6-6 5 5-10.9 10.9M15.6 14H21v7H6.5',
  'M3 3h7v7H3Zm12.6 11H21v7H9Z',
  'M3 10h7',
  'M7.6 17.2a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 1 1 2.2 0Z',
)
export const Keyboard = /* @__PURE__ */ glyph(
  'Keyboard',
  'm2 7 2-2h16a2 2 0 0 1 2 2v10l-2 2H4a2 2 0 0 1-2-2ZM8.5 15.4h7',
  'M2 12.5h20V17l-2 2H4l-2-2Z',
  undefined,
  'M5 8h2v1.8H5zm4 0h2v1.8H9zm4 0h2v1.8h-2zm4 0h2v1.8h-2zM7 11.5h2V13H7zm4 0h2V13h-2zm4 0h2V13h-2z',
)
export const CodeBox = /* @__PURE__ */ glyph(
  'CodeBox',
  'M2.5 6.2 5.2 3.5H20A1.5 1.5 0 0 1 21.5 5v12.8l-2.7 2.7H4A1.5 1.5 0 0 1 2.5 19Z',
  'M5 3.5H20L2.5 18V6.2Z',
  'M9 9 6 12l3 3m6-6 3 3-3 3',
)
export const Waveform = /* @__PURE__ */ glyph(
  'Waveform',
  'M3 10v4M6.6 6.4v11.2M10.2 3v18M13.8 8v8M17.4 5.8v12.4M21 10v4',
)
export const Send = /* @__PURE__ */ glyph(
  'Send',
  'M21.5 2.5 16.4 21 11 13 3 7.6ZM11 13l10.5-10.5',
  'M11 13l10.5-10.5L16.4 21Z',
)
export const Diamond = /* @__PURE__ */ glyph(
  'Diamond',
  'm12 2 10 10-10 10L2 12Z',
  'm12 2 10 10H12L2 12l10 10Z',
  'M12 2v20',
)
export const Droplet = /* @__PURE__ */ glyph(
  'Droplet',
  'M12 2.2c3.1 4.15 7.6 8.14 7.6 12.12a7.6 7.6 0 1 1-15.2 0C4.4 10.34 8.9 6.35 12 2.2Z',
  'M12 2.2c3.1 4.15 7.6 8.14 7.6 12.12A7.6 7.6 0 0 1 12 21.92Z',
  'M8.3 14.5a3.6 3.6 0 0 0 2.2 3.2',
)
