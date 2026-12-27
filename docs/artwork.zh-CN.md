# 官网素材

[English](artwork.md) · **简体中文** · [设计说明](design.zh-CN.md)

官网专属素材的范围见[品牌资产说明](../licenses/brand.zh-CN.txt)。90 枚界面图标和三个 SVG 示例场景采用 [MIT 许可证](../LICENSE)。

以下静态背景由内置 ImageGen 生成，在 `web/public/images/` 中以 AVIF 和 WebP 提供。顶栏、正文、控件、折射效果和图标均独立渲染。首页标题使用 `web/public/fonts/f1glass-display.woff2` 中的定制斜体字形。使用组件库无需引入这些官网素材。

| 文件                                          | 使用位置                           |
| --------------------------------------------- | ---------------------------------- |
| `ribbon-light-hd.avif`、`ribbon-dark-hd.avif` | 首页两侧的高清玻璃曲面             |
| `ribbon-light.webp`、`ribbon-dark.webp`       | 首页兼容回退和组件预览背景         |
| `caustic.webp`                                | 组件预览和主题工具背后的折射纹理   |
| `glass-light.webp`、`glass-dark.webp`         | 主题入口和分享预览使用的玻璃层叠图 |

品牌图形位于 `web/public/mark.svg`。90 枚 React 图标的 SVG 路径在 `src/icons.tsx` 中独立绘制。以下提示词按生成时的原文保留。

[英文首页](https://github.com/Star-tears/F1GlassUI/blob/main/docs/previews/home.webp)和[中文首页](https://github.com/Star-tears/F1GlassUI/blob/main/docs/previews/home.zh-CN.webp)来自 Ego Browser 中实际运行的生产构建。

README 的中英文横幅各有深浅两版，保存在 `.github/assets/`。项目名使用官网标题字体，开关、主题选择器和按钮使用组件库实际渲染，搭配首页玻璃背景后由 Ego Browser 截图。

## `web/public/images/ribbon-light.webp`

Premium design-system homepage background, a single ultra-wide landscape artwork in a 2.65 to 1 aspect ratio, 2560 x 960. An atmospheric macro product photograph of two sculptural looping waves of perfectly transparent optical glass entering a pure white background from extreme LEFT and RIGHT, framing a very large empty center. Absolutely no text or user interface. Asymmetric, extremely minimalist and spacious. The center 55 percent must remain seamless pure white from top to bottom to allow setting a black type headline there. At far left only, a cropped portion of one thick clear liquid glass ribbon arcs from offscreen left, curves into a soft sculptural bend and returns out the lower left. At far right edge only, a different clear ribbon of glass curls in a high suspended twist, then recedes to the right edge. The curving ribbons have softly squared profiles, flowing round edges, extreme translucent detail, subtle fine parallel striations suspended inside the glass, precision refractions, mirrorlike pale cool silver shadows, delicate spectral glints and thin, beautifully refracted lines of vivid vermilion red and pink caustic light along a few edges. Pure white high-key studio illumination and white surroundings, luminous pearly and barely-there ice-blue reflections. Red appears as a restrained glint and glowing edge within the mostly colorless glass. Airy luxury optical art direction, exact raytracing, tangible clarity, a refined tactile sculptural quality with a fine grain. The two abstract forms remain entirely separate and cropped at the lateral edges, one on the left and one on the right, nothing intrudes on the white center. No typography, no characters, no logo, no objects in the center, no lettering, no liquid splashes, no bubbles, no wires, no smoke, no illustration, no symbols, no mockup.

## `web/public/images/ribbon-dark.webp`

Convert this same glass ribbon still life to a dark-mode studio version. Preserve the exact framing, aspect ratio, geometry, precise curves, empty center and placement of both suspended ribbon forms. The studio and background are pitch black instead of white, including the entire empty central area to the absolute top and bottom edges. The two forms at the left and right edge are still extremely realistic, clear crystal glass with a subtle graphite smoke tint, beautifully controlled silver-white highlights, optical refraction and fine striations, bright, rich vermilion red caustic light trapped along the curved glass edges. Keep strong contrast and delicate detail, luxurious industrial design photography with very subtle cool blue dispersion and fine red specular glints. Do not introduce new objects, no people, no logo, no letters or typography, no graphics, no icons, no UI.

## `web/public/images/caustic.webp`

Abstract premium wallpaper for showing frosted glass interface controls over it, one photographic continuous landscape 2:1 panoramic composition, 2048 x 1024. Extreme macro architectural still of clear, ridged optical glass bending in three broad elegant curved sheets, as if a folded translucent crystal sculpture is catching an evening studio light. The image fills every edge. Soft deep midnight ink shadow, slate blue and icy periwinkle, a luminous pale glacier-white silk highlight passing diagonally through the middle. A delicate refracted blush-pink and coral thread, very restrained. One narrow region with beautifully fine parallel fluted lines following the fluid curve, like the edge of a luxury glass carafe. Broad smooth planar areas between curves. Strong depth, photographic raytracing, dispersion, clear frosted edges with silver rim light. The center also has interest so the effect of a glass lens is visible. Quiet, luxurious, tactile and modern with film-like texture. No gradients as flat vector graphics. No text of any kind, no UI, no icons, no signs, no object silhouettes, no people, no frames, no other items.

## `web/public/images/glass-dark.webp`

A single sophisticated abstract glass object for the hero of a professional UI component library. Pure pitch-black #000000 void studio background. Wide landscape 1.45:1 composition. A precise isometric exploded stack of THREE floating thick optical glass square plates, like three polished UI layers. Viewed from the front corner from above so the top faces are wide elongated diamonds, symmetrical left and right, parallel and perfectly aligned, with a visible airy gap between each layer. Each plate features finely chamfered crystal edges, slightly eased corners, absolutely pristine broad planar faces. Top plate is transparent water-clear smoked crystal with a softly frosted surface, white and cool silver rim highlights and dramatic fine specular light sweeping across its edges. The middle plate is intensely saturated, luminous translucent ruby-red glass with a rich nearly-black red core and radiant vermilion edge. The bottom plate is clear graphite glass reflecting red light onto its finely detailed facets. Delicate red light scattered through the upper and lower sheets, realistic internal reflections and refraction, extremely subtle prismatic dispersion. Beautiful luxury industrial product photography, path-traced macro, impeccable precisely cut edges and contrast. Minimalist, quiet, dimensional. Composition centered, all three layers fully visible, occupies 83% of image width and 81% height, pitch black untextured negative space around it. No ground, no objects except these three plates, no shadow on wall, no shapes printed on the surfaces, no neon lines in background, no logo, no UI, no text or letters of any kind, no annotations or labels.

## `web/public/images/glass-light.webp`

Make the light theme counterpart of this glass study. Keep the exact three stacked plates, their scale, camera, silver bevel, perspective and framing identical to the reference. Change ONLY the background to perfectly solid pure white #ffffff and studio illumination to clean high-key daylight. The two outer plates should be clear frosted crystal, visibly outlined against white by faint dark graphite and silver edges and highlights. Middle plate is saturated translucent ruby red. Bright and airy premium digital product rendering, soft neutral shading, faint pink caustic, no floor, no other elements, no writing, no logo, no text. Floating on pure white with pure white borders.
