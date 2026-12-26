// A two-channel normal map for a clear bevel. Only the color field is generated
// here. The compositor samples the actual moving backdrop, never a DOM snapshot.
const svgNS = 'http://www.w3.org/2000/svg'
const filters = new WeakMap<Document, Map<string, { id: string; node: SVGSVGElement; users: number }>>()
let serial = 0

export function displacement(width: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4)
  const band = Math.max(2, Math.min(15, height * 0.22, width * 0.22))
  const weight = (d: number) => {
    const t = Math.max(0, 1 - d / band)
    // A circular section has its steepest normal at the very edge.
    return 1 - Math.sqrt(1 - t * t)
  }
  for (let y = 0; y < height; y++) {
    const dy = weight(y) - weight(height - y - 1)
    for (let x = 0; x < width; x++) {
      const dx = weight(x) - weight(width - x - 1)
      const at = (y * width + x) * 4
      const slope = 126 / Math.max(1, Math.hypot(dx, dy))
      pixels[at] = 128 + dx * slope
      pixels[at + 1] = 128 + dy * slope
      pixels[at + 2] = 128
      pixels[at + 3] = 255
    }
  }
  return pixels
}

function createFilter(doc: Document, width: number, height: number, depth: number) {
  // At most 384 x 192 texels per shape, independent of the device pixel ratio.
  const w = Math.min(384, width),
    h = Math.min(192, height)
  const field = doc.createElement('canvas')
  field.width = w
  field.height = h
  const ctx = field.getContext('2d')
  if (!ctx) return
  const map = ctx.createImageData(w, h)
  map.data.set(displacement(w, h))
  ctx.putImageData(map, 0, 0)
  let id: string
  do {
    id = 'f1-optics-' + ++serial
  } while (doc.getElementById(id))
  function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>) {
    const node = doc.createElementNS(svgNS, tag)
    for (const [name, v] of Object.entries(attrs)) node.setAttribute(name, v)
    return node
  }
  const node = svg('svg', {
    'aria-hidden': 'true',
    focusable: 'false',
    width: '0',
    height: '0',
    style: 'position:fixed;pointer-events:none;inset:0;overflow:hidden;',
  })
  // The definition lives in a zero-sized SVG. Percentage bounds there can make
  // the image sample transparent black, translating the *entire* backdrop by
  // the displacement depth. Match the actual painted plate in CSS pixels.
  const bounds = { x: '0', y: '0', width: String(width), height: String(height) }
  const filter = svg('filter', {
    id,
    ...bounds,
    filterUnits: 'userSpaceOnUse',
    primitiveUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  })
  filter.append(
    svg('feImage', {
      href: field.toDataURL(),
      ...bounds,
      preserveAspectRatio: 'none',
      result: 'surface',
    }),
  )
  filter.append(
    svg('feDisplacementMap', {
      in: 'SourceGraphic',
      in2: 'surface',
      scale: String(depth * 2),
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    }),
  )
  node.append(filter)
  doc.body.append(node)
  return { node, id, users: 0 }
}

/** Equal-sized controls share a map. Remove the definition with its last user. */
export function refract(host: HTMLElement) {
  const doc = host.ownerDocument
  const win = doc.defaultView
  if (
    !win?.CSS?.supports?.('backdrop-filter', 'url("#lens") blur(1px)') ||
    !win.SVGFEImageElement ||
    !win.ResizeObserver ||
    !win.IntersectionObserver
  )
    return () => {}
  let pool = filters.get(doc)
  if (!pool) {
    pool = new Map()
    filters.set(doc, pool)
  }
  const entries = pool
  let current = '',
    visible = false,
    disposed = false
  function release() {
    const ref = entries.get(current)
    if (ref && !--ref.users) {
      ref.node.remove()
      entries.delete(current)
    }
    current = ''
    host.style.removeProperty('--f1-lens-map')
  }
  function measure() {
    if (disposed || !visible || !host.isConnected) return
    const plate = host.matches('.f1-button, .f1-input-frame, .f1-segment')
      ? win!.getComputedStyle(host, '::before')
      : undefined
    const width = (plate && Math.round(parseFloat(plate.width))) || host.offsetWidth,
      height = (plate && Math.round(parseFloat(plate.height))) || host.offsetHeight
    if (!width || !height) return
    const depth = Math.min(22, Math.max(4, Math.round(Math.min(width, height) * 0.2)))
    const key = width + 'x' + height + 'x' + depth
    if (key === current) return
    release()
    let ref = entries.get(key)
    if (!ref) {
      try {
        ref = createFilter(doc, width, height, depth)
      } catch {
        // Canvas extraction can be restricted. Keep the CSS lens functional.
        return
      }
    }
    if (!ref) return
    entries.set(key, ref)
    ref.users++
    current = key
    host.style.setProperty('--f1-lens-map', 'url("#' + ref.id + '")')
  }
  const resize = new win.ResizeObserver(measure)
  const visibility = new win.IntersectionObserver(
    (events) => {
      if (disposed || !events.length) return
      visible = events[events.length - 1].isIntersecting
      if (visible) {
        resize.observe(host)
        measure()
      } else {
        resize.unobserve(host)
        release()
      }
    },
    { rootMargin: '60px' },
  )
  visibility.observe(host)
  return () => {
    disposed = true
    resize.disconnect()
    visibility.disconnect()
    release()
  }
}
