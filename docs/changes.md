# Release notes

**English** · [简体中文](changes.zh-CN.md) · [README](../README.md) · [Rollback](operations.md)

## 0.4.2 · December 31, 2026

- Use `shape="rect"` on 24 controls to align buttons, fields and groups in a grid. Angled details sit inside a continuous frame. Existing shapes remain the defaults.
- Selection and focus marks update immediately. Dialogs, command palettes and drawers reveal their accent once on entry and keep it in place during closing.
- Compare supported shapes in the live previews. Shared links, copied examples and TSX downloads reflect the selected shape. The theme editor now exports facet width and spacing.

## 0.4.1 · December 27, 2026

- Adopt the [MIT License](../LICENSE) for original code, documentation, examples, icons and skills. Rights in [brand assets](../licenses/brand.txt) are reserved separately.
- Include the license in copied TSX, skills, icon archives and starters. Starters now use the reusable Ocean scene.
- Prevent overlapping calendar days on touchscreens and improve selected favorites. The site defaults to English, serves Chinese at `/zh/` and defers offscreen artwork and demos.

## 0.4.0 · December 27, 2026

- `Button` and `IconButton` now accept `shape="skew"` or `shape="cut"`. Text buttons keep slanted sides. Standalone icon buttons now have top-left and bottom-right cuts. To keep the previous silhouette, set `shape="skew"` on those buttons. Groups still share one plate.
- Send and Stop now use matching square controls with a full rectangular hit area. The default control heights are 26, 32 and 40px on desktop and 34, 40 and 46px on touch screens. Check any layouts that hard-code control heights.
- Updated the `ArrowUpRight` icon and its link motion. The documentation site adds shape controls, sharper homepage artwork, a floating back-to-top button and UTF-8 third-party notices.

## 0.3.1 · December 26, 2026

- Version tags trigger npm trusted publishing through GitHub Actions. The workflow downloads the public package and compares its SHA-256 digest with the tested CI artifact.
- Updated the installation and site archive paths. Component APIs, styles and runtime dependencies are unchanged from `0.3.0`.

## 0.3.0 · December 26, 2026

- Compose dialogs, drawers, tabs, accordions, selects, menus and other families from individual parts. The previous `items`, `options`, `title` and `trigger` presets still work. When migrating to children, move preset values to the corresponding parts.
- `f1glass-ui/headless` exposes unstyled primitives and chat state. The main entry offers `Headless` and `F1Provider unstyled` for scoped opt-out of the skin and optics. Compose `AgentChatMessages`, `AgentChatStatus` and `AgentChatPrompt` as needed.
- All 96 families have individual import paths. Run `npx f1glass-ui add dialog` after installation to copy editable TSX. Component pages now include a source viewer, part props and shadcn registry items.
- CI verifies the archive, React 18 and 19 consumers and the npm dry run. Read the [publishing guide](publishing.md) before uploading a version.

## 0.2.0 · December 25, 2026

### Upgrading from 0.1.0

Install the new archive and keep the existing CSS import. Liquid glass is now the default. To keep a steady blurred surface, set `glass="frosted"` on `F1Provider`. For opaque surfaces use `glass="solid"`. A nested provider can override the surrounding material. The settings travel with dialogs, select menus and popovers.

The library now exports its own icons from `f1glass-ui/icons`. It no longer installs `lucide-react`. If your application imports that package directly, declare it as a dependency or update those imports to the new icon names.

### Library

- Switches and sliders use a shared WebGL2 renderer. Glass panels and controls refract the live backdrop on supported browsers. Native controls and CSS remain available when graphics features are unavailable.
- Dragging the active plate of a segmented control updates the form once on release. Cancelling a drag or releasing on a disabled item leaves its value intact.
- All 90 SVG components accept size, stroke weight, accent and depth. Decorative icons stay out of the accessibility tree by default.
- The two project skills include Chinese usage guides alongside their English instructions.

### Website

- The bilingual homepage includes live controls, a local agent lookup and downloadable starter projects.
- Navigation preserves the header, documentation rail and browser history. Reduced motion skips the page animation.
- The design guide includes a draggable lens. In 34 previews the droplet menu changes the material, URL and copied example together.
- Search for an icon by its English name or Chinese label, adjust its appearance, then copy React or SVG code or download an SVG.

## 0.1.0 · December 25, 2026

The first private baseline includes 64 core components, 32 agent components, two skills, interactive examples, a theme editor and a static bilingual documentation site. The Git tag is `v0.1.0`.
