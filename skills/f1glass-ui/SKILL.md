---
name: f1glass-ui
description: Build or restyle React interfaces with F1GlassUI components, headless primitives and editable TSX. Use for f1glass-ui installation, composition, theming, navigation and forms. Use f1glass-agent for agent conversations and tool approvals.
---

# Compose F1GlassUI controls

**English** · [简体中文](references/zh-CN.md)

Check the installed version and React entry point first. Use `npm install f1glass-ui` for published versions or `npm ci && npm pack` in a checkout for an unpublished build. Import `f1glass-ui/styles.css` once for the glass skin.

From 0.3.0, prefer the app’s existing `components/ui` files. Use `npx f1glass-ui add dialog button` to add editable TSX. For package imports, use `DialogTrigger`, `DialogContent` and `DialogTitle` from `f1glass-ui/dialog`. Attach behavior to an existing control with `asChild`. Keep accessible names, focus handling and keyboard controls. For custom styling use `f1glass-ui/headless` or scope the main components with `Headless`.

Put interactive controls inside a client component in an RSC app. In a mixed site scope tokens through `F1Provider`. Its `locale` is `zh` or `en`. Translate app-owned text as well.

```tsx
import { useState } from 'react'
import { F1Provider, Panel, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function Preferences() {
  const [sync, setSync] = useState(false)
  return (
    <F1Provider theme="dark" locale="en" glass="liquid">
      <Panel title="Workspace" code="Settings">
        <Preference icon={<Cloud />} label="Auto sync">
          <Switch aria-label="Auto sync" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

Use `glass="liquid"` for interactive refraction, `glass="frosted"` for a still blur or `glass="solid"` for opaque controls. Import SVGs by name from `f1glass-ui/icons`.

## Choose by semantics

- `Tabs` owns content panels. `SegmentedControl` changes one setting. Use its `contrast` variant for the main mode and `accent` for compact secondary choices. Supply a group label, distinct string values and readable option labels.
- Use `SceneSelector` for image choices, `SceneIndex` for a one-based position with wraparound navigation and `Drawer` for a settings sheet. `Steps.current` is zero-based.
- Use `Input` with `label`, `hint` and `error` for validation. `onValueChange` receives a value. Switches and checkboxes use `onCheckedChange`. Buttons default to `type="button"`. Give icon-only buttons a `label`.
- Choose the plate by purpose. `Button` defaults to `shape="skew"` for directional actions. Standalone `IconButton` defaults to `shape="cut"` for compact actions such as Send and Stop. Keep both states the same shape and size. Use `shape="rect"` to align a continuous outer frame with a grid. Set it on the whole button group or segmented control. Use `--f1-cap-width` and `--f1-cap-gap` for the width and spacing of the tonal facets.
- Use `tokens={{ '--f1-accent': '#ed2423', '--f1-lean': '-15deg' }}` for local variations. Preserve upright labels and the input hit area. Prefer one blurred surface around dense groups. Put long copy on a solid card.

Inspect the installed `dist/ui/*.d.ts` for exact props. If the docs site is available, `/registry/index.json` lists entries and each entry links to a bilingual example. Verify focus, narrow screens, reduced motion and both themes in the resulting host app.
