# Design and interaction

**English** · [简体中文](design.zh-CN.md) · [README](../README.md)

## Design principles

F1GlassUI matches the shape of each control to its purpose and uses contrast to indicate selection. These conventions apply to the glass skin. To supply your own styling, use the primitives in `f1glass-ui/headless` or wrap existing components in `<Headless>`.

| Design decision                                    | Application                                                                                                             |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Slant the sides of text buttons                    | `Button` defaults to `shape="skew"`. The plate leans 15° and the label stays upright.                                   |
| Cut opposing corners on compact actions            | A standalone `IconButton` defaults to `shape="cut"`, with vertical sides and 45° cuts at the top left and bottom right. |
| Select with a contrasting plate and a red baseline | Compact secondary choices can use a solid fill. State is exposed to the accessibility tree.                             |
| Use a 24px blur token and a tint                   | Surface type sets the final strength. Dense content and popovers use stronger tints.                                    |
| Keep numbers stable                                | Timing and position labels use tabular numbers. Body text follows the user's language.                                  |
| Group by action                                    | Toolbars, fields, switch rows and the responsive drawer share visual rules.                                             |

Both buttons support `skew`, `cut` and `rect` shapes. Choose color and material independently with `variant`. The corner cut is capped at a quarter of the control height. The full rectangle remains clickable. Send and Stop share the same size and cut corners in the prompt editor. Grouped buttons share a single plate so adjacent controls meet cleanly.

For grids, forms and toolbars, use [`shape="rect"`](https://f1glass-ui.sky-crafting.com/components/button/?shape=rect#preview). The outer frame stays continuous. A tonal trapezoid holds a leading or trailing icon next to its label. Text buttons use subtle end facets. The full button stays clickable, with no extra DOM nodes or tab stops. Set `--f1-cap-width` to adjust the narrow edge of a facet and `--f1-cap-gap` to adjust the separation. Both default to 4px.

```tsx
<F1Provider tokens={{ '--f1-cap-width': '4px', '--f1-cap-gap': '4px' }}>
  <Input label="Project name" shape="rect" />
  <Button block shape="rect">
    Save
  </Button>
</F1Provider>
```

Fields and preference rows use the angled area for icons or actions. In a composed `Select`, set the shape on `SelectTrigger`. Icon buttons, badges and chips keep one compact surface. Apply `shape="rect"` to a `ButtonGroup`, `SegmentedControl`, plate-style `Tabs` or `SceneSelector` to align both ends and keep angled joins between choices.

A clipped panel has a one-pixel stroke along the entire silhouette, including the two cut corners. In scrollable menus the stroke stays attached to the frame. Menu options have vertical sides with small cuts at the top left and bottom right, keeping labels aligned when they wrap.

## Control sizes

Buttons, inputs and segmented controls share three sizes and default to `md`. Switch sizes in the [toolbar preview](https://f1glass-ui.sky-crafting.com/docs/design/#density) to compare the text and control heights.

| size | Desktop height | Touch height | Font size |
| ---- | -------------- | ------------ | --------- |
| sm   | 26px           | 34px         | 12px      |
| md   | 32px           | 40px         | 13px      |
| lg   | 40px           | 46px         | 14px      |

Text inputs use 16px type when touch is the primary input method. Forms space fields 12px apart and panels use 16px padding. Pass `--f1-control-md`, `--f1-text-md`, `--f1-stack-gap` and `--f1-panel-padding` to the `tokens` prop on `F1Provider` to adjust a section and its portalled layers.

## Optics

Use `<F1Provider glass="liquid">` for the default treatment. Select `frosted` for a steady blurred surface or `solid` for an opaque surface. Set `theme` and `locale` separately. The theme editor generates a scoped React example.

- **Switches and sliders** share a lazy WebGL2 renderer. An elastic spring changes lens width, refraction, frost, highlights and shadow when the user presses or drags. The native form input remains in place. The GPU layer appears after its first successful draw. A missing or lost context leaves the CSS control available.
- **Buttons and panels** use real backdrop content. An SVG displacement field bends the edges in supporting browsers. Maps are shared by dimensions, limited to 384 × 192 samples, and released when no longer used. Buttons swell on hover, with width and height settling at different speeds. Light follows the pointer only during a press. Dragging gently stretches the plate, and keyboard activation centers the highlight. A button group moves as one surface.
- **Custom surfaces** can bind `useLiquidGlass<HTMLDivElement>()` to the ref of an element with class `f1-glass`. The default surface only refracts its backdrop. Cards, panels, menus and dialogs stay still while their controls respond to presses. For a custom button, use `useLiquidGlass<HTMLButtonElement>(undefined, 'action')`.

The switch and slider shaders and spring model in `src/optics/` are adapted from [Liquid Glass](https://github.com/bilalgursen/liquid-glass) by Bilal Abdullah Gürşen. The package and the site include its [MIT notice](../licenses/liquid-glass.txt). The plate displacement field is implemented separately.

## Motion and accessibility

Accents on panels, headings, alerts and messages stay in place. Buttons, tabs, fields and menu items update their marks immediately on selection, focus or validation changes. In manual activation mode the underline stays on the selected tab until you confirm with Space or Enter.

Only the top line on dialogs and command palettes (`--f1-draw`, 220ms) and the stripe on drawers (`--f1-draw-short`, 140ms) slide in on entry. Each mark remains intact as its layer closes.

Keyboard outlines appear immediately. The volume example sizes the entire slider so the native track and the liquid lens share a single width.

Dialogs and the command palette unfold from a short section of the top edge. Menus and option lists open from the edge nearest the trigger, including when a collision changes the placement. The outline expands over 320ms and folds back over 180ms. Tooltips use a shorter transition. Drawers slide from the side.

`Dialog`, `Drawer`, `CommandPalette`, `Popover`, `DropdownMenu`, `Tooltip`, `Select`, `Combobox`, `MultiSelect` and `ModelPicker` support `animated={false}` to disable both transitions. When controlling a layer, keep it mounted and update `open` so the exit can finish. Try the switch in the [dialog preview](https://f1glass-ui.sky-crafting.com/components/dialog/#preview) and copy the matching example.

Keyboard focus follows the visible plate, thumb or icon. In `Listbox` and `SkillPicker`, the outline tracks the active row while a check marks the saved selection. Use the arrow keys to move, then Space or Enter to select.

A resting switch has two equal halves with a shared top and bottom edge. The outline sits outside the fill, so the accent and off-white thumb have the same visible height in both WebGL and CSS. Switches and buttons share a press spring. Segmented controls use `--f1-spring` for the rebound. Scroll areas pair a transparent track with a themed `--f1-scroll-thumb`. The command palette keeps its input in place while results change or scroll.

The website enhances ordinary links after hydration. Sections arrive and depart using transform and opacity, preserving the header, URL, browser history and active language. Direct links still work as static HTML. Navigation can be interrupted without committing a stale page.

Reduced-motion preferences disable page transitions and spring travel. Reduced transparency and forced colors bypass GPU lenses. Always verify text contrast against the real backdrop. Name icon-only buttons with `label`. The icons are decorative unless a title or an accessible name is supplied.

## Assets

The 90 SVG components share a 24-unit grid and support a separate accent plane. The [artwork record](artwork.md) contains the exact prompts for the site's still images.
