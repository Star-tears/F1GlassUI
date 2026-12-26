# F1GlassUI verification

**English** · [简体中文](verification.zh-CN.md) · [Reproduction steps](operations.md)

## 0.3.0 · Local release verification

Checked with Node.js 24 on December 26, 2026 (UTC). See the [build instructions](operations.md) and [npm publishing guide](publishing.md).

| Check               | Result                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Components          | 96 import paths with 134 parts across 25 families. Rendered the full catalog without the skin                                                                                                                                                    |
| Tests               | 119 tests covering keyboard input, refs, portals, forms, streamed messages and the source viewer                                                                                                                                                 |
| Consumers           | React 18.3.1 and 19.3.1 each installed the `.tgz` and compiled 192 examples, 68 material variants, 20 motion-disabled variants, starters, README and skills                                                                                      |
| Type checking       | Bundler and NodeNext resolution, plus strict and non-strict builds of editable TSX. The unstyled sample bundle excludes the F1 styles, icons and optical modules                                                                                 |
| Source installation | The catalog and 96 items passed the official shadcn schemas. Installed from a temporary local npm registry, added 14 files over HTTP using the shadcn CLI, then added form controls with the bundled CLI and checked preservation of local edits |
| Frameworks          | Built and exercised a Vite app. Next.js 16.5.3 App Router production builds passed with both Turbopack and webpack. Checked tab switching, an accordion, a dialog and focus restoration                                                          |
| Static site         | 214 localized HTML pages and a 404 page, API tables, source dependencies, 90 SVGs and starter consistency                                                                                                                                        |
| Browser             | The four viewports below covered 428 direct page loads, 214 navigations, 60 overlay motion checks and six narrow-screen tab checks with no reported problems                                                                                     |
| Release             | Workflow linting with `actionlint`, `publint --strict`, ESM type resolution, artifact inspection and npm dry runs                                                                                                                                |

These checks ran locally. They did not run remote Actions, exchange npm OIDC credentials or publish a package. Browser results cover Ego Browser and the selected axe rules. The previous release record follows.

## 0.2.0 · Historical verification

Tested on December 25, 2026 using the private GitHub checkout and local builds.

### Coverage

| Check            | Result                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript       | Library declarations, documentation, scripts and tests pass type checking                                                                                  |
| Automated tests  | 96 checks covering forms, focus, keyboard, streams, tool decisions, optics, export fidelity and interrupted navigation                                     |
| Consumer apps    | React 18.3.1 and 19.3.1 each compile 192 examples, 68 material variants, 20 variants without motion, four localized skill snippets and the README examples |
| CSS entry points | Checked with `noUncheckedSideEffectImports` enabled and `skipLibCheck` disabled                                                                            |
| SVG              | 90 named icons, unique paths and standalone XML exports                                                                                                    |
| Static site      | 96 component records, 214 localized HTML pages and a separate 404 page                                                                                     |
| Archives         | Site ZIP entries read back and compared to source files, downloadable files listed in SHA256SUMS                                                           |

Each locale includes 96 component pages, two catalogs, a homepage, an icon library and seven guides or tools. The [Ego Browser audit](../scripts/verify-browser.mjs) checks client errors, asset responses, document language, page boundaries and a selection of WCAG A/AA and best-practice rules.

| Locale  | Theme | Viewport   | Pages | Reported problems |
| ------- | ----- | ---------- | ----: | ----------------: |
| Chinese | Light | 1440 × 900 |   107 |                 0 |
| English | Light | 320 × 740  |   107 |                 0 |
| Chinese | Dark  | 390 × 844  |   107 |                 0 |
| English | Dark  | 1280 × 820 |   107 |                 0 |

### Navigation

In addition to 428 direct page visits, Ego Browser followed 107 rendered links in each language. All 214 transitions reached the correct destination with an outgoing and an incoming animation. The same document and header stayed mounted. The documentation sidebar also stayed mounted when moving between articles. A separate test covers a stalled animation timeline.

### Interaction review

- Inspected the switch lens at rest and while pressed. Verified that liquid, frosted and solid modes change the optical layers and backdrop filter.
- Navigated from home to the component catalog and between detail pages. Confirmed that the header persists, a burst of clicks commits the latest destination and browser history can be traversed in both directions.
- Searched by a Chinese label, changed the accent to cobalt and downloaded a 96px SVG. Verified its XML and parsed all 90 files in the ZIP. Checked the icon dialog at seven widths from 320 to 1312 pixels.
- Compared the Button playground's downloaded TSX against its displayed source for a frosted surface with the light theme. The two strings matched exactly.
- Checked a direct link to the glass comparison, the drag and keyboard controls, and material overrides inside a solid parent. Verified that reduced transparency removes the active filter.
- Installed the English and Chinese starter archives separately. Matched both the notification setting and the optional palette to their displayed source. Toggling the notification switch left the preview and following heading in place.
- Sampled tab selection and underline transitions in Tabs, Artifact and Drawer across four viewports with normal and reduced motion. Checked focus on the active option after returning to a long list.
- Checked entry and exit in ten overlays and pickers with default animation, disabled animation and reduced motion. Tested opening on all four sides, flipping near a viewport edge and reopening search during exit.
- Verified keyboard search, language changes, prop editing, theme export and simulated approval, stop, retry and download flows.

These checks cover the tested Ego Browser environment. They do not establish accessibility certification or compatibility with every browser engine or screen reader. The local agent examples use sample data. The demo has no production model or remote tool connection. Dependencies were installed for testing. F1GlassUI was not published to npm or a public host.
