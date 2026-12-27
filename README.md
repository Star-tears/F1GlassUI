# F1GlassUI

[Website](https://f1glass-ui.1370443225.workers.dev/en/) · **English** · [简体中文](README.zh-CN.md) · [Design](docs/design.md) · [Build and rollback](docs/operations.md) · [Verification](docs/verification.md) · [Release notes](docs/changes.md) · [Publish to npm](docs/publishing.md)

F1GlassUI is a collection of composable React components and unstyled primitives. Use the liquid glass skin, import individual parts, or copy editable TSX into your app. It supports TypeScript and React 18.3.1 and 19.

![F1GlassUI homepage with live buttons, segmented controls and switches](docs/previews/home.webp)

| Collection | Included                                                                 |
| ---------- | ------------------------------------------------------------------------ |
| Core UI    | 64 components for forms, navigation, overlays, data display and feedback |
| Agent UI   | 32 components for chat, streams, tool decisions, tasks and artifacts     |
| Icons      | 90 original SVG components, with adjustable stroke, depth and accent     |
| Skills     | Two local skills for building interfaces and connecting agents           |

## Install

Use matching React and React DOM versions. For a release available on npm, run this in your app.

```sh
npm install f1glass-ui
```

To try an unpublished version, run `npm ci` and `npm pack` in a checkout. Put the archive beside your app's package.json and run `npm install ./f1glass-ui-0.4.0.tgz`. Both installation methods support the same CLI and imports.

## Compose the parts

Import from the main entry or a component subpath. For the glass skin, load the CSS once at your app boundary. Tailwind is optional. Use `asChild` to forward behavior, props and the ref to one child.

```tsx
'use client'
import { Button } from 'f1glass-ui/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from 'f1glass-ui/dialog'
import 'f1glass-ui/styles.css'

export function Settings() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Settings</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Workspace</DialogTitle>
          <DialogDescription>Manage your notification preferences.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

`DialogContent` creates the portal and overlay by default. To place them yourself, use `DialogPortal` with `DialogOverlay` and `<DialogContent portalled={false}>`. Keep a title for accessibility. Use `open` with `onOpenChange` for controlled state or `defaultOpen` for an initial value.

Families such as `TabsList`, `TabsTrigger` and `TabsContent` follow the same pattern. Existing `items`, `options`, `title` and `trigger` presets remain available. Each component page documents its parts.

## Headless primitives

Import `f1glass-ui/headless` for explicit control of markup, portal placement and styling. This example requires no F1 CSS. Style the triggers using `[data-state="active"]`, `:focus-visible` and `:disabled`.

```tsx
'use client'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'f1glass-ui/headless'

export function Session() {
  return (
    <Tabs defaultValue="practice">
      <TabsList aria-label="Session">
        <TabsTrigger value="practice">Practice</TabsTrigger>
        <TabsTrigger value="race">Race</TabsTrigger>
      </TabsList>
      <TabsContent value="practice">Friday · 14:00</TabsContent>
      <TabsContent value="race">Sunday · 15:00</TabsContent>
    </Tabs>
  )
}
```

For existing layouts, wrap any group from the main entry in `<Headless>`. It adds no DOM node and removes F1 classes and optical effects, including in portals. Use `<F1Provider unstyled>` to set the locale too. Apply your own `className`, target `data-slot` and native states, or opt back into the skin with a nested `<F1Provider unstyled={false}>`.

## Add editable TSX

After installing the package, run the bundled CLI in your app. It copies the selected components and local dependencies directly from the installed version. The documentation server can be offline.

```sh
npx f1glass-ui list
npx f1glass-ui add dialog button --dry-run
npx f1glass-ui add dialog button
```

The default is `src/components/ui/` if `src/` exists, otherwise `components/ui/`. Use `--dir` to change it or `add --all` for the full catalog. Existing files are kept. Change the imports to `./components/ui/dialog` and `./components/ui/button` to customize those local implementations. Keep `f1glass-ui` installed for shared behavior, optics and icons.

Projects using shadcn can also install items from the [registry](http://127.0.0.1:5173/r/registry.json). With the docs running locally and the matching dependency published to npm, try `npx shadcn@latest add http://127.0.0.1:5173/r/dialog.json`.

## Build a glass panel

```tsx
'use client'
import { useState } from 'react'
import { F1Provider, Panel, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function Workspace() {
  const [sync, setSync] = useState(true)
  return (
    <F1Provider locale="en" theme="dark" glass="liquid">
      <Panel title="Workspace" code="Preferences">
        <Preference icon={<Cloud />} label="Auto sync">
          <Switch aria-label="Auto sync" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

Place glass over a textured surface to see the refraction. Press and drag a switch or slider to see the lens expand. Use `glass="frosted"` for blur alone or `glass="solid"` for opaque panels. CSS controls remain available when GPU lenses are unsupported. The [design notes](docs/design.md) describe the optics, accessibility settings and original MIT attribution.

Dialogs, drawers and other overlays animate on entry and exit by default. Pass `animated={false}` to disable both transitions. The [dialog preview](http://127.0.0.1:5173/en/components/dialog/#preview) lets you switch animations on or off and copy or download the matching code.

- Import `f1glass-ui/styles.css` once. It includes the tokens. Optional `f1glass-ui/fonts.css` loads the bundled Geist and Chakra Petch Latin fonts.
- Import `f1glass-ui/tokens.css` alone to use the variables with an existing design system.
- Customize a subtree with `tokens={{ '--f1-accent': '#ed2423', '--f1-blur': '18px' }}`. The provider forwards tokens to portals.
- Use named imports from `f1glass-ui/icons`. For example, `<Cloud size={24} strokeWidth={1.7} depth={0.15} />`. Each icon can also be saved as standalone SVG.

## Connect an agent

```tsx
'use client'
import {
  AgentChat,
  AgentChatMessages,
  AgentChatPrompt,
  AgentChatStatus,
  type AgentTransport,
} from 'f1glass-ui/agent'
import 'f1glass-ui/styles.css'

const local: AgentTransport = async function* (text, { signal }) {
  for (const delta of ['Received “', text, '”']) {
    if (signal.aborted) return
    yield delta
  }
}

export function Preview() {
  return (
    <AgentChat transport={local}>
      <AgentChatMessages />
      <AgentChatStatus />
      <AgentChatPrompt />
    </AgentChat>
  )
}
```

Pass only `transport` for the preset layout. Use `useAgentChatContext()` inside custom parts, or call `useAgentChat` directly to render your own UI.

The host owns the model, tools, authentication and request handling. Provide a string or an async stream of visible text deltas. `useAgentChat` supports explicit retry and cancellation. Verify each approval against its request ID on the server. Try the [local workflow](http://127.0.0.1:5173/en/docs/agent/) to see approval, rejection, stop and CSV export.

## Install project skills

Run these commands in an app that already has the package.

```sh
npx --no-install f1glass-skills list
npx --no-install f1glass-skills add all
```

The installer preserves existing folders. It writes to `.agents/skills/` by default. Replace `all` with one skill name or use `--dir` for a different destination. Try these requests in a compatible coding assistant.

- [`$f1glass-ui`](skills/f1glass-ui/SKILL.md) Build a bilingual settings drawer with density options, glass switches and keyboard navigation.
- [`$f1glass-agent`](skills/f1glass-agent/SKILL.md) Connect our text stream, handle cancellation and request approval before exporting a file.

## Explore locally

Use Node.js 24 and npm in a source checkout.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. At the default port, [the English site](http://127.0.0.1:5173/en/) and [the Chinese site](http://127.0.0.1:5173/) share the same examples. Search with **⌘K** or **Ctrl+K**.

[Components](http://127.0.0.1:5173/en/components/) · [Agent UI](http://127.0.0.1:5173/en/agents/) · [Icon browser](http://127.0.0.1:5173/en/icons/) · [Theme editor](http://127.0.0.1:5173/en/themes/) · [Skills](http://127.0.0.1:5173/en/skills/)

Open the [glass comparison](http://127.0.0.1:5173/en/docs/design/#glass) and drag the lens across the text. In the [Button playground](http://127.0.0.1:5173/en/components/button/), choose a surface with the droplet menu. The URL and the code sample reflect the selected material.

## Verify and package

```sh
npm run verify
npm run bundle:site
npm run preview
```

The library and declarations are in `dist/`. The bilingual static site is in `site/`. The verified site ZIP, starters, icon and skill downloads, package and checksums are in `release/0.4.0/`. Serve the site at the root of a static host with directory indexes. The [operations guide](docs/operations.md) covers builds, optional domain metadata and rollback. Building the site makes no deployment or DNS changes.

GitHub Actions verifies changes and publishes matching version tags. See the [publishing guide](docs/publishing.md) for the first upload and OIDC setup. The project retains its existing `UNLICENSED` designation. The package includes separate notices for fonts and adapted optics.
