# Build, verification and rollback

**English** · [简体中文](operations.zh-CN.md) · [README](../README.md)

## npm publishing

See [first upload and GitHub Actions trusted publishing](publishing.md). Pull requests verify the package. Pushes to `main` also deploy the verified website. Pushing a matching `v*` version tag triggers a real upload.

## Development

Use Node.js 24 and npm. The library and documentation share a dependency lock and a single React instance.

| Action                 | Command                               | Result                                                                                |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| Install                | `npm ci`                              | Installs pinned development dependencies                                              |
| Develop                | `npm run dev`                         | Prepares examples and downloads, then starts Vite                                     |
| Type-check and test    | `npm run check`, `npm test`           | TypeScript and Vitest                                                                 |
| Build                  | `npm run build`                       | ESM and declarations under `dist/`, static documentation under `site/`                |
| Check static output    | `npm run verify:site`                 | Validates routes, locales, anchors, examples and assets                               |
| Test a consumer        | `npm run verify:package`              | Installs the archive and compiles localized examples in a disposable project          |
| Test React 18          | `npm run verify:package -- --react18` | Repeats the consumer check with React 18.3.1 and its types                            |
| Rehearse a publish     | `npm run verify:publish`              | Check the archive, exports, executable modes and npm dry run                          |
| Full verification      | `npm run verify`                      | Checks formatting, types, tests, build, site, both React versions and the npm dry run |
| Pack for npm           | `npm pack`                            | Rebuilds the library during prepack, including declarations and editable TSX          |
| Make delivery archives | `npm run bundle:site`                 | Reads every archived file back and writes SHA256SUMS                                  |
| Preview                | `npm run preview`                     | Serves the static build at `http://127.0.0.1:4173/` by default                        |

Consumer verification can use the local npm cache or fetch dependencies. It installs both skills in an isolated directory, checks that repeated installs preserve local edits, and removes the temporary project. Your personal skill folders are untouched.

## Components and documentation

- Public entry points live in `src/index.ts`, `src/agent.ts` and `src/icons.tsx`. `src/headless.ts` exposes unstyled controls and behaviors. `src/runtime.ts` shares configuration and optics with editable components. TypeScript emits native ESM and declarations. Relative module specifiers use .js.
- Each family lives in `src/ui/<slug>.tsx`. `scripts/component-sources.ts` checks local dependencies and builds `dist/registry.json`. The CLI and `/r/<slug>.json` use the same sources and include the required sibling files. Register each new family in the main or agent entry, the catalog and the demos. Keep `use client` on individual interactive modules and leave it off wildcard re-export files.
- `scripts/verify-package.mjs` checks each subpath’s ESM exports, compiles the copied sources and examples in consumer projects, and verifies that the unstyled bundle leaves out the glass renderer.
- `src/tokens.css` defines theme tokens. `src/styles.css` composes the component styles. The optional Latin fonts load from the installed package. Keep [the Liquid Glass license](../licenses/liquid-glass.txt) with the adapted optics.
- `web/catalog.ts` maps exported components to sections, routes and descriptions. Examples live in `web/demos/basic.tsx` and `web/demos/agent.tsx`. The homepage imports `web/demos/button.tsx` directly for the initial preview. Keep its re-export in `basic.tsx` so the registry and the live example use the same source.
- `scripts/resources.ts` derives examples, imports, prop signatures and referenced types from TypeScript. Use an exported `NameDemo` function, named imports and two literal strings in `t('中文', 'English')`. Keep local constants and hooks inside the demo.
- During development, run `npm run build:lib && npm run resources` after editing APIs or examples to refresh generated copies. The production build already does this.
- Generated content in `web/public/registry/`, `web/public/r/`, `web/public/downloads/`, `web/public/llms*.txt` and `web/public/notices.txt` is replaced on each build.
- `scripts/prerender.tsx` produces complete HTML documents. English is served at `/` and Chinese at `/zh/`. Old `/en/` bookmarks redirect to the equivalent English page. The repository defaults to English. The browser preloads likely destinations and animates the article while preserving the navigation shell.

