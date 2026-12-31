<h1 align="center">
  <a href="https://f1glass-ui.sky-crafting.com/?utm_source=readme">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Star-tears/F1GlassUI/refs/heads/main/.github/assets/banner-dark.webp">
      <img src="https://raw.githubusercontent.com/Star-tears/F1GlassUI/refs/heads/main/.github/assets/banner-light.webp" alt="F1GlassUI" width="100%">
    </picture>
  </a>
</h1>

<div align="center">

[Website](https://f1glass-ui.sky-crafting.com/?utm_source=readme) &nbsp;·&nbsp; [Get started](https://f1glass-ui.sky-crafting.com/docs/installation/?utm_source=readme) &nbsp;·&nbsp; [Components](https://f1glass-ui.sky-crafting.com/components/?utm_source=readme) &nbsp;·&nbsp; [Agent UI](https://f1glass-ui.sky-crafting.com/agents/?utm_source=readme) &nbsp;·&nbsp; [Themes](https://f1glass-ui.sky-crafting.com/themes/?utm_source=readme) &nbsp;·&nbsp; [简体中文](README.zh-CN.md)

</div>

<p align="center">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-242933"></a>
  <a href="https://www.npmjs.com/package/f1glass-ui"><img alt="npm" src="https://img.shields.io/npm/v/f1glass-ui?color=e32429&amp;logo=npm&amp;logoColor=white"></a>
  <a href="https://github.com/Star-tears/F1GlassUI/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/Star-tears/F1GlassUI/ci.yml?branch=main&amp;label=CI&amp;logo=githubactions&amp;logoColor=white"></a>
  <a href="https://f1glass-ui.sky-crafting.com/docs/installation/?utm_source=readme"><img alt="React 18.3.1 &amp; 19" src="https://img.shields.io/badge/React-18.3.1%20%7C%2019-087EA4?logo=react&amp;logoColor=white"></a>
</p>

**F1GlassUI** brings together 64 core components, 32 agent components and 90 SVG icons. Use the glass styles, bring your own CSS with headless primitives, or copy the TSX into your project.

## Quick start

Install the package in a React app with matching versions of React and React DOM (18.3.1 or 19).

```sh
npm install f1glass-ui
```

Try the auto-sync switch from the banner. Import the stylesheet once at the app root. Tailwind is optional.

```tsx
'use client'

import { F1Provider, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function SyncPreference() {
  return (
    <F1Provider locale="en" glass="liquid">
      <Preference shape="rect" icon={<Cloud />} label="Auto sync">
        <Switch aria-label="Auto sync" defaultChecked />
      </Preference>
    </F1Provider>
  )
}
```

Drag the switch over a textured background to see the refraction. Set `glass` to `"frosted"` for blur or `"solid"` for an opaque surface.

[Try the switch](https://f1glass-ui.sky-crafting.com/components/switch/?utm_source=readme#preview) · [Compare materials](https://f1glass-ui.sky-crafting.com/docs/design/?utm_source=readme#glass) · [Download the starter](https://f1glass-ui.sky-crafting.com/downloads/f1glass-starter-en.zip)

## Explore the library

| Collection                                                                           | Try it in the browser                                                                                                                                                     |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Core components](https://f1glass-ui.sky-crafting.com/components/?utm_source=readme) | Compare [rectangular, slanted and cut buttons](https://f1glass-ui.sky-crafting.com/components/button/?utm_source=readme#preview) and copy the JSX for the selected shape. |
| [Agent UI](https://f1glass-ui.sky-crafting.com/agents/?utm_source=readme)            | Approve or decline a tool request in the [interactive workflow](https://f1glass-ui.sky-crafting.com/docs/agent/?utm_source=readme) and inspect the export.                |
| [Icons](https://f1glass-ui.sky-crafting.com/icons/?utm_source=readme)                | Adjust stroke, depth and accent color, then download an SVG.                                                                                                              |
| [Theme editor](https://f1glass-ui.sky-crafting.com/themes/?utm_source=readme)        | Tune colors and blur, then export the CSS variables.                                                                                                                      |

## Integration examples

Expand an example for the full code.

<details>
<summary><strong>Compose a dialog with a button</strong></summary>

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

</details>

<details>
<summary><strong>Style headless tabs with your own CSS</strong></summary>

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

</details>

<details>
<summary><strong>Copy editable TSX with the CLI or shadcn</strong></summary>

After installing the package, run the bundled CLI in your app. It copies the selected components and local dependencies directly from the installed version. The documentation server can be offline.

```sh
npx f1glass-ui list
npx f1glass-ui add dialog button --dry-run
npx f1glass-ui add dialog button
```

The default is `src/components/ui/` if `src/` exists, otherwise `components/ui/`. Use `--dir` to change it or `add --all` for the full catalog. Existing files are kept. Change the imports to `./components/ui/dialog` and `./components/ui/button` to customize those local implementations. Keep `f1glass-ui` installed for shared behavior, optics and icons.

In a shadcn project, install the dialog from the [registry](https://f1glass-ui.sky-crafting.com/r/registry.json).

```sh
npx shadcn@latest add https://f1glass-ui.sky-crafting.com/r/dialog.json
```

</details>

<details>
<summary><strong>Customize a glass panel, fonts and motion</strong></summary>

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
        <Preference shape="rect" icon={<Cloud />} label="Auto sync">
          <Switch aria-label="Auto sync" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

Place glass over a textured surface to see the refraction. Press and drag a switch or slider to see the lens expand. Use `glass="frosted"` for blur alone or `glass="solid"` for opaque panels. CSS controls remain available when GPU lenses are unsupported. The [design notes](docs/design.md) describe the optics, accessibility settings and original MIT attribution.

Dialogs, drawers and other overlays animate on entry and exit by default. Pass `animated={false}` to disable both transitions. The [dialog preview](https://f1glass-ui.sky-crafting.com/components/dialog/?utm_source=readme#preview) lets you switch animations on or off and copy or download the matching code.

- Import `f1glass-ui/styles.css` once. It includes the tokens. Optional `f1glass-ui/fonts.css` loads the bundled Geist and Chakra Petch Latin fonts.
- Import `f1glass-ui/tokens.css` alone to use the variables with an existing design system.
- Customize a subtree with `tokens={{ '--f1-accent': '#ed2423', '--f1-blur': '18px' }}`. The provider forwards tokens to portals.
- Use named imports from `f1glass-ui/icons`. For example, `<Cloud size={24} strokeWidth={1.7} depth={0.15} />`. Each icon can also be saved as standalone SVG.

</details>

<details>
<summary><strong>Stream responses into AgentChat</strong></summary>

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

Your app supplies the model, tools and authentication. Provide a string or an async stream of visible text deltas. `useAgentChat` supports explicit retry and cancellation. Verify each approval against its request ID on the server. Try the [interactive workflow](https://f1glass-ui.sky-crafting.com/docs/agent/?utm_source=readme) to see approval, rejection, stop and CSV export.

</details>

<details>
<summary><strong>Install project skills</strong></summary>

Run these commands in an app that already has the package.

```sh
npx --no-install f1glass-skills list
npx --no-install f1glass-skills add all
```

The installer preserves existing folders. It writes to `.agents/skills/` by default. Replace `all` with one skill name or use `--dir` for a different destination. Try these requests in a compatible coding assistant.

- [`$f1glass-ui`](skills/f1glass-ui/SKILL.md) Build a bilingual settings drawer with density options, glass switches and keyboard navigation.
- [`$f1glass-agent`](skills/f1glass-agent/SKILL.md) Connect our text stream, handle cancellation and request approval before exporting a file.

</details>

## Local development

From the repository root, use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Press **⌘K** or **Ctrl+K** to search the docs. Run `npm run verify` to check types, tests, the bilingual site and React 18 and 19 examples.

[Design notes](docs/design.md) · [Build and rollback](docs/operations.md) · [Verification](docs/verification.md) · [Release notes](docs/changes.md) · [Publish to npm](docs/publishing.md)

## License

Copyright © 2026 Star-tears

The original code, documentation, examples, icons, CLIs and skills are available under the [MIT License](LICENSE). Commercial and closed-source use is welcome. Keep the copyright and permission notices with copies or substantial portions of the software.

Rights in the brand name, logo, wordmark and site artwork are reserved separately. See the [brand policy](licenses/brand.txt) for the asset list and the [third-party notices](https://f1glass-ui.sky-crafting.com/notices.txt) for the adapted optics and fonts.