## Browser checks

Start the preview on port 4173. Run `ego-browser skill` and use a navigable page in the current Ego Browser task space. In this example `page` is that handle. Substitute your absolute checkout path.

```js
const {
  checkFirstLayout,
  checkPages,
  checkTransitions,
  checkOverlayMotion,
  checkTabOverflow,
  checkRectShapes,
} = await import('file:///absolute/path/to/F1GlassUI/scripts/verify-browser.mjs')
console.log(await checkFirstLayout(page))
console.log(await checkFirstLayout(page, { width: 390, height: 844 }))
const result = await checkPages(page, {
  locale: 'en',
  theme: 'dark',
  width: 1280,
  height: 820,
})
console.log(result)
for (const locale of ['zh', 'en']) {
  console.log(await checkTransitions(page, { locale, width: 1366 }))
  console.log(await checkOverlayMotion(page, { locale }))
  console.log(await checkTabOverflow(page, { locale, width: 390, height: 844 }))
  console.log(await checkRectShapes(page, { locale, width: 390, height: 844 }))
}
```

Try `locale: 'zh'`, `theme: 'light'`, `width: 390` and `height: 844` for a second pass. The script checks the local preview for browser errors, missing assets, overflow and axe violations. It needs the static build and development dependencies.

`checkFirstLayout` disables the browser cache for a set of direct entries. It reports changes over one CSS pixel in the position or size of the header, headline, actions, catalog tile or playground from the first styled frame through hydration and the end of the opening animations.

Each `checkTransitions` pass follows 107 links from the homepage. It checks the destination, animation count, header and documentation rail identity, and client errors. With reduced motion enabled it expects no page animations.

`checkOverlayMotion` checks entry, exit and unmounting on Escape for each overlay in default mode, with `animated={false}` and with reduced motion. The lines on dialogs, command palettes and drawers should animate only once on entry in default mode.

`checkTabOverflow` samples both scroll axes during a press, spring return and keyboard navigation in Tabs, Artifact and Drawer. It checks the focus contour and verifies that the underline tracks selection immediately in both motion modes.

`checkRectShapes` opens a rectangular preview of every component with a `shape` prop. It checks the outer frame, clickable edges, selected item alignment, preview boundaries and the downloadable source.

Check focus restoration, search, language switching, browser history, repeated navigation, reduced motion, press lighting and prop editing manually. Inspect the approval example after declining, stopping and allowing an export. Test graphics fallbacks independently. Automated checks cover only some accessibility and rendering issues.

## Website deployment

After a push to `main`, GitHub Actions verifies the project, archives `site/` together with the event collection Worker and deploys that exact artifact to [Cloudflare Workers](https://f1glass-ui.sky-crafting.com/). The deploy job skips commits that another push has superseded. Pull requests, manual checks and npm tags do not deploy the site.

The repository variable `SITE_URL` sets the HTTPS origin without a trailing slash for canonical links and the sitemap. Only `main` can use the `website` environment. It holds `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Scope the token to Individual Workers Editor on `f1glass-ui`. Keep both values out of Git.

To check the upload locally, run the build below and then `npm run verify:worker`. Check the CI deploy job for errors. To roll back, restore the previous deployment in Cloudflare and revert the change on `main` before the next deployment.

## Site channels and usage

From the checkout, use a Cloudflare account with Analytics Engine read access. Keep the deployment token separate. Run `npm run analytics` for seven days of events by channel. Use `npm run analytics -- 30 --pages --countries` to include page and country for the last 30 days. Add `--sql` to print the query only. Reports apply sampling weights, return the top 1,000 groups and exclude the `smoke` test campaign.

Share links such as `https://f1glass-ui.sky-crafting.com/?utm_source=reddit&utm_medium=social&utm_campaign=launch`. Use the source, medium and campaign labels in `web/metrics.ts`. Unknown values become `other`. Without a source tag, the site checks known referring domains. Missing or internal referrals become `direct`. GitHub and npm share the README, so its links retain the `readme` label when the referring domain is missing. Keep personal data out of tags.

A document load or reload counts as `entry`. Client-side page changes count as `page_view`. Add both for total views. The original channel lasts for that document. Only successful copies emit `install_copy`, `code_copy`, `theme_copy` or `icon_copy`. Download and outbound link counts measure clicks. They cannot confirm installation. These counts differ from Cloudflare Web Analytics and do not identify unique visitors.

Collection runs only on the production origin. The footer preference, DNT, GPC and browser automation signals can disable it. The Worker rate limits by address. Events omit IP addresses, visitor IDs, full referrers, user input and clipboard text. [Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/limits/) retains data for three months. In `f1glass_site_events`, `blob1` through `blob6` hold action, page, medium, campaign, country and channel. The sampling key `index1` combines these labels. A static-only archive has no collection endpoint.

## Static hosting

The default output uses root-relative links. Set the production origin at build time to generate canonical links and a sitemap. Cloudflare manages the custom domain separately from the deployment credentials.

```sh
SITE_URL=https://f1glass-ui.sky-crafting.com npm run build
npm run verify:site
npm run bundle:site
```

Serve the contents of `site/` or extract `release/0.4.1/f1glass-ui-site-0.4.1.zip` at the host root. Enable directory indexes and use `404.html` for missing pages. Cache hashed files in `assets/` long term and revalidate HTML and downloads. A sample `_headers` file is included.

The static directory contains the library package, starter ZIPs, icons, skill files, examples and installable TSX under `r/`. A private repository does not restrict access to a separate host. Choose the audience and access controls before deploying. No DNS or publication action is performed by the build.

## Milestones and recovery

```sh
git tag --list 'stage-*' --sort=version:refname
git log --oneline --decorate
```

| Tag                        | Scope                                                  |
| -------------------------- | ------------------------------------------------------ |
| `stage-01-foundation`      | Tokens, themes and actions                             |
| `stage-02-forms`           | Fields and selection                                   |
| `stage-03-navigation`      | Navigation, data and overlays                          |
| `stage-04-agent`           | Chat and tools                                         |
| `stage-05-skills`          | Project skills and local installer                     |
| `stage-06-registry`        | Examples and machine-readable resources                |
| `stage-07-home`            | Initial homepage                                       |
| `stage-08-glass`           | General-purpose visual identity and examples           |
| `stage-09-guides`          | Guides, themes and starter projects                    |
| `stage-10-static`          | Static generation and accessibility                    |
| `stage-11-controls`        | Composed forms and display controls                    |
| `stage-12-workflows`       | Agent tasks, skills, citations and retry               |
| `stage-13-developer-tools` | Prop editor, locale state, fonts and types             |
| `stage-14-verified`        | Verified 0.1.0 baseline                                |
| `stage-15-liquid`          | Control optics, refractive plates and spring motion    |
| `stage-16-icons`           | Original SVG set and icon browser                      |
| `stage-17-motion`          | Animated navigation and history                        |
| `stage-18-home`            | Centered homepage and live examples                    |
| `stage-19-docs`            | English-first repository docs and Chinese counterparts |
| `stage-20-verified`        | Verified 0.2.0 package and static site                 |

Early milestones may contain a partial website. Inspect a complete earlier version without changing the active branch.

```sh
git worktree add --detach ../F1GlassUI-review v0.1.0
cd ../F1GlassUI-review
npm ci
npm run dev
```

Inspect a change with `git show <commit>`. To reverse one reviewed change on the main branch, use `git revert <commit>`, verify the result and push the new commit. Restore a static deployment from a saved, complete site archive.
